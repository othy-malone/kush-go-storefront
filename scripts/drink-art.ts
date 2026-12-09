// Draws a product picture for a drink: a bottle, can or pack in the drink's colours with its name on a plain
// label. No brand logos or artwork, just shape, colour and the name, so every drink has a picture until the
// shop uploads a real photo. Shared by draw-drink-photos.ts (local app) and the PHP build's image pack.

export type Shape = "square" | "round" | "tall" | "wine" | "champagne" | "flask" | "beer" | "can" | "pet" | "ice" | "cups" | "lemons" | "packet" | "tube";

export type Look = {
  shape: Shape;
  /** Bottle body colour (glass with the drink inside). */
  glass: string;
  cap: string;
  label: string;
  ink: string;
  /** Thin stripe across the label; empty = none. */
  band?: string;
  /** Soft backdrop colour behind the bottle. */
  tint?: string;
};

const byCategory: Record<string, Look> = {
  whisky: { shape: "square", glass: "#b5651d", cap: "#2a1a10", label: "#f3e6c8", ink: "#3a2412", band: "#8c1c13", tint: "#f6d9b8" },
  vodka: { shape: "tall", glass: "#e3edf4", cap: "#b3202a", label: "#ffffff", ink: "#b3202a", band: "#b3202a", tint: "#d6e6f2" },
  gin: { shape: "round", glass: "#d3e6d8", cap: "#1f4d3a", label: "#f4efe0", ink: "#1f4d3a", band: "#1f4d3a", tint: "#d5e7d6" },
  beer: { shape: "beer", glass: "#6b3a12", cap: "#c9a227", label: "#f2c230", ink: "#1b1b1b", band: "#c0392b", tint: "#f4dfa8" },
  wine: { shape: "wine", glass: "#3d1020", cap: "#6a1b2c", label: "#f5efe6", ink: "#5a1424", band: "#a3263f", tint: "#ecd2d8" },
  tequila: { shape: "round", glass: "#ecdcab", cap: "#2b2b2b", label: "#ffffff", ink: "#1d3c5a", band: "#d4a017", tint: "#efe8bf" },
  rum: { shape: "round", glass: "#8a4b1c", cap: "#1c1c1c", label: "#f1e3c6", ink: "#5a2e10", band: "#b5651d", tint: "#ecd3bb" },
  brandy: { shape: "flask", glass: "#a8551c", cap: "#3a1c0c", label: "#f2e2bf", ink: "#6a2f0c", band: "#8c1c13", tint: "#f1d6bf" },
  cognac: { shape: "flask", glass: "#7a3410", cap: "#c9a227", label: "#1b1b1b", ink: "#e3c26a", band: "#c9a227", tint: "#ead2bd" },
  congac: { shape: "flask", glass: "#7a3410", cap: "#c9a227", label: "#1b1b1b", ink: "#e3c26a", band: "#c9a227", tint: "#ead2bd" },
  "soft-drinks": { shape: "pet", glass: "#3b1d12", cap: "#c8102e", label: "#c8102e", ink: "#ffffff", tint: "#f4d3cf" },
  extras: { shape: "packet", glass: "#cfe3e6", cap: "#7fb3b8", label: "#ffffff", ink: "#24313b", tint: "#d5e8ea" },
};

/** Per-drink colours and shapes, keyed by product slug. Anything not listed uses its category's look. */
const byDrink: Record<string, Partial<Look>> = {
  "johnnie-walker-black-label": { glass: "#7a3c12", label: "#111111", ink: "#d9b45a", band: "#d9b45a" },
  "johnnie-walker-red-label": { glass: "#b5651d", label: "#b3202a", ink: "#ffffff", band: "#111111" },
  "johnnie-walker-double-black": { glass: "#3a2416", label: "#111111", ink: "#cfcfcf", band: "#555555" },
  "johnnie-walker-gold-label-reserve": { glass: "#d9a441", label: "#f1e3b4", ink: "#6b4e10", band: "#b8892b", cap: "#b8892b" },
  "johnnie-walker-blue-label": { glass: "#1d3557", label: "#1d3c8f", ink: "#ffffff", band: "#d9b45a", cap: "#111111" },
  "chivas-regal-12-year": { shape: "round", glass: "#c27a2c", label: "#f3ead6", ink: "#7a5a1c", band: "#b8892b", cap: "#b8892b" },
  "jack-daniel-s-old-no-7": { glass: "#8c4a14", label: "#111111", ink: "#ffffff", band: "#ffffff", cap: "#111111" },
  "jim-beam-bourbon": { shape: "round", glass: "#a85a1a", label: "#ffffff", ink: "#111111", band: "#c8102e", cap: "#111111" },
  "glenfiddich-12-year": { glass: "#5f7a3a", label: "#f4efe0", ink: "#1f3d22", band: "#c9a227", cap: "#1f3d22" },
  "monkey-shoulder": { shape: "round", glass: "#b06a24", label: "#3b2416", ink: "#f3d27a", band: "#f3d27a", cap: "#3b2416" },
  "ballantine-s-finest": { glass: "#b5651d", label: "#f3e6c8", ink: "#8c1c13", band: "#8c1c13", cap: "#8c1c13" },
  "famous-grouse": { shape: "round", glass: "#b5651d", label: "#f4ead2", ink: "#3a2412", band: "#8c1c13", cap: "#3a2412" },
  "j-b-rare": { shape: "round", glass: "#2f5a2a", label: "#f2d64b", ink: "#b3202a", band: "#b3202a", cap: "#b3202a" },
  "grant-s-triple-wood": { glass: "#a85a1a", label: "#f1e3c6", ink: "#5a2e10", band: "#c9a227", cap: "#c9a227" },
  "vat-69": { shape: "round", glass: "#3d5a2a", label: "#f3e6c8", ink: "#3a2412", band: "#8c1c13", cap: "#8c1c13" },
  "black-white": { glass: "#b5651d", label: "#111111", ink: "#ffffff", band: "#ffffff", cap: "#111111" },
  "bond-7": { glass: "#b5651d", label: "#8c1c13", ink: "#f3d27a", band: "#f3d27a", cap: "#8c1c13" },
  "hunter-s-choice": { glass: "#b5651d", label: "#1f4d3a", ink: "#f3d27a", band: "#f3d27a", cap: "#1f4d3a" },
  "jameson-irish-whiskey": { shape: "round", glass: "#2f5a2a", label: "#f3ead6", ink: "#1f3d22", band: "#c9a227", cap: "#1f3d22" },

  "smirnoff-red": { label: "#ffffff", ink: "#c8102e", band: "#c8102e", cap: "#c8102e" },
  "absolut-vodka": { shape: "round", label: "#e3edf4", ink: "#1d3c8f", band: "#1d3c8f", cap: "#cfd6dc" },
  "skyy-vodka": { glass: "#3d7fd6", label: "#3d7fd6", ink: "#ffffff", band: "#ffffff", cap: "#1d3c8f" },
  "ketel-one": { label: "#f4efe0", ink: "#1b1b1b", band: "#1b1b1b", cap: "#1b1b1b" },
  ciroc: { label: "#ffffff", ink: "#6b7a8a", band: "#9aa7b4", cap: "#9aa7b4" },
  "grey-goose": { label: "#ffffff", ink: "#1d3c8f", band: "#7aa6d6", cap: "#1d3c8f" },
  belvedere: { glass: "#eef1f3", label: "#eef1f3", ink: "#1b1b1b", band: "#1b1b1b", cap: "#cfd6dc" },
  "chrome-vodka": { label: "#cfd6dc", ink: "#1b1b1b", band: "#1b1b1b", cap: "#1b1b1b" },
  "kibao-vodka": { label: "#1d3c8f", ink: "#ffffff", band: "#f2c230", cap: "#1d3c8f" },

  "gordon-s-london-dry-gin": { shape: "square", glass: "#d3e6d8", label: "#f2e6a8", ink: "#c8102e", band: "#c8102e", cap: "#c8102e" },
  "gordon-s-pink-gin": { shape: "square", glass: "#f2b8c6", label: "#ffffff", ink: "#c2185b", band: "#c2185b", cap: "#c2185b" },
  "gilbey-s-gin": { glass: "#d3e6d8", label: "#ffffff", ink: "#1b5e20", band: "#c8102e", cap: "#c8102e" },
  "tanqueray-london-dry": { glass: "#2e6b3a", label: "#e8e1c8", ink: "#b3202a", band: "#b3202a", cap: "#b3202a" },
  "bombay-sapphire": { shape: "square", glass: "#4a7fd0", label: "#cfe0f6", ink: "#1d3c8f", band: "#1d3c8f", cap: "#1d3c8f" },
  "beefeater-london-dry": { label: "#ffffff", ink: "#c8102e", band: "#c8102e", cap: "#c8102e" },
  "hendrick-s-gin": { shape: "flask", glass: "#2a2a2a", label: "#f4efe0", ink: "#1b1b1b", band: "#1b1b1b", cap: "#1b1b1b" },
  "best-gin": { label: "#ffffff", ink: "#1f4d3a", band: "#c9a227", cap: "#1f4d3a" },

  "tusker-lager": { label: "#f2c230", ink: "#1b1b1b", band: "#1b1b1b", cap: "#c9a227" },
  "white-bull-lager": { label: "#ffffff", ink: "#c8102e", band: "#c8102e", cap: "#c8102e" },
  "nile-special": { label: "#1d3c8f", ink: "#ffffff", band: "#f2c230", cap: "#1d3c8f" },
  "tusker-malt": { label: "#1b1b1b", ink: "#f2c230", band: "#f2c230", cap: "#1b1b1b" },
  "pilsner-lager": { label: "#1f6b3a", ink: "#ffffff", band: "#c9a227", cap: "#1f6b3a" },
  "balozi-lager": { label: "#f4efe0", ink: "#1d3c8f", band: "#1d3c8f", cap: "#1d3c8f" },
  "guinness-foreign-extra-stout": { glass: "#1a120c", label: "#f2e6c8", ink: "#1b1b1b", band: "#c9a227", cap: "#1b1b1b" },
  heineken: { glass: "#1f6b2a", label: "#ffffff", ink: "#1f6b2a", band: "#c8102e", cap: "#1f6b2a" },
  "castle-lager": { label: "#ffffff", ink: "#c8102e", band: "#c8102e", cap: "#c8102e" },
  budweiser: { label: "#c8102e", ink: "#ffffff", band: "#ffffff", cap: "#c8102e" },
  "corona-extra": { glass: "#f2d98a", label: "#ffffff", ink: "#1d3c8f", band: "#f2c230", cap: "#f2c230" },
  desperados: { glass: "#f2d98a", label: "#1b1b1b", ink: "#ffffff", band: "#c8102e", cap: "#1b1b1b" },
  "savanna-dry-cider": { glass: "#7a8f2a", label: "#ffffff", ink: "#1b1b1b", band: "#7a8f2a", cap: "#c9a227" },
  "smirnoff-ice": { glass: "#e3edf4", label: "#c8102e", ink: "#ffffff", band: "#ffffff", cap: "#cfd6dc" },

  "4th-street-sweet-red": { glass: "#5a1424", label: "#ffffff", ink: "#5a1424", band: "#c8102e" },
  "4th-street-sweet-white": { glass: "#e9dc9a", label: "#ffffff", ink: "#5a6a2a", band: "#c9a227", cap: "#c9a227" },
  "4th-street-sweet-rose": { glass: "#f0a3b0", label: "#ffffff", ink: "#c2185b", band: "#c2185b", cap: "#c2185b" },
  "moet-chandon-brut-imperial": { shape: "champagne", glass: "#22361f", label: "#ffffff", ink: "#1b1b1b", band: "#c9a227", cap: "#c9a227" },
  "martini-asti": { shape: "champagne", glass: "#3d5a2a", label: "#ffffff", ink: "#1d3c8f", band: "#c8102e", cap: "#c9a227" },

  "patron-silver": { shape: "flask", glass: "#eef1f3", label: "#eef1f3", ink: "#1b1b1b", band: "#4a7a3a", cap: "#4a7a3a" },
  "don-julio-blanco": { glass: "#eef1f3", label: "#eef1f3", ink: "#1b1b1b", band: "#1b1b1b", cap: "#3a2412" },
  "jose-cuervo-especial-gold": { glass: "#d9a441" },
  "olmeca-gold": { glass: "#d9a441", ink: "#1b1b1b", band: "#c8102e" },
  "camino-real-gold": { glass: "#d9a441", label: "#1b1b1b", ink: "#f3d27a", band: "#f3d27a" },

  "captain-morgan-spiced-gold": { label: "#f3e6c8", ink: "#8c1c13", band: "#1d3c8f", cap: "#1b1b1b" },
  "bacardi-carta-blanca": { shape: "square", glass: "#eef1f3", label: "#ffffff", ink: "#c8102e", band: "#c8102e", cap: "#1b1b1b" },
  "havana-club-3-year": { glass: "#e8d9a8", label: "#ffffff", ink: "#8c1c13", band: "#8c1c13", cap: "#8c1c13" },
  "old-monk": { glass: "#3a1c0c", label: "#f3e6c8", ink: "#3a1c0c", band: "#c9a227", cap: "#1b1b1b" },
  "malibu-coconut": { shape: "square", glass: "#f4f4f4", label: "#ffffff", ink: "#1b1b1b", band: "#1f8a4c", cap: "#1b1b1b" },
  "kenya-cane": { glass: "#e3edf4", label: "#ffffff", ink: "#1f6b2a", band: "#c8102e", cap: "#1f6b2a" },

  "klipdrift-export": { shape: "square", label: "#f3e6c8", ink: "#1b1b1b", band: "#8c1c13", cap: "#1b1b1b" },
  "kwv-10-year": { label: "#1b1b1b", ink: "#e3c26a", band: "#e3c26a", cap: "#1b1b1b" },

  "hennessy-vs": { label: "#1b1b1b", ink: "#e3c26a" },
  "hennessy-vsop": { glass: "#8a3a12", label: "#8c1c13", ink: "#f3d27a", band: "#f3d27a", cap: "#8c1c13" },
  "hennessy-xo": { glass: "#5a240a", label: "#1b1b1b", ink: "#e3c26a", band: "#e3c26a", cap: "#c9a227" },
  "remy-martin-vsop": { glass: "#6a2a0c", label: "#1b1b1b", ink: "#e3c26a", band: "#c8102e", cap: "#1b1b1b" },
  "remy-martin-xo": { glass: "#5a1a0c", label: "#2a0f0c", ink: "#e3c26a", band: "#e3c26a", cap: "#c9a227" },
  "martell-vs": { glass: "#8a4a14", label: "#f3e6c8", ink: "#1b1b1b", band: "#c9a227", cap: "#1b1b1b" },
  "martell-vsop": { glass: "#7a3a10", label: "#1d3c8f", ink: "#f3d27a", band: "#f3d27a", cap: "#1d3c8f" },
  "courvoisier-vs": { glass: "#8a4a14", label: "#1b1b1b", ink: "#e3c26a", band: "#e3c26a", cap: "#1d3c8f" },
  "courvoisier-vsop": { glass: "#7a3a10", label: "#1d3c8f", ink: "#e3c26a", band: "#e3c26a", cap: "#1d3c8f" },

  "coca-cola": { glass: "#3b1d12", label: "#c8102e", ink: "#ffffff", cap: "#c8102e" },
  "coca-cola-zero": { glass: "#3b1d12", label: "#111111", ink: "#c8102e", band: "#c8102e", cap: "#111111" },
  "fanta-orange": { glass: "#f57c00", label: "#1d3c8f", ink: "#ffffff", band: "#7cb342", cap: "#1d3c8f", tint: "#f8dcc0" },
  sprite: { glass: "#b9e0c3", label: "#1f8a4c", ink: "#ffffff", band: "#f2c230", cap: "#1f8a4c", tint: "#d6ecd9" },
  "krest-bitter-lemon": { shape: "can", glass: "#f2d64b", label: "#f2d64b", ink: "#1f4d3a", band: "#1f4d3a", tint: "#efe8bf" },
  "schweppes-tonic-water": { shape: "can", glass: "#f2c230", label: "#f2c230", ink: "#1b1b1b", band: "#1b1b1b", tint: "#f4e3b0" },
  "schweppes-soda-water": { shape: "can", glass: "#cfe0f6", label: "#cfe0f6", ink: "#1d3c8f", band: "#1d3c8f", tint: "#d6e6f2" },
  "schweppes-ginger-ale": { shape: "can", glass: "#2e6b3a", label: "#2e6b3a", ink: "#f3d27a", band: "#f3d27a", tint: "#d5e7d6" },
  "stoney-tangawizi": { glass: "#c9a227", label: "#1b1b1b", ink: "#f2c230", band: "#c8102e", cap: "#1b1b1b", tint: "#f4e3b0" },
  "red-bull": { shape: "can", glass: "#1d3c8f", label: "#cfd6dc", ink: "#1d3c8f", band: "#c8102e", tint: "#d6e0f2" },
  "monster-energy": { shape: "can", glass: "#111111", label: "#111111", ink: "#7cd23a", band: "#7cd23a", tint: "#d8ecc8" },
  "predator-energy": { glass: "#c8102e", label: "#111111", ink: "#f2c230", band: "#f2c230", cap: "#111111", tint: "#f4d3cf" },
  "minute-maid-mango": { glass: "#f2a51a", label: "#1f8a4c", ink: "#ffffff", band: "#f2c230", cap: "#1f8a4c", tint: "#f8e0b8" },
  "drinking-water": { glass: "#dbeaf5", label: "#3d7fd6", ink: "#ffffff", band: "#ffffff", cap: "#3d7fd6", tint: "#d6e6f2" },

  "ice-cubes": { shape: "ice", glass: "#dff1f7", label: "#3d7fd6", ink: "#ffffff", tint: "#d6e8f2" },
  "disposable-cups": { shape: "cups", glass: "#c8102e", label: "#ffffff", ink: "#24313b", tint: "#f2d6d6" },
  "fresh-lemons": { shape: "lemons", glass: "#f2d64b", label: "#7cb342", ink: "#24313b", tint: "#efecc4" },
  "roasted-peanuts": { shape: "packet", glass: "#c98a3a", label: "#8c1c13", ink: "#ffffff", band: "#f2c230", tint: "#f1dcc0" },
  "pringles-original": { shape: "tube", glass: "#c8102e", label: "#c8102e", ink: "#ffffff", band: "#ffffff", cap: "#c8102e", tint: "#f4d3cf" },
};

export function lookFor(slug: string, categorySlug: string): Look {
  return { ...(byCategory[categorySlug] ?? byCategory.whisky), ...byDrink[slug] };
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Mixes a hex colour toward white (amount > 0) or black (amount < 0). */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, "0")).join("")}`;
}

/** Splits a name into lines of at most `max` characters (a longer single word stays whole). */
function lines(name: string, max: number): string[] {
  const out: string[] = [];
  for (const word of name.toUpperCase().split(/\s+/)) {
    const last = out.length - 1;
    if (last >= 0 && (out[last] + " " + word).length <= max) out[last] += " " + word;
    else out.push(word);
  }
  return out;
}

type Box = { x: number; y: number; w: number; h: number };

/** Label text centred in a box: the name big, then a small line (size or strength). */
function labelText(box: Box, look: Look, name: string, small: string): string {
  const cap = box.w < 150 ? 26 : 32;
  const fit = (rows: string[]) =>
    Math.min(cap, (box.w - 16) / (Math.max(...rows.map((r) => r.length)) * 0.64), (box.h - (small ? 26 : 8)) / (rows.length * 1.12));
  // Start from the fewest lines and only wrap more when it makes the text clearly bigger (so "BOND 7"
  // stays on one line), never more than four lines.
  let rows = lines(name, 18);
  for (let max = 17; max >= 5; max--) {
    const candidate = lines(name, max);
    if (candidate.length <= 4 && fit(candidate) > fit(rows) * 1.15) rows = candidate;
  }
  const size = fit(rows);
  const lineH = size * 1.12;
  const smallSize = Math.max(11, Math.min(15, size * 0.55));
  const total = rows.length * lineH + (small ? smallSize + 8 : 0);
  let y = box.y + (box.h - total) / 2 + size * 0.9;
  const cx = box.x + box.w / 2;
  let out = "";
  for (const r of rows) {
    out += `<text x="${cx}" y="${y.toFixed(1)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${size.toFixed(1)}" fill="${look.ink}">${esc(r)}</text>`;
    y += lineH;
  }
  if (small) {
    out += `<text x="${cx}" y="${(y - lineH + size * 0.25 + smallSize + 8).toFixed(1)}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${smallSize.toFixed(1)}" letter-spacing="1" fill="${look.ink}" opacity="0.8">${esc(small.toUpperCase())}</text>`;
  }
  return out;
}

function label(box: Box, look: Look, name: string, small: string, rx = 6): string {
  const band = look.band
    ? `<rect x="${box.x}" y="${box.y + 8}" width="${box.w}" height="5" fill="${look.band}"/><rect x="${box.x}" y="${box.y + box.h - 13}" width="${box.w}" height="5" fill="${look.band}"/>`
    : "";
  return `<rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="${rx}" fill="${look.label}"/>${band}${labelText({ ...box, y: box.y + 10, h: box.h - 20 }, look, name, small)}`;
}

/** Bottle outline paths. Every bottle stands on y = 585 and is centred on x = 320. */
const bottles: Record<string, { body: string; cap: string; label: Box }> = {
  square: {
    body: "M222 570 V292 Q222 252 262 244 L292 236 V158 H348 V236 L378 244 Q418 252 418 292 V570 Q418 585 403 585 H237 Q222 585 222 570 Z",
    cap: '<rect x="286" y="104" width="68" height="60" rx="6"/>',
    label: { x: 236, y: 360, w: 168, h: 160 },
  },
  round: {
    body: "M236 572 V322 Q236 262 300 238 V160 H340 V238 Q404 262 404 322 V572 Q404 585 391 585 H249 Q236 585 236 572 Z",
    cap: '<rect x="294" y="108" width="52" height="58" rx="6"/>',
    label: { x: 244, y: 372, w: 152, h: 150 },
  },
  tall: {
    body: "M246 572 V300 Q246 250 302 232 V150 H338 V232 Q394 250 394 300 V572 Q394 585 381 585 H259 Q246 585 246 572 Z",
    cap: '<rect x="296" y="100" width="48" height="56" rx="6"/>',
    label: { x: 252, y: 352, w: 136, h: 160 },
  },
  wine: {
    body: "M252 574 V352 Q252 292 302 262 V150 H338 V262 Q388 292 388 352 V574 Q388 585 377 585 H263 Q252 585 252 574 Z",
    cap: '<rect x="299" y="100" width="42" height="80" rx="5"/>',
    label: { x: 258, y: 396, w: 128, h: 132 },
  },
  champagne: {
    body: "M246 574 V360 Q246 290 300 260 V158 H340 V260 Q394 290 394 360 V574 Q394 585 383 585 H257 Q246 585 246 574 Z",
    cap: '<path d="M292 96 H348 L352 230 H288 Z"/>',
    label: { x: 254, y: 402, w: 132, h: 120 },
  },
  flask: {
    body: "M204 556 Q200 344 292 304 V178 H348 V304 Q440 344 436 556 Q436 585 404 585 H236 Q204 585 204 556 Z",
    cap: '<rect x="282" y="122" width="76" height="66" rx="10"/>',
    label: { x: 240, y: 404, w: 160, h: 128 },
  },
  beer: {
    body: "M262 574 V356 Q262 300 302 268 V132 H338 V268 Q378 300 378 356 V574 Q378 585 367 585 H273 Q262 585 262 574 Z",
    cap: '<rect x="296" y="116" width="48" height="22" rx="4"/>',
    label: { x: 266, y: 400, w: 108, h: 120 },
  },
  pet: {
    body: "M252 574 V318 Q252 262 300 236 V196 H340 V236 Q388 262 388 318 V390 Q376 410 388 430 V574 Q388 585 377 585 H263 Q252 585 252 574 Z",
    cap: '<rect x="294" y="160" width="52" height="40" rx="6"/>',
    label: { x: 252, y: 434, w: 136, h: 100 },
  },
};

const defs = (look: Look, backdrop: boolean) => `
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="70%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${look.tint ?? "#e9edf1"}"/>
    </radialGradient>
    <linearGradient id="glass" x1="0" x2="1">
      <stop offset="0" stop-color="${shade(look.glass, -0.35)}"/>
      <stop offset="0.28" stop-color="${look.glass}"/>
      <stop offset="0.55" stop-color="${shade(look.glass, 0.12)}"/>
      <stop offset="0.8" stop-color="${look.glass}"/>
      <stop offset="1" stop-color="${shade(look.glass, -0.4)}"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" x2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${backdrop ? `<rect width="640" height="640" fill="url(#bg)"/>
  <ellipse cx="320" cy="604" rx="168" ry="17" fill="#1b2a36" opacity="0.16"/>` : ""}`;

function bottle(look: Look, name: string, small: string): string {
  const b = bottles[look.shape];
  const bounds = b.label;
  return `
  <path d="${b.body}" fill="url(#glass)"/>
  <path d="${b.body}" fill="none" stroke="${shade(look.glass, -0.45)}" stroke-opacity="0.5" stroke-width="2"/>
  <g fill="${look.cap}">${b.cap}</g>
  ${label(bounds, look, name, small)}
  <rect x="${bounds.x + 16}" y="${bounds.y - 90 > 250 ? bounds.y - 90 : 260}" width="16" height="${585 - (bounds.y - 90 > 250 ? bounds.y - 90 : 260) - 20}" rx="8" fill="url(#shine)" opacity="0.6"/>`;
}

function can(look: Look, name: string, small: string): string {
  return `
  <rect x="244" y="214" width="152" height="371" rx="18" fill="url(#glass)"/>
  <rect x="244" y="214" width="152" height="371" rx="18" fill="none" stroke="${shade(look.glass, -0.45)}" stroke-opacity="0.4" stroke-width="2"/>
  <ellipse cx="320" cy="216" rx="70" ry="14" fill="#d9dee3" stroke="#aab3bb" stroke-width="2"/>
  <ellipse cx="320" cy="216" rx="22" ry="5" fill="#aab3bb"/>
  ${label({ x: 254, y: 300, w: 132, h: 200 }, look, name, small, 10)}
  <rect x="262" y="236" width="14" height="330" rx="7" fill="url(#shine)" opacity="0.55"/>`;
}

function tube(look: Look, name: string, small: string): string {
  return `
  <rect x="250" y="150" width="140" height="435" rx="14" fill="url(#glass)"/>
  <rect x="244" y="138" width="152" height="26" rx="8" fill="${look.cap}" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
  <path d="M276 272 Q320 236 364 272 Q320 300 276 272 Z" fill="#f2c45a" stroke="#d9a440" stroke-width="2"/>
  ${labelText({ x: 256, y: 340, w: 128, h: 200 }, look, name, small)}
  <rect x="266" y="170" width="14" height="390" rx="7" fill="url(#shine)" opacity="0.5"/>`;
}

function packet(look: Look, name: string, small: string): string {
  return `
  <path d="M220 250 L236 222 H404 L420 250 V560 Q420 585 395 585 H245 Q220 585 220 560 Z" fill="url(#glass)"/>
  <path d="M236 222 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" fill="none" stroke="${shade(look.glass, -0.3)}" stroke-width="3"/>
  ${label({ x: 240, y: 300, w: 160, h: 200 }, look, name, small, 14)}
  <circle cx="290" cy="530" r="12" fill="#e2b46a"/><circle cx="318" cy="540" r="12" fill="#d9a85a"/><circle cx="346" cy="528" r="12" fill="#e2b46a"/>`;
}

function ice(look: Look, name: string, small: string): string {
  const cubes = [
    [258, 420], [318, 400], [378, 424], [282, 480], [350, 476], [312, 530],
  ]
    .map(([x, y]) => `<rect x="${x - 26}" y="${y - 26}" width="52" height="52" rx="10" fill="#ffffff" fill-opacity="0.85" stroke="#9cc6de" stroke-width="2" transform="rotate(${(x + y) % 20 - 10} ${x} ${y})"/>`)
    .join("");
  return `
  <path d="M214 232 Q320 210 426 232 L436 556 Q436 585 404 585 H236 Q204 585 204 556 Z" fill="${look.glass}" fill-opacity="0.85" stroke="#9cc6de" stroke-width="3"/>
  <rect x="300" y="200" width="40" height="34" rx="8" fill="${look.label}"/>
  ${cubes}
  ${label({ x: 236, y: 262, w: 168, h: 104 }, look, name, small, 10)}`;
}

function cups(look: Look, name: string, small: string): string {
  const cup = (y: number) => `<path d="M250 ${y} H390 L372 ${y + 150} H268 Z" fill="${look.glass}" stroke="${shade(look.glass, -0.3)}" stroke-width="2"/><rect x="246" y="${y - 8}" width="148" height="12" rx="6" fill="${shade(look.glass, 0.25)}"/>`;
  return `
  ${cup(300)}${cup(345)}${cup(390)}${cup(435)}
  ${label({ x: 224, y: 170, w: 192, h: 96 }, look, name, small, 12)}`;
}

function lemons(look: Look, name: string, small: string): string {
  const lemon = (x: number, y: number, r: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r * 1.25}" ry="${r}" fill="${look.glass}" stroke="${shade(look.glass, -0.25)}" stroke-width="3"/><ellipse cx="${x - r * 0.4}" cy="${y - r * 0.4}" rx="${r * 0.35}" ry="${r * 0.2}" fill="#ffffff" opacity="0.5"/>`;
  return `
  ${lemon(250, 520, 54)}${lemon(390, 520, 54)}${lemon(320, 448, 58)}
  <path d="M320 392 q20 -40 60 -36 q-24 30 -60 36" fill="${look.label}"/>
  ${label({ x: 224, y: 170, w: 192, h: 96 }, look, name, small, 12)}`;
}

/**
 * Full 640 x 640 SVG picture for one drink. `small` is the line under the name, e.g. "750 ml · 40% ABV".
 * With `backdrop: false` the background is transparent, so the drink sits directly on the product card.
 */
export function drinkSvg(look: Look, name: string, small: string, { backdrop = true } = {}): string {
  const art =
    look.shape === "can" ? can(look, name, small)
    : look.shape === "tube" ? tube(look, name, small)
    : look.shape === "packet" ? packet(look, name, small)
    : look.shape === "ice" ? ice(look, name, small)
    : look.shape === "cups" ? cups(look, name, small)
    : look.shape === "lemons" ? lemons(look, name, small)
    : bottle(look, name, small);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 640 640">${defs(look, backdrop)}<g transform="translate(320 604) scale(1.12) translate(-320 -596)">${art}</g></svg>`;
}
