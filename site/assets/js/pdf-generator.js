const FONT_FILES = {
  ubuntu400: "ubuntu-400.ttf",
  ubuntu700: "ubuntu-700.ttf",
  figtree400: "figtree-400.ttf",
  figtree500: "figtree-500.ttf",
  figtree700: "figtree-700.ttf",
};

let libsPromise = null;
let fontsPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Unable to load ${src}`));
    document.head.appendChild(script);
  });
}

function loadLibraries() {
  if (!libsPromise) {
    const vendor = new URL("../vendor/", import.meta.url).href;
    libsPromise = Promise.all([
      loadScript(`${vendor}pdf-lib.min.js`),
      loadScript(`${vendor}fontkit.umd.min.js`),
    ]).then(() => {
      const PDFLib = window.PDFLib;
      const fontkit = window.fontkit;
      if (!PDFLib || !fontkit) throw new Error("PDF libraries did not initialise");
      return { PDFLib, fontkit };
    }).catch((error) => {
      libsPromise = null;
      throw error;
    });
  }
  return libsPromise;
}

function loadFonts() {
  if (!fontsPromise) {
    const base = new URL("../fonts/pdf/", import.meta.url).href;
    fontsPromise = Promise.all(
      Object.entries(FONT_FILES).map(async ([key, file]) => {
        const response = await fetch(`${base}${file}`, { credentials: "same-origin" });
        if (!response.ok) throw new Error(`Unable to load ${file}`);
        const buffer = await response.arrayBuffer();
        return [key, new Uint8Array(buffer)];
      }),
    ).then((entries) => Object.fromEntries(entries)).catch((error) => {
      fontsPromise = null;
      throw error;
    });
  }
  return fontsPromise;
}

function fill(template, vars) {
  if (typeof template !== "string") return "";
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
  );
}

function parseColor(PDFLib, hex) {
  const clean = String(hex || "").trim().replace(/^#/, "");
  if (clean.length !== 6 && clean.length !== 8) throw new Error("Missing print colour token");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
  return { color: PDFLib.rgb(r, g, b), opacity: a };
}

function longDate(iso, locale) {
  const match = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return String(iso || "");
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  try {
    return new Intl.DateTimeFormat(locale === "pt-BR" ? "pt-BR" : "en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  } catch (error) {
    return String(iso || "");
  }
}

function wrapText(text, font, size, maxWidth) {
  const value = String(text == null ? "" : text);
  const paragraphs = value.split(/\r?\n/);
  const lines = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (!line || font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
      } else {
        lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines.length ? lines : [""];
}

function fitText(text, font, initialSize, minSize, maxWidth) {
  let size = initialSize;
  let value = String(text || "");
  while (size > minSize && font.widthOfTextAtSize(value, size) > maxWidth) size -= 0.25;
  if (font.widthOfTextAtSize(value, size) <= maxWidth) return { text: value, size };
  const suffix = "…";
  let trimmed = value;
  while (trimmed.length > 1 && font.widthOfTextAtSize(`${trimmed}${suffix}`, size) > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return { text: `${trimmed}${suffix}`, size };
}

function extractHighlight(template) {
  const match = String(template || "").match(/\{highlight\}(.*?)\{\/highlight\}/);
  return match ? match[1] : "";
}

function singularizeStandfirst(text) {
  return String(text)
    .replace(/\brestaurants\b/i, "restaurant")
    .replace(/\brestaurantes\b/i, "restaurante");
}

function drawTrackedText(page, PDFLib, text, x, topBaseline, top, options) {
  const { font, size, tracking = 0, color, opacity = 1 } = options;
  let cursor = x;
  for (const char of String(text)) {
    page.drawText(char, {
      x: cursor,
      y: top.pageHeight - topBaseline,
      size,
      font,
      color,
      opacity,
    });
    cursor += font.widthOfTextAtSize(char, size) + tracking;
  }
  return cursor - x;
}

export async function buildPdfDocument({ PDFLib, fontkit, fonts, payload }) {
  const doc = await PDFLib.PDFDocument.create();
  doc.registerFontkit(fontkit);
  const ubuntu400 = await doc.embedFont(fonts.ubuntu400, { subset: true });
  const ubuntu700 = await doc.embedFont(fonts.ubuntu700, { subset: true });
  const figtree400 = await doc.embedFont(fonts.figtree400, { subset: true });
  const figtree500 = await doc.embedFont(fonts.figtree500, { subset: true });
  const figtree700 = await doc.embedFont(fonts.figtree700, { subset: true });

  const { locale, title, name, dateISO, restaurants, verifiedAt, strings: s, palette } = payload;
  const print = {
    paper: parseColor(PDFLib, palette.paper),
    primary: parseColor(PDFLib, palette.primary),
    secondary: parseColor(PDFLib, palette.secondary),
    hairline: parseColor(PDFLib, palette.hairline),
    accent: parseColor(PDFLib, palette.accent),
  };

  const PAGE_W = 595.276;
  const PAGE_H = 841.89;
  const MARGIN = (PAGE_W * 20) / 210;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const RUNNING_BASELINE = MARGIN + 10;
  const RUNNING_RULE = MARGIN + 22;
  const NEXT_PAGE_BODY_TOP = RUNNING_RULE + 24;
  const FOOTER_RULE = PAGE_H - MARGIN - 32;
  const BODY_BOTTOM = FOOTER_RULE - 12;

  const S = 0.75;
  const TITLE_SIZE = 44 * S;
  const TITLE_LINE = 37;
  const TITLE_BAND = 12 * S;
  const STAND_SIZE = 14 * S;
  const STAND_LINE = 13;
  const VISIT_SIZE = 13 * S;
  const RUNNING_SIZE = 11 * S;
  const WORDMARK_SIZE = 16 * S;
  const EYEBROW_SIZE = 11 * S;
  const TIER_SIZE = 10 * S;
  const INDEX_SIZE = 12 * S;
  const NAME_SIZE = 24 * S;
  const NAME_LINE = 20.5;
  const META_SIZE = 13 * S;
  const META_LINE = 12.2;
  const CONTACT_SIZE = 12 * S;
  const CONTACT_LINE = 11.5;
  const NOTE_LABEL_SIZE = 10 * S;
  const NOTE_SIZE = 13 * S;
  const NOTE_LINE = 12.2;
  const FOOTER_SIZE = 9 * S;
  const FOOTER_LINE = 8.4;
  const ENTRY_PAD_Y = 28 * S;
  const INDEX_W = 32 * S;
  const GAP1 = 24 * S;
  const NOTE_W = 200 * S;
  const GAP2 = 24 * S;
  const NOTE_RULE_W = 2 * S;
  const NOTE_PAD_LEFT = 14 * S;
  const BODY_X = MARGIN + INDEX_W + GAP1;
  const NOTE_X = MARGIN + CONTENT_W - NOTE_W;
  const BODY_W = NOTE_X - GAP2 - BODY_X;
  const NOTE_TEXT_W = NOTE_W - NOTE_RULE_W - NOTE_PAD_LEFT;
  const TRACKING_8 = 0.08;

  const pageTop = { pageHeight: PAGE_H };
  const pages = [];

  const drawTextTop = (page, text, x, topBaseline, font, size, color, opacity = 1) => {
    page.drawText(String(text == null ? "" : text), {
      x,
      y: PAGE_H - topBaseline,
      size,
      font,
      color: color,
      opacity,
    });
  };

  const drawHairline = (page, topY, x1 = MARGIN, x2 = MARGIN + CONTENT_W, thickness = 0.5) => {
    page.drawLine({
      start: { x: x1, y: PAGE_H - topY },
      end: { x: x2, y: PAGE_H - topY },
      thickness,
      color: print.hairline.color,
      opacity: print.hairline.opacity,
    });
  };

  const highlightPhrase = extractHighlight(s["hero.h1"]);
  const verifiedLong = longDate(verifiedAt, locale);
  const dateLong = longDate(dateISO, locale);
  const count = restaurants.length;
  const standfirstRaw = fill(s["pdf.standfirst"], { n: count });
  const standfirst = count === 1 ? singularizeStandfirst(standfirstRaw) : standfirstRaw;
  const runningMeta = fill(s["pdf.running.meta"], { title, date: dateLong });
  const visitText = fill(s["pdf.visit"], { date: dateLong });
  const eyebrowText = name ? fill(s["pdf.by"], { name }).toUpperCase() : "";

  const drawRunningHead = (page) => {
    drawTextTop(page, s.brand, MARGIN, RUNNING_BASELINE, ubuntu700, WORDMARK_SIZE, print.primary.color);
    const brandWidth = ubuntu700.widthOfTextAtSize(s.brand, WORDMARK_SIZE);
    const metaMax = CONTENT_W - brandWidth - 16;
    const fitted = fitText(runningMeta, figtree400, RUNNING_SIZE, 6.5, metaMax);
    const metaWidth = figtree400.widthOfTextAtSize(fitted.text, fitted.size);
    drawTextTop(page, fitted.text, MARGIN + CONTENT_W - metaWidth, RUNNING_BASELINE, figtree400, fitted.size, print.secondary.color);
    drawHairline(page, RUNNING_RULE);
  };

  const newPage = () => {
    const page = doc.addPage([PAGE_W, PAGE_H]);
    pages.push(page);
    drawRunningHead(page);
    return page;
  };

  let page = newPage();
  let cursorTop = RUNNING_RULE + 34;

  if (eyebrowText) {
    drawTrackedText(page, PDFLib, eyebrowText, MARGIN, cursorTop + EYEBROW_SIZE * 0.8, pageTop, {
      font: figtree500,
      size: EYEBROW_SIZE,
      tracking: EYEBROW_SIZE * TRACKING_8,
      color: print.secondary.color,
    });
    cursorTop += EYEBROW_SIZE + 16;
  }

  const titleLines = wrapText(title, ubuntu700, TITLE_SIZE, CONTENT_W);
  for (const line of titleLines) {
    const baseline = cursorTop + TITLE_SIZE * 0.78;
    if (highlightPhrase) {
      const index = line.indexOf(highlightPhrase);
      if (index >= 0) {
        const prefix = line.slice(0, index);
        const prefixWidth = ubuntu700.widthOfTextAtSize(prefix, TITLE_SIZE);
        const phraseWidth = ubuntu700.widthOfTextAtSize(highlightPhrase, TITLE_SIZE);
        page.drawRectangle({
          x: MARGIN + prefixWidth,
          y: PAGE_H - (baseline - 7 + TITLE_BAND),
          width: phraseWidth,
          height: TITLE_BAND,
          color: print.accent.color,
        });
      }
    }
    drawTextTop(page, line, MARGIN, baseline, ubuntu700, TITLE_SIZE, print.primary.color);
    cursorTop += TITLE_LINE;
  }

  cursorTop += 3;
  const standLines = wrapText(standfirst, figtree400, STAND_SIZE, CONTENT_W);
  for (const line of standLines) {
    const baseline = cursorTop + STAND_SIZE * 0.8;
    drawTextTop(page, line, MARGIN, baseline, figtree400, STAND_SIZE, print.secondary.color);
    cursorTop += STAND_LINE;
  }

  cursorTop += 4;
  drawTextTop(page, visitText, MARGIN, cursorTop + VISIT_SIZE * 0.8, figtree400, VISIT_SIZE, print.secondary.color);
  cursorTop += VISIT_SIZE + 22;

  let entriesOnPage = 0;

  const layoutEntry = (restaurant, index) => {
    const note = typeof restaurant.note === "string" ? restaurant.note.trim() : "";
    const cuisine = restaurant.cuisine?.[locale] || restaurant.cuisine?.en || "";
    const level =
      Number.isInteger(restaurant.priceLevel) && restaurant.priceLevel >= 1 && restaurant.priceLevel <= 4
        ? restaurant.priceLevel
        : null;
    const metaParts = [];
    if (cuisine) metaParts.push(cuisine);
    if (level) metaParts.push("$".repeat(level));
    const metaText = metaParts.join(" · ");
    const tierText = (
      Number(restaurant.stars) === 1
        ? s["card.stars.sr.one"]
        : fill(s["card.stars.sr"], { n: restaurant.stars })
    ).toUpperCase();
    const nameLines = wrapText(restaurant.name, ubuntu700, NAME_SIZE, BODY_W);
    const metaLines = metaText ? wrapText(metaText, figtree400, META_SIZE, BODY_W) : [];

    const contactLines = [];
    if (restaurant.address) {
      for (const line of wrapText(restaurant.address, figtree400, CONTACT_SIZE, BODY_W)) {
        contactLines.push({ address: line, website: null });
      }
    }
    if (restaurant.website) {
      const website = String(restaurant.website);
      const websiteWidth = figtree400.widthOfTextAtSize(website, CONTACT_SIZE);
      if (contactLines.length) {
        const last = contactLines[contactLines.length - 1];
        const addressWidth = figtree400.widthOfTextAtSize(last.address || "", CONTACT_SIZE);
        if (addressWidth + 12 + websiteWidth <= BODY_W) last.website = website;
        else contactLines.push({ address: null, website });
      } else {
        contactLines.push({ address: null, website });
      }
    }

    const noteLines = note ? wrapText(note, figtree400, NOTE_SIZE, NOTE_TEXT_W) : [];
    let bodyH = TIER_SIZE * 1.25;
    if (nameLines.length) bodyH += 3 + nameLines.length * NAME_LINE;
    if (metaLines.length) bodyH += 3 + metaLines.length * META_LINE;
    if (contactLines.length) bodyH += 6 + contactLines.length * CONTACT_LINE;
    const noteH = note ? NOTE_LABEL_SIZE * 1.25 + 5 + noteLines.length * NOTE_LINE : 0;
    const h = ENTRY_PAD_Y * 2 + Math.max(bodyH, noteH);
    return {
      index,
      note,
      tierText,
      nameLines,
      metaLines,
      contactLines,
      noteLines,
      noteH,
      height: h,
    };
  };

  const drawEntry = (targetPage, layout, topY) => {
    drawHairline(targetPage, topY);
    const contentTop = topY + ENTRY_PAD_Y;
    drawTextTop(
      targetPage,
      String(layout.index + 1).padStart(2, "0"),
      MARGIN,
      contentTop + INDEX_SIZE * 0.8,
      figtree500,
      INDEX_SIZE,
      print.secondary.color,
    );

    let y = contentTop;
    drawTrackedText(targetPage, PDFLib, layout.tierText, BODY_X, y + TIER_SIZE * 0.8, pageTop, {
      font: figtree500,
      size: TIER_SIZE,
      tracking: TIER_SIZE * TRACKING_8,
      color: print.secondary.color,
    });
    y += TIER_SIZE * 1.25 + 3;
    for (const line of layout.nameLines) {
      drawTextTop(targetPage, line, BODY_X, y + NAME_SIZE * 0.8, ubuntu700, NAME_SIZE, print.primary.color);
      y += NAME_LINE;
    }
    if (layout.metaLines.length) {
      y += 3;
      for (const line of layout.metaLines) {
        drawTextTop(targetPage, line, BODY_X, y + META_SIZE * 0.8, figtree400, META_SIZE, print.secondary.color);
        y += META_LINE;
      }
    }
    if (layout.contactLines.length) {
      y += 6;
      for (const line of layout.contactLines) {
        let x = BODY_X;
        if (line.address) {
          drawTextTop(targetPage, line.address, x, y + CONTACT_SIZE * 0.8, figtree400, CONTACT_SIZE, print.primary.color);
          x += figtree400.widthOfTextAtSize(line.address, CONTACT_SIZE) + 12;
        }
        if (line.website) {
          const width = figtree400.widthOfTextAtSize(line.website, CONTACT_SIZE);
          drawTextTop(targetPage, line.website, x, y + CONTACT_SIZE * 0.8, figtree400, CONTACT_SIZE, print.primary.color);
          targetPage.drawLine({
            start: { x, y: PAGE_H - (y + CONTACT_SIZE * 0.8 + 1.5) },
            end: { x: x + width, y: PAGE_H - (y + CONTACT_SIZE * 0.8 + 1.5) },
            thickness: 0.4,
            color: print.primary.color,
          });
        }
        y += CONTACT_LINE;
      }
    }

    if (layout.note) {
      const ruleHeight = Math.max(layout.noteH, 12);
      targetPage.drawLine({
        start: { x: NOTE_X, y: PAGE_H - contentTop },
        end: { x: NOTE_X, y: PAGE_H - (contentTop + ruleHeight) },
        thickness: NOTE_RULE_W,
        color: print.secondary.color,
      });
      const noteTextX = NOTE_X + NOTE_RULE_W + NOTE_PAD_LEFT;
      drawTrackedText(targetPage, PDFLib, s["pdf.note.label"], noteTextX, contentTop + NOTE_LABEL_SIZE * 0.8, pageTop, {
        font: figtree500,
        size: NOTE_LABEL_SIZE,
        tracking: NOTE_LABEL_SIZE * TRACKING_8,
        color: print.secondary.color,
      });
      let ny = contentTop + NOTE_LABEL_SIZE * 1.25 + 5;
      for (const line of layout.noteLines) {
        drawTextTop(targetPage, line, noteTextX, ny + NOTE_SIZE * 0.8, figtree400, NOTE_SIZE, print.primary.color);
        ny += NOTE_LINE;
      }
    }
  };

  restaurants.forEach((restaurant, index) => {
    const layout = layoutEntry(restaurant, index);
    if (cursorTop + layout.height > BODY_BOTTOM && !(entriesOnPage === 0 && cursorTop <= NEXT_PAGE_BODY_TOP + 1)) {
      page = newPage();
      cursorTop = NEXT_PAGE_BODY_TOP;
      entriesOnPage = 0;
    }
    drawEntry(page, layout, cursorTop);
    cursorTop += layout.height;
    entriesOnPage += 1;
  });

  if (restaurants.length) drawHairline(pages[pages.length - 1], cursorTop);

  const totalPages = pages.length;
  const pageClauseFor = (pageNumber) =>
    locale === "pt-BR"
      ? `Página ${pageNumber} de ${totalPages}.`
      : `Page ${pageNumber} of ${totalPages}.`;
  pages.forEach((footerPage, i) => {
    const pageNumber = i + 1;
    const clause = pageClauseFor(pageNumber);
    const fullFooter = fill(s["pdf.footer"], {
      verifiedAt: verifiedLong,
      page: pageNumber,
      pages: totalPages,
    });
    const leftText = fullFooter.includes(clause) ? fullFooter.replace(clause, "").trim() : fullFooter;
    drawHairline(footerPage, FOOTER_RULE);
    const leftMax = 460 * S;
    const lines = wrapText(leftText, figtree400, FOOTER_SIZE, leftMax);
    let footerTop = FOOTER_RULE + 9.5;
    for (const line of lines.slice(0, 3)) {
      drawTextTop(footerPage, line, MARGIN, footerTop, figtree400, FOOTER_SIZE, print.secondary.color);
      footerTop += FOOTER_LINE;
    }
    const clauseWidth = figtree500.widthOfTextAtSize(clause, FOOTER_SIZE);
    drawTextTop(
      footerPage,
      clause,
      MARGIN + CONTENT_W - clauseWidth,
      FOOTER_RULE + 9.5,
      figtree500,
      FOOTER_SIZE,
      print.secondary.color,
    );
  });

  doc.setTitle(title);
  doc.setAuthor(name || "SP Restaurants");
  if (typeof doc.setLanguage === "function") {
    doc.setLanguage(locale === "pt-BR" ? "pt-BR" : "en-US");
  }
  const now = new Date();
  if (typeof doc.setCreationDate === "function") doc.setCreationDate(now);
  if (typeof doc.setModificationDate === "function") doc.setModificationDate(now);
  if (typeof doc.setCreator === "function") doc.setCreator("SP Restaurants");
  if (typeof doc.setProducer === "function") doc.setProducer("SP Restaurants");

  const bytes = await doc.save();
  const filename = fill(s["pdf.filename"], { date: dateISO });
  const sizeKB = Math.max(1, Math.ceil(bytes.length / 1024));
  return { bytes, filename, sizeKB, pageCount: totalPages };
}

export async function generatePdf(payload) {
  const [{ PDFLib, fontkit }, fonts] = await Promise.all([loadLibraries(), loadFonts()]);
  return buildPdfDocument({ PDFLib, fontkit, fonts, payload });
}
