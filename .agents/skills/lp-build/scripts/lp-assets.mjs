#!/usr/bin/env node
// lp-assets.mjs · landing-page-skills
//
// Checks the production assets listed in .lp/assets.md against the files on
// disk (protocol section 3, "Production assets"). Read-only: it never writes.
//
// Usage:
//   node lp-assets.mjs check [--dir <project root>] [--supplier <name>]
//
// --supplier human checks only the rows the human supplies: lp-build runs it
// before implementing, because the rows it supplies itself (third-party code,
// for example) don't exist yet. lp-review runs the full check at gate 2.
//
// A size the human accepted below its minimum is a warning, not a failure, when
// the row's notes say "accepted below limits (#NNN)" with the memory entry.
//
// Exit codes:
//   0  every listed file passes (warnings may be printed)
//   1  at least one listed file fails; each failure says what to fix
//   3  usage or file error
//
// ffprobe is optional: with it, videos are also checked for audio and codec.
// No dependencies.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";

// ---------- manifest ----------

const KINDS = ["jpeg", "png", "webp", "avif", "gif", "svg", "mp4", "webm", "woff2", "woff", "text", "any"];

export function parseManifest(text) {
  const rows = [];
  const lines = text.split("\n").filter((l) => /^\|/.test(l.trim()));
  if (lines.length < 2) return rows;
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const head = cells(lines[0]).map((h) => h.toLowerCase());
  const col = (name) => head.findIndex((h) => h.startsWith(name));
  const at = { path: col("path"), kind: col("kind"), by: col("supplied"), min: col("min"), max: col("max"), notes: col("notes") };
  for (const l of lines.slice(1)) {
    if (/^\|\s*-{3}/.test(l.trim())) continue;
    const c = cells(l);
    const get = (k) => (at[k] >= 0 ? (c[at[k]] ?? "").replace(/`/g, "").trim() : "");
    const path = get("path");
    if (!path) continue;
    const min = get("min").match(/(\d+)?\s*[x×]\s*(\d+)?/i);
    const max = get("max").replace(/[,_\s]/g, "").match(/^(\d+(?:\.\d+)?)(k|m)?b?$/i);
    rows.push({
      path,
      kind: get("kind").toLowerCase() || "any",
      by: get("by"),
      minW: min?.[1] ? Number(min[1]) : null,
      minH: min?.[2] ? Number(min[2]) : null,
      maxBytes: max ? Math.round(Number(max[1]) * ({ k: 1024, m: 1024 * 1024 }[max[2]?.toLowerCase()] ?? 1)) : null,
      notes: get("notes"),
    });
  }
  return rows;
}

// ---------- file sniffing ----------

const ascii = (b, s, e) => b.subarray(s, e).toString("latin1");

export function sniff(buf) {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (ascii(buf, 0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (ascii(buf, 0, 4) === "GIF8") return "gif";
  if (ascii(buf, 0, 4) === "RIFF" && ascii(buf, 8, 12) === "WEBP") return "webp";
  if (ascii(buf, 0, 4) === "wOF2") return "woff2";
  if (ascii(buf, 0, 4) === "wOFF") return "woff";
  if (buf.length >= 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return "webm";
  if (ascii(buf, 4, 8) === "ftyp") {
    const brands = ascii(buf, 8, Math.min(buf.length, 64));
    return /avif|avis/.test(brands.slice(0, 4)) ? "avif" : "mp4";
  }
  const head = buf.subarray(0, 2048).toString("utf8");
  if (/<svg[\s>]/i.test(head)) return "svg";
  if (!buf.subarray(0, 4096).includes(0)) return "text";
  return "unknown";
}

export function imageSize(buf, kind) {
  try {
    if (kind === "png") return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    if (kind === "gif") return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
    if (kind === "jpeg") {
      let i = 2;
      while (i < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(m)) {
          return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        }
        if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
    if (kind === "webp") {
      const chunk = ascii(buf, 12, 16);
      if (chunk === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
      if (chunk === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      if (chunk === "VP8L") {
        const b = buf.readUInt32LE(21);
        return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (kind === "avif") {
      const i = buf.indexOf("ispe");
      if (i > 0) return { w: buf.readUInt32BE(i + 8), h: buf.readUInt32BE(i + 12) };
    }
  } catch { /* fall through */ }
  return null;
}

export function svgProblems(text) {
  const out = [];
  if (!/<svg[^>]*\sviewBox\s*=/i.test(text)) out.push("no viewBox on the root <svg>");
  if (/<script\b/i.test(text)) out.push("contains <script>");
  if (/<foreignObject\b/i.test(text)) out.push("contains <foreignObject>");
  if (/<image\b/i.test(text)) out.push("embeds a raster <image>");
  if (/\son[a-z]+\s*=/i.test(text)) out.push("has an event handler attribute (on…=)");
  if (/javascript:/i.test(text)) out.push("has a javascript: URL");
  return out;
}

function ffprobe(path) {
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,codec_name", "-of", "json", path], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return JSON.parse(out).streams ?? [];
  } catch { return null; }
}

// ---------- checks ----------

export function checkRow(dir, row) {
  const fails = [];
  const warns = [];
  const p = join(dir, row.path);
  if (!KINDS.includes(row.kind)) warns.push(`unknown kind "${row.kind}" (use one of ${KINDS.join(", ")})`);
  if (!existsSync(p) || !statSync(p).isFile()) {
    fails.push(`missing: commit it at ${row.path}`);
    return { fails, warns };
  }
  const buf = readFileSync(p);
  const real = sniff(buf);
  if (row.kind !== "any" && real !== row.kind && !(row.kind === "text" && real === "svg")) {
    fails.push(`is ${real}, the manifest says ${row.kind}: export it as ${row.kind} under the same name`);
  }
  if (row.maxBytes !== null && buf.length > row.maxBytes) fails.push(`${buf.length} bytes, over the ${row.maxBytes} limit`);
  if (["jpeg", "png", "gif", "webp", "avif"].includes(real) && (row.minW || row.minH)) {
    const size = imageSize(buf, real);
    if (!size) warns.push("could not read the image size");
    else {
      const short = (row.minW && size.w < row.minW) || (row.minH && size.h < row.minH);
      const accepted = row.notes.match(/accepted below limits?\s*\((#\d{3})\)/i);
      if (short && accepted) warns.push(`${size.w}×${size.h}, below the minimum ${row.minW ?? "any"}×${row.minH ?? "any"}: accepted by the human in ${accepted[1]}`);
      else if (short) fails.push(`${size.w}×${size.h}, below the minimum ${row.minW ?? "any"}×${row.minH ?? "any"}: supply a larger original, or record the human's acceptance in memory and write "accepted below limits (#NNN)" in the row's notes`);
    }
  }
  if (real === "svg") for (const s of svgProblems(buf.toString("utf8"))) fails.push(`SVG ${s}`);
  if (real === "mp4" || real === "webm") {
    const streams = ffprobe(p);
    if (streams === null) warns.push("ffprobe not found: audio and codec not checked");
    else {
      if (/no audio/i.test(row.notes) && streams.some((s) => s.codec_type === "audio")) fails.push("has an audio track; the manifest says no audio");
      if (!streams.some((s) => s.codec_type === "video")) fails.push("has no video stream");
    }
    if (real === "mp4") {
      const moov = buf.indexOf("moov");
      const mdat = buf.indexOf("mdat");
      if (moov > 0 && mdat > 0 && moov > mdat) warns.push("moov after mdat: re-encode with faststart so it can play before it finishes loading");
    }
  }
  if (real === "woff2" || real === "woff") {
    const licence = readdirSync(dirname(p)).some((f) => /^(licen[cs]e|ofl|copying)/i.test(f));
    if (!licence) fails.push("no licence file next to the font (LICENSE-…)");
    if (real === "woff") warns.push("WOFF 1: WOFF2 is smaller");
  }
  return { fails, warns };
}

export function checkAll(dir, rows) {
  const results = rows.map((row) => ({ row, ...checkRow(dir, row) }));
  // Files in the same folders that nobody listed: usually a leftover or a wrong name.
  const listed = new Set(rows.map((r) => join(dir, r.path)));
  const folders = new Set(rows.map((r) => dirname(join(dir, r.path))));
  const unlisted = [];
  for (const f of folders) {
    if (!existsSync(f)) continue;
    for (const name of readdirSync(f)) {
      const p = join(f, name);
      if (statSync(p).isFile() && !listed.has(p) && !/^(licen[cs]e|ofl|copying|readme)/i.test(name) && !name.startsWith(".")) unlisted.push(p.slice(dir.length + 1));
    }
  }
  return { results, unlisted };
}

function main() {
  const args = process.argv.slice(2);
  if (args[0] !== "check") {
    console.error("usage: node lp-assets.mjs check [--dir <project root>] [--supplier <name>]");
    process.exit(3);
  }
  let dir = process.cwd();
  let supplier = null;
  for (let i = 1; i < args.length; i++) {
    if (args[i] === "--dir") dir = args[++i];
    else if (args[i] === "--supplier") supplier = args[++i]?.toLowerCase();
    else { console.error(`unknown option ${args[i]}`); process.exit(3); }
  }
  const manifest = join(dir, ".lp", "assets.md");
  if (!existsSync(manifest)) {
    console.log("lp-assets check · no .lp/assets.md: nothing to check");
    process.exit(0);
  }
  const all = parseManifest(readFileSync(manifest, "utf8"));
  const rows = supplier ? all.filter((r) => r.by.toLowerCase().includes(supplier)) : all;
  if (supplier && rows.length < all.length) console.log(`lp-assets check · only rows supplied by "${supplier}": ${rows.length} of ${all.length}`);
  if (rows.length === 0) {
    console.log("lp-assets check · .lp/assets.md has no rows");
    process.exit(0);
  }
  const { results, unlisted } = checkAll(dir, rows);
  const lines = [`lp-assets check · .lp/assets.md · ${rows.length} files`];
  let failed = 0;
  for (const r of results) {
    if (r.fails.length) failed++;
    lines.push(`${r.fails.length ? "✗" : "✓"} ${r.row.path}${r.fails.length ? `: ${r.fails.join("; ")}` : ""}`);
    for (const w of r.warns) lines.push(`  ! ${w}`);
  }
  for (const u of unlisted) lines.push(`! ${u} is not in the manifest: add it, or remove it if it's a leftover`);
  lines.push(failed ? `exit 1: ${failed} of ${rows.length} files fail` : "✓ all listed assets pass");
  console.log(lines.join("\n"));
  process.exit(failed ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
