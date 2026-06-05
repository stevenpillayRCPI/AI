/* ============================================================================
 * RCPI Vyond Slide Designer — REUSABLE GENERATOR TEMPLATE
 * ----------------------------------------------------------------------------
 * For a new script: keep everything above the SLIDES section untouched,
 * edit only the SLIDES section. Each new piece is a short diff, not a rewrite.
 *
 * Run:   export NODE_PATH=$(npm root -g) && node build.js
 * Deps:  pptxgenjs react react-dom sharp react-icons
 *
 * VYOND IMPORT NOTE:
 *   Vyond drops native PPTX shape fills on preview/export (they show in edit
 *   mode only). Fix: all filled shapes use addImage with solid-colour PNGs
 *   instead of addShape. BLOCKS (rect) and CIRCLES are pre-rendered at startup
 *   via sharp and cached. Text and existing PNG icons are unaffected.
 *   roundBox() still uses addShape — avoid it unless you can replace manually.
 *
 * Brand floor:
 *   - 16:9 @ 13.333 x 7.5, Lato, WHITE background.
 *   - ACUTE CORNERS by default (box() uses addImage rect PNG).
 *   - Navy + gold LEAD. Coral = warning/negative beats only.
 *   - Dark fills (navy/coral) → WHITE text.
 *   - Pale tints (pNavy/pGold/pCoral) → NAVY or CHARCOAL text.
 *   - Black text allowed on mid-tone fills where it lifts contrast.
 *   - Gold/teal/cyan/amber/lilac/sage: never solid fills behind text.
 *   - Headings: contained navy box, white text, CENTRED by default.
 *     Vary with align:"left" or lower y only to make a slide stand out.
 *     NOT full-width bars.
 *   - Pull-quote = navy box + gold quote mark + white italic text.
 *   - Title slides must be unique per deck — never repeat the same layout.
 *   - Verbatim script → speaker notes. Slide faces stay sparse.
 *   - teal, sage, magenta dropped from default rotation.
 * ========================================================================== */
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const FA = require("react-icons/fa");
 
// ---- palette (no '#') ------------------------------------------------------
const C = {
  navy: "002d72", gold: "be9f57", cyan: "00aec7", amber: "f2a900",
  magenta: "af1685", coral: "df4661", teal: "006272", lilac: "be88b9",
  sage: "557766",
  white: "FFFFFF", black: "000000", charcoal: "2B2B2B", paper: "F8F9FA",
  pNavy: "EAEEF6", pGold: "F5EFE1", pCoral: "FBE8EC",
};
const FONT = "Lato";
const W = 13.333, H = 7.5;
 
// ---- PNG caches (populated in async IIFE before any slide code) ------------
const BLOCKS  = {};   // hex -> solid 2×2 PNG  (stretched rect via addImage)
const CIRCLES = {};   // hex -> circle PNG      (circle via addImage)
 
// ---- icon pipeline ---------------------------------------------------------
async function icon(name, hexWithHash, size = 256) {
  const Comp = FA[name];
  if (!Comp) throw new Error("Missing icon: " + name);
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Comp, { color: hexWithHash, size: String(size) })
  );
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}
 
// ---- helpers ---------------------------------------------------------------
// All filled areas use addImage (PNG) so they survive Vyond import.
 
function box(slide, x, y, w, h, fill) {
  slide.addImage({ data: BLOCKS[fill], x, y, w, h });
}
 
// Rounded corners — opt-in only. Uses addShape so will NOT survive Vyond
// import as-is; replace manually in Vyond or avoid for Vyond projects.
function roundBox(slide, x, y, w, h, fill, rad = 0.1) {
  slide.addShape("roundRect", { x, y, w, h, rectRadius: rad,
    fill: { color: fill }, line: { type: "none" } });
}
 
function iconCircle(slide, icoData, cx, cy, d, fill) {
  slide.addImage({ data: CIRCLES[fill], x: cx, y: cy, w: d, h: d });
  const pad = d * 0.27;
  slide.addImage({ data: icoData, x: cx + pad, y: cy + pad,
    w: d - 2 * pad, h: d - 2 * pad });
}
 
// Thin divider rule — delegates to box() so it also uses PNG/addImage.
function rule(slide, x, y, w, h, color) {
  const isH = w > h;
  if (isH) box(slide, x, y - 0.012, w, 0.025, color);
  else     box(slide, x - 0.012, y, 0.025, h, color);
}
 
function pill(slide, text, x, y, w, h, fill, color) {
  box(slide, x, y, w, h, fill);
  slide.addText(text, { x, y, w, h, align: "center", valign: "middle", margin: 0,
    fontFace: FONT, fontSize: 12, bold: true, color, charSpacing: 1 });
}
 
// Contained navy heading box, white text, centred by default.
// Pass align:"left" to vary placement for emphasis.
function heading(slide, text, { y = 0.55, fontSize = 30, align = "center" } = {}) {
  const charW = (fontSize / 72) * 0.55;
  const w = Math.min(Math.max(text.length * charW + 0.85, 3.6), 11.8);
  const h = 0.92;
  const x = align === "left" ? 0.75 : (W - w) / 2;
  box(slide, x, y, w, h, C.navy);
  slide.addText(text, { x, y, w, h, align: "center", valign: "middle", margin: 0,
    fontFace: FONT, fontSize, bold: true, color: C.white });
  return { x, y, w, h, bottom: y + h };
}
 
const notes = (s, t) => s.addNotes(t);
 
(async () => {
  // ---- pre-render solid-colour PNGs for every palette hex -----------------
  for (const hex of Object.values(C)) {
    if (!/^[0-9a-fA-F]{6}$/.test(hex)) continue;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
 
    const rectSvg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200">` +
  `<rect x="0" y="0" width="200" height="200" fill="#${hex}"/></svg>`;
const rectPng = await sharp(Buffer.from(rectSvg)).png().toBuffer();
BLOCKS[hex] = "image/png;base64," + rectPng.toString("base64");
 
    const circleSvg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">` +
      `<circle cx="128" cy="128" r="128" fill="#${hex}"/></svg>`;
    const circlePng = await sharp(Buffer.from(circleSvg)).png().toBuffer();
    CIRCLES[hex] = "image/png;base64," + circlePng.toString("base64");
  }
 
  // ---- pre-render icon glyphs (white unless noted) ------------------------
  const I = {
    exclude:   await icon("FaUsersSlash",         "#FFFFFF"),
    isolate:   await icon("FaUserLock",           "#FFFFFF"),
    selfBlame: await icon("FaHeartBroken",        "#FFFFFF"),
    cholera:   await icon("FaTint",               "#FFFFFF"),
    plague:    await icon("FaBiohazard",          "#FFFFFF"),
    care:      await icon("FaHandHoldingMedical", "#FFFFFF"),
    lockCoral: await icon("FaUserLock",           "#" + C.coral),
    ribbon:    await icon("FaRibbon",             "#FFFFFF"),
    shamed:    await icon("FaCommentSlash",       "#FFFFFF"),
    avoided:   await icon("FaBan",               "#FFFFFF"),
    denied:    await icon("FaHandPaper",          "#FFFFFF"),
    delayed:   await icon("FaClock",             "#FFFFFF"),
  };
 
  const p = new pptxgen();
  p.defineLayout({ name: "RCPI", width: W, height: H });
  p.layout = "RCPI";
  p.author = "RCPI"; p.title = "RCPI Template";
  const slide = () => { const s = p.addSlide(); s.background = { color: C.white }; return s; };
 
  /* ==========================================================================
   * SLIDES — edit this section per script.
   *
   * Layout library (copy-ready recipes):
   *  1  Centred title card              7  Two-stat comparison cards
   *  2  Split panel + pull-quote        8  Horizontal icon timeline
   *  3  Two case cards                  9  Two-tone title split
   *  4  Before → after swap            10  Wide statement card + icon rows
   *  5  Headline + visual callout      11  Four-column card grid
   *  6  Icon-label 2×2 grid            12  Monolithic warning card
   *                                    13  Three-panel triptych
   * ======================================================================== */
 
  // ── Layout 1 — Centred title card ──────────────────────────────────────────
  {
    const s = slide();
    s.addText("Title", { x: 0, y: 1.45, w: W, h: 1.7, align: "center", valign: "middle",
      margin: 0, fontFace: FONT, fontSize: 96, bold: true, color: C.navy, charSpacing: 1 });
    const chips = ["chip one", "chip two", "chip three"];
    const cw = [2.0, 2.6, 2.9], gap = 0.78, cy = 4.55, ch = 0.95;
    let cx = (W - (cw.reduce((a, b) => a + b, 0) + gap * 2)) / 2;
    chips.forEach((t, i) => {
      box(s, cx, cy, cw[i], ch, C.navy);
      s.addText(t, { x: cx, y: cy, w: cw[i], h: ch, align: "center", valign: "middle",
        margin: 0, fontFace: FONT, fontSize: 19, bold: true, color: C.white });
      cx += cw[i];
      if (i < chips.length - 1) {
        s.addText("→", { x: cx, y: cy, w: gap, h: ch, align: "center", valign: "middle",
          margin: 0, fontFace: FONT, fontSize: 30, bold: true, color: C.gold });
        cx += gap;
      }
    });
    notes(s, "Script line 1.");
  }
 
  // ── Layout 2 — Split panel + navy pull-quote (gold quote mark) ─────────────
  {
    const s = slide();
    heading(s, "Heading text");
    const rows = [
      [I.exclude, "Row label one"],
      [I.isolate, "Row label two"],
      [I.selfBlame, "Row label three"],
    ];
    let ry = 2.25; const d = 0.95;
    rows.forEach(([ic, label]) => {
      iconCircle(s, ic, 0.78, ry, d, C.navy);
      s.addText(label, { x: 0.78 + d + 0.35, y: ry, w: 5.0, h: d, valign: "middle",
        margin: 0, fontFace: FONT, fontSize: 23, bold: true, color: C.navy });
      ry += 1.3;
    });
    box(s, 7.45, 1.95, 5.25, 4.45, C.navy);
    s.addText("\u201c", { x: 7.7, y: 1.95, w: 1.2, h: 1.2, margin: 0,
      fontFace: FONT, fontSize: 80, bold: true, color: C.gold });
    s.addText("Pull quote text goes here.",
      { x: 7.95, y: 3.0, w: 4.3, h: 2.6, valign: "middle", margin: 0,
        fontFace: FONT, fontSize: 27, bold: true, italic: true, color: C.white,
        lineSpacingMultiple: 1.1 });
    notes(s, "Script line 2.");
  }
 
  // ── Layout 3 — Two case cards (pale tints, era pills) ──────────────────────
  {
    const s = slide();
    heading(s, "Heading text");
    const cases = [
      { fill: C.pNavy, ic: I.cholera, tag: "Context · Era", l1: "Group one", l2: "Condition" },
      { fill: C.pGold, ic: I.plague,  tag: "Context · Era", l1: "Group two", l2: "Condition" },
    ];
    const cy = 2.15, ch = 4.6, cw = 5.67;
    cases.forEach((c, i) => {
      const cx = 0.75 + i * (cw + 0.6);
      box(s, cx, cy, cw, ch, c.fill);
      iconCircle(s, c.ic, cx + 0.5, cy + 0.55, 1.15, C.navy);
      pill(s, c.tag, cx + cw - 3.0, cy + 0.83, 2.55, 0.5, C.white, C.navy);
      s.addText([
        { text: c.l1, options: { breakLine: true, fontSize: 30, bold: true, color: C.navy } },
        { text: c.l2, options: { fontSize: 24, bold: true, color: C.charcoal } },
      ], { x: cx + 0.5, y: cy + 2.4, w: cw - 1.0, h: 1.6, valign: "top",
        margin: 0, fontFace: FONT, lineSpacingMultiple: 1.05 });
    });
    notes(s, "Script line 3.");
  }
 
  // ── Layout 4 — Before → after swap ─────────────────────────────────────────
  // Neutral = pale gold + navy text. Harm = coral + white text. Gold arrow.
  {
    const s = slide();
    heading(s, "Heading text");
    const by = 2.6, bh = 3.5, bw = 5.25;
    box(s, 0.75, by, bw, bh, C.pGold);
    iconCircle(s, I.care, 0.75 + bw / 2 - 0.65, by + 0.55, 1.3, C.navy);
    s.addText("Before label", { x: 0.95, y: by + 2.15, w: bw - 0.4, h: 1.1,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 25, bold: true, color: C.navy });
    s.addText("→", { x: 6.0, y: by, w: 1.33, h: bh, align: "center", valign: "middle",
      margin: 0, fontFace: FONT, fontSize: 54, bold: true, color: C.gold });
    box(s, 7.33, by, bw, bh, C.coral);
    iconCircle(s, I.lockCoral, 7.33 + bw / 2 - 0.65, by + 0.55, 1.3, C.white);
    s.addText("After label", { x: 7.53, y: by + 2.15, w: bw - 0.4, h: 1.1,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 25, bold: true, color: C.white });
    notes(s, "Script line 4.");
  }
 
  // ── Layout 5 — Headline + visual callout (heading varied LEFT) ─────────────
  {
    const s = slide();
    heading(s, "Heading (long, pivotal slide)", { y: 1.45, fontSize: 28, align: "left" });
    s.addText("Hero Text", { x: 0.8, y: 3.05, w: 7.2, h: 1.2, margin: 0,
      fontFace: FONT, fontSize: 64, bold: true, color: C.navy });
    pill(s, "Era tag", 0.83, 4.45, 2.6, 0.55, C.pGold, C.navy);
    iconCircle(s, I.ribbon, 9.55, 2.4, 2.7, C.coral);
    notes(s, "Script line 5.");
  }
 
  // ── Layout 6 — Icon-label 2×2 grid (coral circles = warning beat) ──────────
  {
    const s = slide();
    heading(s, "Heading text");
    const items = [
      [I.shamed, "Label one"], [I.avoided, "Label two"],
      [I.denied, "Label three"], [I.delayed, "Label four"],
    ];
    const d = 1.0, colX = [1.4, 7.4], rowY = [2.6, 4.7];
    items.forEach(([ic, label], idx) => {
      const x = colX[idx % 2], y = rowY[Math.floor(idx / 2)];
      iconCircle(s, ic, x, y, d, C.coral);
      s.addText(label, { x: x + d + 0.35, y, w: 4.4, h: d, valign: "middle",
        margin: 0, fontFace: FONT, fontSize: 24, bold: true, color: C.navy });
    });
    notes(s, "Script line 6.");
  }
 
  // ── Layout 7 — Two-stat comparison cards ───────────────────────────────────
  // Left = coral (alarming/higher). Right = pale gold (lower/comparison).
  {
    const s = slide();
    heading(s, "Heading text");
    const cy = 2.05, ch = 3.9, cw = 5.6;
    const cxA = 0.75, cxB = 0.75 + cw + 0.6;
    box(s, cxA, cy, cw, ch, C.coral);
    s.addText("92.6%", { x: cxA, y: cy + 0.35, w: cw, h: 2.3,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 58, bold: true, color: C.white });
    s.addText("Label A", { x: cxA, y: cy + 2.85, w: cw, h: 0.75,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 24, bold: true, color: C.white });
    box(s, cxB, cy, cw, ch, C.pGold);
    s.addText("75.9%", { x: cxB, y: cy + 0.35, w: cw, h: 2.3,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 58, bold: true, color: C.navy });
    s.addText("Label B", { x: cxB, y: cy + 2.85, w: cw, h: 0.75,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 24, bold: true, color: C.navy });
    s.addText("Context note / source", { x: 0.75, y: 6.15, w: W - 1.5, h: 0.45,
      align: "center", margin: 0, fontFace: FONT, fontSize: 14, color: C.charcoal });
    notes(s, "Script line 7.");
  }
 
  // ── Layout 8 — Horizontal icon timeline with gold connecting line ───────────
  {
    const s = slide();
    heading(s, "Heading text");
    const stages = [
      { ic: I.cholera, label: "Stage one"   },
      { ic: I.plague,  label: "Stage two"   },
      { ic: I.care,    label: "Stage three" },
      { ic: I.ribbon,  label: "Stage four"  },
    ];
    const d = 1.4, cy = 2.7, centerY = cy + d / 2;
    const centers = [W / 5, (W * 2) / 5, (W * 3) / 5, (W * 4) / 5];
    rule(s, centers[0], centerY, centers[3] - centers[0], 0, C.gold);
    stages.forEach(({ ic, label }, i) => {
      iconCircle(s, ic, centers[i] - d / 2, cy, d, C.navy);
      s.addText(label, { x: centers[i] - 1.2, y: cy + d + 0.3, w: 2.4, h: 0.6,
        align: "center", valign: "middle", margin: 0,
        fontFace: FONT, fontSize: 15, bold: true, color: C.navy });
    });
    notes(s, "Script line 8.");
  }
 
  // ── Layout 9 — Two-tone title split ────────────────────────────────────────
  // Left navy panel / gold vertical rule / right white + pull quote
  {
    const s = slide();
    box(s, 0, 0, W / 2, H, C.navy);
    rule(s, W / 2, 0.4, 0, H - 0.8, C.gold);
    s.addText("Left word", { x: 0, y: 2.2, w: W / 2, h: 2.1,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 60, bold: true, color: C.white });
    s.addText("Right word", { x: W / 2 + 0.2, y: 2.2, w: W / 2 - 0.4, h: 2.1,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 60, bold: true, color: C.navy });
    s.addText("\u201cPull quote or sub-heading text.\u201d", {
      x: W / 2 + 0.3, y: 4.75, w: W / 2 - 0.6, h: 2.0,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 20, italic: true, color: C.charcoal,
      lineSpacingMultiple: 1.3 });
    notes(s, "Script line 9.");
  }
 
  // ── Layout 10 — Wide statement card + icon rows ─────────────────────────────
  {
    const s = slide();
    heading(s, "Heading text");
    box(s, 0.75, 1.65, 11.83, 1.15, C.navy);
    s.addText("Concise italic statement that anchors the slide.", {
      x: 1.1, y: 1.65, w: 11.1, h: 1.15, align: "center", valign: "middle",
      margin: 0, fontFace: FONT, fontSize: 20, italic: true, color: C.white });
    [[I.exclude, "Row label one", 3.4], [I.isolate, "Row label two", 5.0]].forEach(([ic, label, ry]) => {
      iconCircle(s, ic, 1.3, ry, 1.0, C.navy);
      s.addText(label, { x: 2.65, y: ry, w: 10.0, h: 1.0, valign: "middle",
        margin: 0, fontFace: FONT, fontSize: 24, bold: true, color: C.navy });
    });
    notes(s, "Script line 10.");
  }
 
  // ── Layout 11 — Four-column card grid ──────────────────────────────────────
  // White icon placed directly on navy card (no circle wrapper)
  {
    const s = slide();
    heading(s, "Heading text");
    const cols = [
      { ic: I.shamed,  label: "Column one"   },
      { ic: I.avoided, label: "Column two"   },
      { ic: I.denied,  label: "Column three" },
      { ic: I.delayed, label: "Column four"  },
    ];
    const cw = 2.8, gap = 0.39, colY = 1.85, colH = 4.5, ico_d = 1.0;
    cols.forEach(({ ic, label }, i) => {
      const cx = 0.5 + i * (cw + gap);
      box(s, cx, colY, cw, colH, C.navy);
      s.addImage({ data: ic, x: cx + (cw - ico_d) / 2, y: colY + 0.35, w: ico_d, h: ico_d });
      s.addText(label, { x: cx + 0.1, y: colY + 1.65, w: cw - 0.2, h: 1.3,
        align: "center", valign: "top", margin: 0.08,
        fontFace: FONT, fontSize: 17, bold: true, color: C.white,
        lineSpacingMultiple: 1.1 });
    });
    notes(s, "Script line 11.");
  }
 
  // ── Layout 12 — Monolithic warning card with gold cross divider ─────────────
  {
    const s = slide();
    heading(s, "Heading text");
    const cardY = 1.65, cardH = 4.75, colW = 11.83 / 2;
    const midY = cardY + cardH / 2;
    box(s, 0.75, cardY, 11.83, cardH, C.coral);
    rule(s, 0.75, midY, 11.83, 0, C.gold);
    rule(s, 0.75 + colW, cardY, 0, cardH, C.gold);
    [
      { text: "Term one",   x: 0.75,        y: cardY + 0.15 },
      { text: "Term two",   x: 0.75 + colW, y: cardY + 0.15 },
      { text: "Term three", x: 0.75,        y: midY  + 0.1  },
      { text: "Term four",  x: 0.75 + colW, y: midY  + 0.1  },
    ].forEach(({ text, x, y }) => {
      s.addText(text, { x, y, w: colW, h: 2.0, align: "center", valign: "middle",
        margin: 0, fontFace: FONT, fontSize: 28, bold: true, color: C.white,
        lineSpacingMultiple: 1.1 });
    });
    notes(s, "Script line 12.");
  }
 
  // ── Layout 13 — Three-panel triptych ───────────────────────────────────────
  // Positive (pale gold) | pivot word (navy) | negative (coral)
  {
    const s = slide();
    heading(s, "Heading text", { y: 0.3, fontSize: 28 });
    const panelY = 1.3, panelH = 5.75, panelW = 4.0;
    const gapX = (W - 0.7 - 3 * panelW) / 2;
    const xL = 0.35, xC = xL + panelW + gapX, xR = xC + panelW + gapX;
    box(s, xL, panelY, panelW, panelH, C.pGold);
    box(s, xC, panelY, panelW, panelH, C.navy);
    box(s, xR, panelY, panelW, panelH, C.coral);
    s.addText("OR", { x: xC, y: panelY, w: panelW, h: panelH,
      align: "center", valign: "middle", margin: 0,
      fontFace: FONT, fontSize: 64, bold: true, color: C.white });
    const wordH = 0.85, spacing = (panelH - 3 * wordH) / 4;
    const wy = (i) => panelY + spacing * (i + 1) + wordH * i;
    [["Positive one", "Positive two", "Positive three"],
     ["Negative one",  "Negative two",  "Negative three"]].forEach((words, side) => {
      const xP = side === 0 ? xL : xR;
      const col = side === 0 ? C.navy : C.white;
      words.forEach((word, i) => {
        s.addText(word, { x: xP, y: wy(i), w: panelW, h: wordH,
          align: "center", valign: "middle", margin: 0,
          fontFace: FONT, fontSize: 28, bold: true, color: col });
      });
    });
    notes(s, "Script line 13.");
  }

  // ── Layout 14 — Asymmetric editorial title ─────────────────────────────────
// Coral left accent bar + oversized hero word + navy block with gold text +
// plain word beside it + italic subtitle + large iconCircle right.
// Best for: title slides needing a bold, editorial feel distinct from L1/L9.
{
  const s = slide();

  // Coral left accent bar (full height)
  box(s, 0, 0, 0.22, H, C.coral);

  // Gold horizontal rule below the word stack (decorative separator)
  box(s, 0.55, 4.6, 7.8, 0.06, C.gold);

  // Hero word — large, left-aligned, navy
  s.addText("HERO WORD", { x:0.55, y:1.0, w:8.5, h:1.7, align:"left", valign:"middle",
    margin:0, fontFace:FONT, fontSize:100, bold:true, color:C.navy });

  // Navy filled block + gold text (first sub-word — emphasis)
  box(s, 0.55, 2.8, 4.5, 1.4, C.navy);
  s.addText("SUB WORD", { x:0.55, y:2.8, w:4.5, h:1.4, align:"center", valign:"middle",
    margin:0, fontFace:FONT, fontSize:72, bold:true, color:C.gold });

  // Plain charcoal text beside the navy block (second sub-word — softer)
  s.addText("QUALIFIER", { x:5.35, y:2.8, w:4.0, h:1.4, align:"left", valign:"middle",
    margin:0, fontFace:FONT, fontSize:48, bold:false, color:C.charcoal });

  // Italic subtitle below the gold rule
  s.addText("A descriptive subtitle", { x:0.55, y:4.75, w:7.8, h:0.65,
    align:"left", valign:"middle", margin:0, fontFace:FONT, fontSize:18,
    italic:true, color:C.charcoal });

  // Large iconCircle anchored to the right — navy fill, white icon
  iconCircle(s, I.someIcon, 9.8, 2.0, 2.5, C.navy);

  notes(s, "Speaker notes here.");
}
 
  await p.writeFile({ fileName: "RCPI_Template.pptx" });
  console.log("written");
})();
 
 
