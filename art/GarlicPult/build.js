// Garlic-pult: puts the original Garlic, a stalk and the garlic projectile on the motion of the original Melon-pult.
// Also builds GarlicBurst (the stinking cloud on a hit), which is the only part that is drawn here.
// Run: node art/GarlicPult/build.js
const { Kit, M, chain, keys, rad, ink, soft, line, ell, load, range } = require('../tools/plantkit');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---- the plant. Every image is used as it is; (0, 0) of a part is the point where it is held.
const BODY = 'Garlic_body1', STALK = 'Garlic_pult_stock', GARLIC = 'garlic_projectile';
const BODY_SCALE = .84, CLOVE_SCALE = .6, BULB_SCALE = .8;    // the scales of the garlic are the same in Projectile.cpp
const kit = new Kit('GarlicPult');
kit.use('body', BODY, -30.5, -58);          // the middle of its bottom edge
kit.use('blink1', 'Garlic_blink1', -10.5, -37.9);
kit.use('blink2', 'Garlic_blink2', -10.5, -38);
kit.use('stalk', STALK, -28, -21);          // the end that grows out of the body
kit.use('garlic', GARLIC, -30.5, -29.5);    // the middle
for (let i = 1; i <= 4; i++) kit.use('stink' + i, 'Garlic_stink' + i, -9.5, -60);

const IDLE = 31, SHOOT = 38, RELEASE = 12, GROW = 27;
const melon = load('Melonpult'), rest = [41, 72], inverse = m => { const d = m[0] * m[3] - m[1] * m[2]; return chain([m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, 0, 0], M.move(-m[4], -m[5])); };
const track = name => (a, f) => { const o = melon.tracks.find(t => t.name === name).t[range(melon, a)[0] + f], x = o.kx * Math.PI / 180, y = o.ky * Math.PI / 180;
  return [Math.cos(x) * o.sx, Math.sin(x) * o.sx, -Math.sin(y) * o.sy, Math.cos(y) * o.sy, o.x, o.y]; };
const melonBody = track('anim_face'), melonStalk = track('Melonpult_stalk'), basket = track('Cabbagepult_basket'), bodyAtRest = inverse(melonBody('anim_idle', 0));
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

// The body squashes and leans like the melon does.
const body = (a, f) => chain(melonBody(a, f), bodyAtRest, M.move(...rest), M.about(0, 0, { sx: BODY_SCALE, sy: BODY_SCALE }));
// The stalk bends like the melon's, but starts at the tip of the garlic. Upright, its lowest coil sits on the tip.
const stalk = (a, f) => { const m = melonStalk(a, f), up = Math.max(0, Math.min(1, Math.atan2(m[1], m[0]) / 1.3)); return chain(M.move(...apply(body(a, f), .2, -54.5)), [m[0], m[1], m[2], m[3], 0, 0], M.move(-2.5 * up, 5 * up)); };
// The garlic turns like the basket and is held at its side, a little below the middle.
const held = scale => (a, f, grow = 1) => { const m = basket(a, f), [x, y] = apply(stalk(a, f), -24.5, -15);
  return chain(M.move(x, y), M.about(0, 0, { r: Math.atan2(m[1], m[0]) * 180 / Math.PI, sx: scale * grow, sy: scale * grow }), M.move(-25, -9)); };
const clove = held(CLOVE_SCALE), bulb = held(BULB_SCALE);
// After the throw nothing is there until the next garlic grows.
const grown = (a, f) => a !== 'anim_shooting' || f <= RELEASE ? 1 : f < GROW ? 0 : keys([[GROW, .15], [SHOOT - 4, 1.08], [SHOOT - 1, 1]], f);
const show = (part, m) => (a, f) => a === 'anim_blink' ? null : { part, m: m(a, f) };
const garlic = m => (a, f) => a === 'anim_blink' || !grown(a, f) ? null : { part: 'garlic', m: m(a, f, grown(a, f)) };
// The smell of the original Garlic rises from the big one that drives zombies away.
const stink = shift => (a, f) => { if (a === 'anim_blink' || grown(a, f) < 1 || (a === 'anim_shooting' && f > 2 && f < SHOOT - 1)) return null;
  const t = ((f / (IDLE - 1)) * 2 + shift) % 1, [x, y] = apply(bulb(a, f), 0, -20);
  return { part: 'stink' + (1 + Math.min(3, Math.floor(t * 4))), m: chain(M.move(x + (shift ? 7 : -7), y + 14 - 16 * t), M.about(0, 0, { sx: .8, sy: .6 })), a: Math.sin(Math.PI * t) }; };
kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 3]], [
  ['GarlicPult_stalk', show('stalk', stalk)],
  ['GarlicPult_bulb_stink0', stink(0)],
  ['GarlicPult_bulb_stink1', stink(.5)],
  ['GarlicPult_bulb', garlic(bulb)],
  ['GarlicPult_clove', garlic(clove)],
  ['anim_face', show('body', body)],
  ['GarlicPult_blink', (a, f) => a === 'anim_blink' ? { part: f === 1 ? 'blink2' : 'blink1', m: body('anim_idle', 0) } : null],
]);
for (const [n, m] of [['clove', clove], ['bulb', bulb]]) { const o = m('anim_shooting', RELEASE); console.log(`release: the middle of the ${n} is at (${o[4].toFixed(1)}, ${o[5].toFixed(1)}), turned by ${Math.atan2(o[1], o[0]).toFixed(2)}`); }

(async () => {
  // ---- the hit: a stinking cloud and bits of clove; its origin is the centre of the hit
  const fx = new Kit('GarlicBurst');
  const cloud = (d, s) => ink(d, rad([[0, '#fbffd2'], [.55, '#dcea86'], [1, '#a9bf45']], .4, .34, .72), soft(s, '#ffffff', 2.4, .8), { w: 1.8, color: '#6d7f22' });
  fx.part('puff_a', 0, 0, 44, 40, cloud('M10 31C3 30 2.6 21 9 19C7.6 11 16 6.6 21 11C25 4.4 36 7 35.4 15.4C42.6 17.4 42 28 34.6 29.4C32 35.6 23.6 36 21 32C18 35 12.6 34.6 10 31Z', ell(17, 17, 5, 3.6)));
  fx.part('puff_b', 0, 0, 36, 34, cloud('M8 26C2.6 24.6 3 17 8 15.8C7.6 8.6 15.6 5.6 19.4 10C24.6 6.4 31.4 11 29.4 17C34 20 31.4 27.4 26 27C22.6 31 16.8 30.8 14.6 27.8C12.4 29 9.4 28.4 8 26Z', ell(14.6, 15, 3.6, 2.8)));
  fx.part('flash', 0, 0, 64, 64, soft(ell(32, 32, 19, 19), '#f6ffb8', 6, .95));
  fx.part('bit', 0, 0, 16, 18, ink('M3.6 14C1.6 9 5.4 4 13 2.4C13.6 9 11.4 15.4 6.4 15.6C5 15.6 4.2 15 3.6 14Z', rad([[0, '#fff3dc'], [.6, '#ead8b8'], [1, '#b39c78']], .4, .34, .75), line('M11.6 4C7.6 7 6 11 6 15', '#8d7a5c', 1.1, .8), { w: 1.7 }));
  const wisp = 'M0 0C-6 -5 5 -9 0 -14C-4 -18 3 -21 1 -25', stench = line(wisp, '#5d7418', 5.4, .8) + line(wisp, '#e8f584', 3.2, 1);
  fx.part('wisp', -11, -30, 22, 35, stench);
  await fx.renderParts();
  const N = 24, size = { puff_a: [22, 20], puff_b: [18, 17], flash: [32, 32], bit: [8, 9], wisp: [0, 0] };
  const place = (part, x, y, s, r, al = 1) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy: s, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  const puffs = [['puff_b', -20, 3, 1, 1], ['puff_b', 21, 1, 1.05, 1], ['puff_a', -10, -13, .85, 1], ['puff_b', 11, -15, .95, 1], ['puff_a', 1, 3, 1.1, 0]];
  const Q = rnd(4711), bits = Array.from({ length: 6 }, (_, i) => { const g = -Math.PI * (.08 + .84 * (i + Q() * .6) / 6), v = 120 + Q() * 70; return [Math.cos(g) * v, Math.sin(g) * v, .6 + Q() * .35, (Q() - .5) * 60]; });
  fx.write(24, [['anim_idle', N]], [
    ['GarlicBurst_flash', (a, f) => f < 5 ? place('flash', 0, 0, keys([[0, .7], [2, 1.25], [4, 1.4]], f), 0, keys([[0, 1], [4, 0]], f)) : null],
    ...puffs.map(([part, x, y, s, d], i) => [`GarlicBurst_puff${i}`, (a, f) => { const t = f - d; if (t < 0) return null; const g = keys([[0, .3], [3, 1.06], [6, 1], [23, 1.22]], t), o = keys([[0, .3], [4, 1], [23, 1.2]], t); return place(part, x * o, y * o - t * .7, s * g, (i % 2 ? 1 : -1) * t * 1.1, keys([[0, .95], [9, .9], [N - 2 - d, 0]], t)); }]),
    ...bits.map(([vx, vy, s, sp], i) => [`GarlicBurst_bit${i}`, (a, f) => { const t = f / 24 + .03; return place('bit', vx * t, vy * t + 400 * t * t, s, i * 60 + sp * f * .5, keys([[0, 1], [13, 1], [19, 0]], f)); }]),
    ...[[-15, -14, 4], [3, -24, 6], [19, -12, 8]].map(([x, y, d], i) => [`GarlicBurst_wisp${i}`, (a, f) => { const t = (f - d) / (N - 1 - d); return t < 0 ? null : place('wisp', x + Math.sin(t * 6) * 2, y - 16 * t, .7 + .25 * t, 0, Math.sin(Math.PI * t)); }]),
  ]);
  console.log('built GarlicPult and GarlicBurst');
})().catch(e => { console.error(e); process.exit(1); });
