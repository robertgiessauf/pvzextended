// Shared rig for catapult plants: a bending arm made of short segments, and toothed or smooth leaves.
// Angles are in degrees from straight up, positive to the right.
const { M, chain } = require('./plantkit');
const rad = d => d * Math.PI / 180;

// The arm starts at (x, y) leaning by `lean` and bends by `bend` along its length.
function arm(x, y, lean, bend, count, length) {
  const segments = [];
  for (let i = 0; i < count; i++) {
    const a = lean + bend * (i + .5) / count;
    segments.push({ x, y, a });
    x += Math.sin(rad(a)) * length; y -= Math.cos(rad(a)) * length;
  }
  return { segments, tip: { x, y, a: lean + bend } };
}
// Puts a sprite whose origin is (0, 0) and that points up at (x, y), turned by `a`.
const at = (x, y, a = 0, s = 1, sy = s) => chain(M.move(x, y), M.about(0, 0, { r: a, sx: s, sy }));

const num = v => v.toFixed(2);
// A leaf from (0, 0) to (0, -len). `bow` bends it sideways, `teeth` cuts that many slits into both edges like a palm frond (0 = smooth).
function leaf(len, width, { bow = 0, teeth = 0, turn = 0, x = 0, y = 0, fat = .42 } = {}) {
  const c = Math.cos(rad(turn)), s = Math.sin(rad(turn)), put = (u, v) => `${num(x + u * c - v * s)} ${num(y + u * s + v * c)}`;
  const mid = t => [bow * t * t, -len * t], half = t => width * Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(.5) / Math.log(fat))), .8);
  // Every tooth is a narrow slit in an otherwise smooth edge, which is what tells a palm frond from a holly leaf.
  const edge = (k, t, r = 1) => { const m = mid(t), h = half(t) * r; return [m[0] + k * h, m[1]]; };
  const side = k => {
    const p = [], slits = Array.from({ length: teeth }, (_, i) => .2 + .66 * (i + (k > 0 ? .3 : 0)) / Math.max(1, teeth - .7));
    for (let i = 1; i < 24; i++) { const t = i / 24; if (!slits.some(q => Math.abs(q - t) < .024)) p.push([t, edge(k, t)]); }
    for (const q of slits) p.push([q - .012, edge(k, q - .012, 1.06)], [q - .011, edge(k, q - .09, .42)], [q + .022, edge(k, q + .022, .86)]);
    return p.sort((a, b) => a[0] - b[0]).map(q => q[1]);
  };
  const tip = mid(1), path = 'M' + [[0, 0], ...side(1), tip, ...side(-1).reverse()].map(p => put(...p)).join('L') + 'Z';
  const rib = 'M' + Array.from({ length: 9 }, (_, i) => put(...mid(i / 8 * .92))).join('L');
  return { path, rib };
}
module.exports = { arm, at, leaf };
