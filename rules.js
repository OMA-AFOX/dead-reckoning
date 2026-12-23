// The puzzle and the scoring. The scoreboard keeps a copy of this file to check scores, so change both together.
// The chart is 600 by 480. x and y are measured from its middle, before it's turned; tx and ty are where the pin ends up.
const randomSource = (seed) => () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };

export function challenge(seed) {
  const rand = randomSource(seed), maps = [];
  for (let i = 0; i < 5; i++) {
    const angle = (rand() - 0.5) * (1.4 + i), zoom = 1.15 + rand() * 0.48; let x = 0, y = 0;
    do { x = rand() * 490 - 245; y = rand() * 320 - 160; } while (Math.hypot(x, y) * zoom > 204 || Math.hypot(x, y) < 65);
    maps.push({ x, y, angle, zoom, tx: 300 + zoom * (Math.cos(angle) * x - Math.sin(angle) * y), ty: 240 + zoom * (Math.sin(angle) * x + Math.cos(angle) * y) });
  }
  return maps;
}
export const accuracy = (m, x, y) => Math.max(0, 1000 - Math.round(Math.hypot(x - m.tx, y - m.ty) * 6));

// How the chart's units turn into places on Earth
export const ACROSS = 95, UP = 131;
export const place = (x, y) => ({ lat: Math.max(-90, Math.min(90, (-y / UP) * (180 / Math.PI))), lng: ((((x / ACROSS) * (180 / Math.PI) + 180) % 360) + 360) % 360 - 180 });
export function tapped(m, x, y) { const a = (x - 300) / m.zoom, b = (y - 240) / m.zoom, c = Math.cos(-m.angle), s = Math.sin(-m.angle); return place(c * a - s * b, s * a + c * b); }
export function km(p, q) { const r = Math.PI / 180, h = Math.sin(((q.lat - p.lat) * r) / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(((q.lng - p.lng) * r) / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
