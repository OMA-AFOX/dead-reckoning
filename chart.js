// Draws the sea chart. Each view is drawn once and kept, because the coastline has thousands of points.
import { COAST } from './coast.js';
import { CITIES } from './places.js';
import { ACROSS, UP } from './rules.js';

export const W = 600, H = 480; const R = Math.PI / 180, WORLD = 360 * R * ACROSS, TOP = 90 * R * UP;
const spot = (lat, lng) => [lng * R * ACROSS, -lat * R * UP];
const land = new Path2D(); for (const ring of COAST) { ring.forEach(([lng, lat], i) => land[i ? 'lineTo' : 'moveTo'](...spot(lat, lng))); land.closePath(); }
const SEAS = [['North Atlantic', 33, -42], ['South Atlantic', -27, -14], ['Indian Ocean', -22, 78], ['North Pacific', 30, -160], ['South Pacific', -30, -125], ['Southern Ocean', -61, 20], ['Arctic Ocean', 79, -5], ['Coral Sea', -17, 157]];
const PORTS = ['London', 'New York', 'Tokyo', 'Sydney', 'Cape Town', 'São Paulo', 'Dubai', 'Singapore', 'Los Angeles', 'Nairobi', 'Lima', 'Reykjavik', 'Lagos', 'Moscow', 'Delhi', 'Honolulu', 'Auckland', 'Anchorage'];
export const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';

function rose(g, x, y, r, angle) {
  g.save(); g.translate(x, y); g.rotate(angle); g.globalAlpha = 0.95;
  g.fillStyle = '#0f3350'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#e8cf97'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, r - 3, 0, 7); g.stroke();
  for (let i = 0; i < 72; i++) { g.save(); g.rotate((i * Math.PI) / 36); g.beginPath(); g.moveTo(0, -r + 3); g.lineTo(0, -r + (i % 6 ? 5 : 8)); g.stroke(); g.restore(); }
  for (let i = 0; i < 8; i++) { const long = i % 2 ? r * 0.42 : r * 0.68; g.save(); g.rotate((i * Math.PI) / 4); for (const side of [1, -1]) { g.fillStyle = i === 0 ? (side > 0 ? '#e2553c' : '#f58a70') : side > 0 ? '#e8cf97' : '#a98f5b'; g.beginPath(); g.moveTo(0, -long); g.lineTo(side * r * 0.13, -r * 0.13); g.lineTo(0, 0); g.fill(); } g.restore(); }
  g.restore();
  g.save(); g.translate(x + Math.sin(angle) * (r + 9), y - Math.cos(angle) * (r + 9)); g.fillStyle = '#fff3d6'; g.font = `700 15px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#0f3350'; g.strokeText('N', 0, 0); g.fillText('N', 0, 0); g.restore();
}

export function drawChart(scale, angle = 0, zoom = 1) {
  const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; const g = c.getContext('2d'); g.scale(scale, scale);
  g.fillStyle = '#17527a'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2, H / 2); g.rotate(angle); g.scale(zoom, zoom); g.lineJoin = 'round';
  const copies = (f) => { for (const k of [-1, 0, 1]) { g.save(); g.translate(k * WORLD, 0); f(); g.restore(); } }; // the world carries on past the edges
  for (const [w, colour] of [[34, '#1c608a'], [22, '#24709a'], [12, '#3385ab'], [5, '#55a3bf']]) copies(() => { g.strokeStyle = colour; g.lineWidth = w; g.stroke(land); });
  g.strokeStyle = '#d9efff2e'; g.lineWidth = 0.6; g.beginPath(); for (let l = -540; l <= 540; l += 15) { g.moveTo(l * R * ACROSS, -TOP); g.lineTo(l * R * ACROSS, TOP); } for (let l = -75; l <= 75; l += 15) { g.moveTo(-1.5 * WORLD, -l * R * UP); g.lineTo(1.5 * WORLD, -l * R * UP); } g.stroke();
  g.strokeStyle = '#ffd58a80'; g.lineWidth = 0.9; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(-1.5 * WORLD, 0); g.lineTo(1.5 * WORLD, 0); g.stroke(); g.setLineDash([]);
  copies(() => { g.fillStyle = '#00000040'; g.save(); g.translate(1.4 * Math.cos(angle) + 1.4 * Math.sin(angle), 1.4 * Math.cos(angle) - 1.4 * Math.sin(angle)); g.fill(land); g.restore(); g.fillStyle = '#efdcae'; g.fill(land); g.save(); g.clip(land); g.strokeStyle = '#cda968'; g.lineWidth = 5; g.stroke(land); g.strokeStyle = '#dcc08a'; g.lineWidth = 2.4; g.stroke(land); g.restore(); g.strokeStyle = '#6a4d25'; g.lineWidth = 0.7; g.stroke(land); });
  g.fillStyle = '#e9f2f4'; g.fillRect(-1.5 * WORLD, -TOP - 400, 3 * WORLD, 400); g.fillRect(-1.5 * WORLD, TOP, 3 * WORLD, 400);
  g.restore();
  // Names stay level however the chart is turned
  const at = (lat, lng) => { const out = []; for (const k of [-1, 0, 1]) { const [x, y] = spot(lat, lng), X = (x + k * WORLD) * zoom, Y = y * zoom; out.push([W / 2 + Math.cos(angle) * X - Math.sin(angle) * Y, H / 2 + Math.sin(angle) * X + Math.cos(angle) * Y]); } return out.filter(([x, y]) => x > 34 && x < W - 34 && y > 12 && y < H - 8); };
  g.textAlign = 'center'; g.font = `italic 12.5px ${SERIF}`; g.fillStyle = '#cfe8f5b8'; for (const [name, lat, lng] of SEAS) for (const [x, y] of at(lat, lng)) g.fillText(name, x, y);
  g.font = `600 10.5px ${SERIF}`; g.lineWidth = 2.6; g.strokeStyle = '#f7ebcbd0';
  for (const name of PORTS) if (CITIES[name]) for (const [x, y] of at(CITIES[name][1], CITIES[name][2])) { g.fillStyle = '#4a2f12'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); g.strokeText(name, x, y - 5); g.fillText(name, x, y - 5); }
  rose(g, W - 50, 56, 32, angle);
  const shade = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 400); shade.addColorStop(0, '#0000'); shade.addColorStop(1, '#041a2c73'); g.fillStyle = shade; g.fillRect(0, 0, W, H);
  return c;
}

export function pin(g, x, y, lift = 0, colour = '#e2412b') {
  g.save(); g.translate(x, y); g.fillStyle = '#0006'; g.beginPath(); g.ellipse(3 + lift * 0.4, 1 + lift * 0.15, 7 - lift * 0.08, 3.2, 0, 0, 7); g.fill(); g.translate(0, -lift);
  g.fillStyle = colour; g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -9, -10.5, -13, -10.5, -21); g.arc(0, -21, 10.5, Math.PI, 0); g.bezierCurveTo(10.5, -13, 3, -9, 0, 0); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -21, 3.8, 0, 7); g.fill(); g.restore();
}
