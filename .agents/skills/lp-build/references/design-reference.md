# Design reference: high-end landing pages

Condensed from a study of Linear, Vercel, Neon, Openlayer and Apple, with values measured from computed styles in Chrome on 2026-12-13 (1366px window). Use these as starting points and defaults (`D` items), not as brand copies. Never reuse another brand's logo, copy or layout.

Core idea: a page feels high-end when its energy comes from the product, the proof and the scale, not from effects.

## 1. Principles

| # | Principle | Why |
| --- | --- | --- |
| 1 | One idea per viewport: headline, paragraph, action and proof visible without scrolling at 1440x900 and 390x844. | Visitors decide in seconds. |
| 2 | Proof next to the promise: a real product view, real command or sourced number right below the hero. | Evidence reads as engineering; claims read as marketing. |
| 3 | Monochrome by default, one accent with meaning. | When one thing has color, the eye knows where to go. |
| 4 | Hairlines instead of shadows and boxes. A card only when spacing can't do the job. | Organizes without weight. |
| 5 | The product image is the hero. Darken only behind text, never the whole image. | Full overlays wash out what you sell. |
| 6 | Light active states: underline, weight or opacity, never a solid block. | A state orients; it shouldn't dominate. |
| 7 | Grid before ornament. Break the grid only on purpose (for example, a peeking carousel card). | Precision separates premium from pretty. |
| 8 | Typography carries the hierarchy: large tight headline, calm body, monospace for data and code. | Size and weight set reading order better than color. |

## 2. Measured tokens

| Token | Linear | Vercel | Neon | Openlayer | Apple |
| --- | --- | --- | --- | --- | --- |
| Background | `#08090A` | `#000000` | `#000000` | `#000000` | `#F5F5F7`/`#FFFFFF` (home), `#000000` (product page) |
| Primary text | `#F7F8F8` | `#EDEDED` | `#FFFFFF` | `#EDEEF0` | `#1D1D1F` light, `#F5F5F7` dark |
| Secondary text | `#8A8F98` | `#A1A1A1` | `#94979E` | `#AFB3BA` | `#6E6E73` |
| Border (dark) | white 8% | white 14% | `#303236` | bluish white 8–11% | white 24% |
| Accent | indigo, nearly absent | none in hero | mint `#CAE6DC` | purple `#8A58C1`, CTAs only | blue `#0071E3`, CTAs only |
| Typeface | Inter Variable | Geist Sans | Inter | display serif + Neue Montreal | SF Pro |
| H1 | 44/44, 590, −0.01em | 64/64, 400, −0.06em | 56/63, 400, −0.04em | 72/71, 400, −0.05em | 56/60, 600, −0.005em |
| H2 | 32/40, 590 | 56/56, 450, −0.06em | 44/49.5, 400, −0.04em | 46/46, 400, −0.05em | — |
| Body | 14–15px | 16px | 18/22.5 | 20/28 | 17px |
| Primary CTA | pill 40px, light fill | pill 40px, light fill | pill 44px, white fill | 8px radius, 48px, brand fill | pill 44px, brand fill |
| Max width | 1436px | 1448px | 1600px | 1174px | 1024px |
| Section spacing | 128px | 96–120px (guideline) | 128px | 48–52px | 144px |

### Defaults to use when the PRD is silent

| Token | Default | Acceptable range |
| --- | --- | --- |
| Dark background | `#000000` | `#000000`–`#0A0A0A` |
| Dark primary text | `#EDEDED` | `#EDEDED`–`#F7F8F8`; avoid pure `#FFFFFF` |
| Dark secondary text | `#A1A1A1` | `#8A8F98`–`#AFB3BA` |
| Dark hairline | white at 8% | 7–14% |
| Light background | `#FAFAFA` page, `#FFFFFF` surface | — |
| Light primary text | `#171717` | `#171717`–`#1D1D1F` |
| Light secondary text | `#4D4D4D` | `#4D4D4D`–`#6E6E73` |
| Light hairline | black at 8% | — |
| H1 | 56–72px desktop, 40px mobile | Pick one strategy (below) |
| H2 | 32–56px desktop, 28–32px mobile | — |
| Body | 16–18px, line length 60–68 characters | — |
| Primary CTA | pill, 40–48px tall, highest-contrast element on screen | — |
| Buttons in hero | 1 primary + at most 1 secondary | — |
| Radii | 6–8px surfaces and controls, pill for marketing actions | Square corners allowed if used consistently |
| Content width | 1150–1450px, 24–64px side margins | — |
| Section spacing | 96–144px desktop, 64px mobile | — |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 | — |

Two headline strategies, never mixed on one page:

- **Light and tight:** weight 400–450, tracking −0.04 to −0.06em (Vercel, Neon, Openlayer).
- **Semibold and neutral:** weight 590–600, tracking −0.01em to 0 (Linear, Apple).

Patterns seen across all five:

- The primary CTA is the brightest or highest-contrast element on screen.
- The accent appears on one kind of element only, or not at all.
- Two-tone headlines are common: the second sentence in secondary gray or a subtle gradient.
- Serif display faces also work in a tech context if the tracking stays tight.

## 3. Landing page anatomy

| Section | Rule |
| --- | --- |
| Announcement bar | Optional. Real news only. One line, one link. |
| Navigation | 5–7 links. At most one highlighted button. |
| Hero | Headline of about 8 words or fewer saying what the product does. One primary action, at most one secondary. Proof visible. Prefer headline in columns 1–7 and proof in 8–12 over a centered hero + card grid. |
| Social proof | One sourced number, or monochrome logos. Not both competing. |
| Capabilities | One claim and one proof per section. The most important capability gets more width. Ruled grid or hairline cells, not a card per item. |
| Testimonials | Exact quote, name and role, placed next to what it proves. |
| Numbers | Unit, population, period and source next to the number. Caveats as footnotes. |
| Closing CTA | Repeat the hero's pair of actions. |
| FAQ | Only for complex or enterprise purchases. |
| Footer | Sitemap columns. Theme and language selectors live here. |

Pages now also serve agents: consider a machine-readable version (markdown or `llms.txt`) with what the product does and how to start.

## 4. Light and dark themes

- A dark theme is not the light theme inverted. Name tokens by role (background, border, secondary text), not by color.
- Generate palettes in a perceptual space (OKLCH or LCH) so equal lightness looks equal.
- Depth: in light, separate with hairlines or a secondary background. In dark, shadows vanish; elevated surfaces get slightly lighter.
- Never pure white on black or pure black on white for body text.
- Adjust the accent's lightness per theme; keep the hue.
- Slightly darken images with white backgrounds in dark mode so they don't glow.
- Ship logo and icons in both versions.
- The primary CTA flips with the theme so it stays the highest-contrast element.
- Glows and light effects belong to dark mode; they go flat on white.
- Follow the system preference; offer a quiet override in the footer.
- Both themes must keep the same hierarchy and pass WCAG AA.

## 5. Multi-language (EN and PT-BR)

Average expansion from English to European languages (IBM, via W3C): up to 10 characters 200–300%; 11–20 180–200%; 21–30 160–180%; 31–50 140–160%; over 70 130%. Short strings grow the most.

- No fixed widths on buttons, tabs or labels. Let text reflow.
- Write the headline in both languages before locking the hero layout.
- Don't abbreviate to fit.
- Check accented glyphs (ã, ç, ê) in the display face, especially under tight tracking.
- Copy lives in translation files, never inside images.
- Language selector in the footer, each language named in itself ("Português", "English"), no flags.
- Set `lang` on `<html>` per locale.

## 6. Anti-patterns

| Anti-pattern | Instead |
| --- | --- |
| Overlay over the whole photo | Darken only behind the text |
| Solid-block active state | Underline, weight or opacity |
| Several accent colors | One accent with meaning |
| Shadows, glows, glass, decorative gradients | Hairlines and space |
| Centered hero followed by a card grid | Two-column hero with proof |
| Cards inside cards, decorative icon tiles | Hairline grid |
| All-caps letter-spaced eyebrows | Remove; monospace only for real data |
| Hype words ("powerful", "seamless", "revolutionary") | A verb and a concrete result |
| Entrance animations everywhere, parallax, marquees | Motion only for state changes; respect `prefers-reduced-motion` |
| Fixed-width labels | Reflowing text |
| Testing one theme or one language | Review the combinations the checklist declares |

These are defaults, not laws. Break one only when you can say what you gain, and record the reason in memory.

## 7. Accessibility baseline

One `h1`, headings in order, landmarks, a skip link, visible focus, WCAG AA contrast, no meaning carried by color alone, and a page that works without animation.
