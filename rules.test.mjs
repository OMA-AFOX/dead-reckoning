import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accuracy, challenge, km, place, tapped } from './rules.js';

test('a perfect tap scores 1,000 and is 0 km off, whichever way the chart is turned', () => {
  for (let seed = 0; seed < 200; seed++) for (const m of challenge(seed)) { assert.equal(accuracy(m, m.tx, m.ty), 1000); assert.ok(km(tapped(m, m.tx, m.ty), place(m.x, m.y)) < 0.01); assert.ok(m.tx > 20 && m.tx < 580 && m.ty > 20 && m.ty < 460); }
});
test('distances are right', () => { const d = km({ lat: 51.5, lng: -0.1 }, { lat: 40.7, lng: -74 }); assert.ok(Math.abs(d - 5570) < 20, d); });
test('the same number always gives the same charts', () => assert.deepEqual(challenge(42), challenge(42)));
