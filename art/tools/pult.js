// Shared by the catapult plants: the motion of the original Melon-pult. Also draws toothed or smooth leaves.
// Angles are in degrees from straight up, positive to the right.
const { M, chain, load, range } = require('./plantkit');
const rad = d => d * Math.PI / 180;

// The motion of the original Melon-pult. track(name)(anim, frame) is the matrix of one of its tracks (some names occur
// twice: the leaves behind it are number 0, those in front the last), and
// body(anim, frame) is how its body squashes and leans, for an image that is drawn where it stands at rest.
const inverse = m => { const d = m[0] * m[3] - m[1] * m[2]; return chain([m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, 0, 0], M.move(-m[4], -m[5])); };
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
function melonMotion() {
  const melon = load('Melonpult');
  const track = (name, last = false) => { const all = melon.tracks.filter(o => o.name === name), { t } = all[last ? all.length - 1 : 0]; return (a, f) => { const o = t[range(melon, a)[0] + f], x = rad(o.kx), y = rad(o.ky);
    return [Math.cos(x) * o.sx, Math.sin(x) * o.sx, -Math.sin(y) * o.sy, Math.cos(y) * o.sy, o.x, o.y]; }; };
  const face = track('anim_face'), atRest = inverse(face('anim_idle', 0));
  return { track, body: (a, f) => chain(face(a, f), atRest) };
}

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
module.exports = { apply, melonMotion, leaf };
