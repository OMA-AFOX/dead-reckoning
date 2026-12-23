import { W, H, drawChart, pin } from './chart.js';
import { CITIES } from './places.js';
import { accuracy, challenge, km, place, tapped } from './rules.js';
import { arcade } from './scores.js';

const board = arcade('dead-reckoning'), $ = (id) => document.getElementById(id), canvas = $('chart'), g = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOOK = 5000, FLIP = calm ? 1 : 750, DROP = 420;
const s = { mode: 'title', maps: challenge(12), round: 0, total: 0, moves: [], guess: null, at: 0, off: [] };
let scale = 1, before, after;

const say = (big, small = '') => { const b = document.createElement('b'); b.textContent = big; $('say').replaceChildren(b, small); };
const miles = (n) => (n < 100 ? Math.round(n) : Math.round(n / 10) * 10).toLocaleString('en-GB');
function nearest(p) { let best, d = Infinity; for (const [name, [, lat, lng]] of Object.entries(CITIES)) { const k = km(p, { lat, lng }); if (k < d) { d = k; best = name; } } return d < 60 ? `It was at ${best}.` : `It was ${miles(d)} km from ${best}.`; }

function chart() { const m = s.maps[s.round]; after = drawChart(scale, m.angle, m.zoom); }
function resize() { const w = canvas.clientWidth; if (!w) return; const next = Math.min(3, (w * Math.min(2, devicePixelRatio || 1)) / W); if (Math.abs(next - scale) < 0.02 && before) return; scale = next; canvas.width = W * scale; canvas.height = H * scale; before = drawChart(scale); chart(); }

function round(n) { s.round = n; s.mode = 'look'; s.at = performance.now(); s.guess = null; chart(); $('go').disabled = true; $('go').textContent = `Chart ${n + 1} of 5`; say('Remember this spot', 'The chart is about to turn.'); canvas.classList.remove('aim'); }
function start() { board.hide(); const seed = board.begin(); Promise.resolve(seed).then((n) => { s.maps = challenge(n); s.total = 0; s.moves = []; s.off = []; $('log').replaceChildren(); round(0); if (innerWidth <= 800) canvas.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }); }

function guess(e) {
  if (s.mode !== 'aim') return; const r = canvas.getBoundingClientRect(), fit = (v, most) => Math.max(0, Math.min(most, Math.round(v)));
  const x = fit(((e.clientX - r.left) / r.width) * W, W), y = fit(((e.clientY - r.top) / r.height) * H, H), m = s.maps[s.round], truth = place(m.x, m.y), away = km(tapped(m, x, y), truth), points = accuracy(m, x, y);
  s.guess = [x, y]; s.moves.push([x, y]); s.total += points; s.off.push(away); s.mode = 'shown'; s.at = performance.now(); canvas.classList.remove('aim');
  const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('div'), c = document.createElement('b'); a.textContent = s.round + 1; b.textContent = `${miles(away)} km off`; c.textContent = points; li.append(a, b, c); $('log').append(li);
  if (s.round < 4) { say(`${miles(away)} km off`, nearest(truth)); $('go').textContent = 'Next chart'; }
  else {
    let best = 0; try { best = Number(localStorage.getItem('dead-reckoning')) || 0; localStorage.setItem('dead-reckoning', Math.max(best, s.total)); } catch { /* private mode */ }
    say(`${s.total.toLocaleString('en-GB')} out of 5,000`, `${s.total > best ? 'Your best yet. ' : `Your best is ${best.toLocaleString('en-GB')}. `}You were ${miles(s.off.reduce((t, n) => t + n) / 5)} km off on average.`); $('go').textContent = 'Play again'; board.end(s.total, s.moves);
  }
  $('go').disabled = false;
}
const next = () => { if (s.mode === 'title' || (s.mode === 'shown' && s.round === 4)) start(); else if (s.mode === 'shown') round(s.round + 1); };
$('go').addEventListener('click', next); canvas.addEventListener('click', guess);

const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
function frame(now) {
  const m = s.maps[s.round], t = now - s.at; g.setTransform(1, 0, 0, 1, 0, 0);
  if (s.mode === 'look' && t > LOOK) { s.mode = 'flip'; s.at = now; } else if (s.mode === 'flip' && t > FLIP) { s.mode = 'aim'; s.at = now; say('Where was it?', 'Tap the chart to put the pin back.'); canvas.classList.add('aim'); }
  if (s.mode === 'flip') { // turned over like a sheet of paper, so you can't just follow it round
    const k = Math.min(1, t / FLIP), open = Math.abs(Math.cos(k * Math.PI)); g.fillStyle = '#0b2438'; g.fillRect(0, 0, canvas.width, canvas.height); const w = canvas.width * open; g.drawImage(k < 0.5 ? before : after, (canvas.width - w) / 2, 0, w, canvas.height); g.fillStyle = `rgba(4, 20, 34, ${0.55 * (1 - open)})`; g.fillRect(0, 0, canvas.width, canvas.height);
    return requestAnimationFrame(frame);
  }
  const turned = s.mode === 'aim' || s.mode === 'shown'; g.drawImage(turned ? after : before, 0, 0); g.scale(scale, scale);
  if (!turned) {
    const x = W / 2 + m.x, y = H / 2 + m.y; const drop = s.mode === 'look' ? 60 * (1 - ease(t / DROP)) : calm ? 0 : 3 + Math.sin(now / 380) * 3; pin(g, x, y, drop);
    if (s.mode === 'look') { const left = 1 - t / LOOK; g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - 21 - drop, 19, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); g.stroke(); }
  }
  if (s.mode === 'shown') {
    const [x, y] = s.guess, k = ease((t - 260) / 520); pin(g, x, y, 40 * (1 - ease(t / 260)), '#2d6fd6');
    if (t > 260) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (m.tx - x) * k, y + (m.ty - y) * k); g.stroke(); g.setLineDash([]); }
    if (t > 620) pin(g, m.tx, m.ty, 50 * (1 - ease((t - 620) / DROP)));
  }
  requestAnimationFrame(frame);
}
new ResizeObserver(resize).observe(canvas); resize(); requestAnimationFrame(frame);
window.__game = s;
