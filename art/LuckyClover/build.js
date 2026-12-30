// Lucky Clover: draws the sprites and builds LuckyClover.reanim plus CloverBurst (its luck flying off).
// Run: node art/LuckyClover/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { leaf } = require('../tools/pult');
const DARK = '#0f2a12';
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A heart-shaped clover leaf that grows from (0, 0) upwards.
const heart = 'M0 1C-3 -4 -14.6 -8.6 -15.4 -17.4C-16 -24.6 -7 -29 -.4 -22.6C6.4 -29 15.6 -24.8 15.2 -17.4C14.8 -8.6 3 -4 0 1Z';
const lobe = (c0, c1, c2) => ink(heart, rad([[0, c0], [.55, c1], [1, c2]], .4, .3, .8), soft('M4 -2C10 -8 15 -12 17 -22L22 -4L6 4Z', '#0c3a1a', 2.6, .5) + line('M0 -1C-3 -7 -7.6 -9.6 -9.6 -15.4C-10.4 -19 -5.6 -21.4 -.2 -16.6C5 -21.4 10 -19 9.4 -15.4C8 -9.6 3 -7 0 -1', '#e6ffb0', 2.1, .6) + line('M0 0L-.2 -19', '#d8f59a', 1.2, .7) + soft(ell(-7.4, -21, 3.6, 2), '#ffffff', 1.1, .75), { w: 2.2, color: DARK });

(async () => {
  const kit = new Kit('LuckyClover');
  kit.part('lobe', -19, -31, 38, 35, lobe('#a6ee62', '#4fb83c', '#1f7d34'));
  kit.part('lobe_back', -19, -31, 38, 35, lobe('#86d453', '#3a9c37', '#17652c'));
  // The stem, from the middle of the head down to the ground, and the leaves at its foot.
  const stem = 'M40 40C38.6 52 43 62 40.6 77';
  kit.part('stem', 30, 34, 22, 48, line(stem, DARK, 8) + line(stem, '#3f9a3a', 4.4) + line('M39 42C37.8 52 41.8 62 39.6 75', '#a8e06a', 1.3, .8));
  const foot = leaf(20, 6.6, { bow: 3, fat: .5 });
  kit.part('foot', -12, -26, 24, 30, ink(foot.path, lin([[0, '#93d95c'], [1, '#2f8636']]), line(foot.rib, '#d8f7a6', 1.2, .85), { w: 1.9, color: DARK }));
  // ---- the face, a round disc in the middle of the four leaves
  kit.part('face', 22, 16, 36, 36, ink(ell(40, 34, 15, 14.4), rad([[0, '#d9ff93'], [.55, '#94dd4c'], [1, '#4aa53a']], .38, .32, .75), soft(ell(34.4, 26, 5.4, 3), '#ffffff', 1.6, .8) + soft('M30 45C38 50 48 48 54 38L58 52L30 54Z', '#1f6d2c', 2.4, .5), { w: 2.2, color: DARK })
    + [[28.6, 38.4], [30.8, 40.2], [51.6, 37.6], [49.8, 39.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#3b8a2c"/>`).join(''));
  const eye = (x, r) => ink(ell(x, 31.6, r, r * 1.14), rad([[0, '#ffffff'], [.76, '#fbfff4'], [1, '#cfe0b4']], .45, .42, .7), '', { w: 1.7, color: DARK });
  kit.part('eyes', 25, 21, 32, 21, eye(34.6, 4.9) + eye(46.4, 5.2));
  kit.part('pupils', 29, 26, 24, 13, [[35.6, 32.2], [47.4, 32.2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="2.9" fill="#12240c"/><circle cx="${x + .8}" cy="${y - 1.2}" r=".9" fill="#fff"/>`).join(''));
  const lid = (x, r) => ink(ell(x, 31.6, r, r * 1.14), '#a5e65c', line(`M${x - r} 32.4C${x - 2} 35.6 ${x + 2} 35.6 ${x + r} 32.4`, DARK, 1.8), { w: 1.7, color: DARK });
  kit.part('blink', 25, 21, 32, 21, lid(34.6, 4.9) + lid(46.4, 5.2));
  // Its left eye winks from time to time.
  kit.part('wink', 38, 22, 18, 19, lid(46.4, 5.2));
  // Eyes shut tight while it wishes.
  kit.part('eyes_wish', 25, 21, 32, 21, line('M30.4 29.4L37.6 32.2L30.8 35', DARK, 2.3) + line('M51 29L43.8 32L50.6 34.8', DARK, 2.3));
  kit.part('grin', 31, 36, 20, 12, ink('M34.4 39.4C38 41 44 41 48 38.8C48 43 45 45.4 41.2 45.4C37.4 45.4 34.8 43 34.4 39.4Z', '#fdfff6', line('M41.2 40.6L41.2 45', '#b9c9a0', .9) + line('M37.6 40.4L37.8 44.4M44.8 40.2L44.8 44.4', '#d5e0c2', .7), { w: 1.7, color: DARK }));
  // ---- golden light behind it, and the shine that lies over the leaves
  const halo = rad([[0, '#ffffff', 1], [.25, '#fff6b0', .9], [.55, '#ffdc4a', .5], [1, '#ffc400', 0]]);
  kit.part('halo', 0, 0, 80, 80, `<defs>${halo.def}</defs><circle cx="40" cy="40" r="39" fill="${halo.ref}"/>`);
  kit.part('gold', -19, -31, 38, 35, `<path d="${heart}" fill="#ffe769"/>` + `<path d="${heart}" fill="none" stroke="#f0b41e" stroke-width="3" stroke-linejoin="round"/>` + soft(ell(-4, -17, 6, 5), '#ffffff', 2, .9));
  const star = 'M9 .5Q10 8 17.5 9Q10 10 9 17.5Q8 10 .5 9Q8 8 9 .5Z', twinkle = soft(star, '#ffd83a', 1.6, 1) + `<path d="${star}" fill="#fffef0"/>`;
  kit.part('star', -3, -3, 24, 24, twinkle);
  await kit.renderParts();

  // ---- animation. anim_lucky: it crouches, then spins faster and faster and turns to gold; 1 second at 24 fps.
  const IDLE = 36, LUCKY = 25;
  const pose = (a, f) => {
    if (a === 'anim_lucky') return { spin: f < 6 ? keys([[0, 0], [5, -24]], f) : -24 + 1100 * Math.pow((f - 5) / (LUCKY - 6), 2.1), scale: keys([[0, 1], [5, .9], [12, 1.02], [24, 1.2]], f), y: keys([[0, 0], [5, 5], [11, -3], [24, -7]], f), gold: keys([[5, 0], [16, .5], [24, 1]], f), halo: keys([[3, 0], [14, .55], [24, 1]], f), size: keys([[3, .5], [24, 1.35]], f), foot: keys([[0, 0], [5, 9], [11, -9], [24, -13]], f), eyes: 'wish', look: 0 };
    const s = wave(f, IDLE); return { spin: 3.4 * wave(f, IDLE, .1), scale: 1 + .012 * s, y: -.9 * s, gold: 0, halo: 0, size: .5, foot: 2.4 * s, eyes: f >= 22 && f < 27 ? 'wink' : 'open', look: keys([[0, 0], [6, 0], [9, -1.6], [15, -1.6], [18, 0]], f) };
  };
  const C = [40, 34];
  const head = p => chain(M.move(C[0], C[1] + p.y), M.about(0, 0, { sx: p.scale, sy: p.scale }));
  const lay = (part, m, cond = () => true, alpha) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p), a: alpha ? alpha(p) : 1 } : null; };
  // The face stays upright while the leaves turn around it.
  const at = p => chain(head(p), M.move(-C[0], -C[1]));
  const petal = (part, turn, alpha, cond) => lay(part, p => chain(head(p), M.about(0, 0, { r: turn + p.spin }), M.move(0, -7)), cond, alpha);
  const TURNS = [[45, 'lobe'], [135, 'lobe_back'], [225, 'lobe_back'], [315, 'lobe']];
  kit.write(12, [['anim_idle', IDLE], ['anim_lucky', LUCKY], ['anim_blink', 4]], [
    ['LuckyClover_halo', lay('halo', p => chain(head(p), M.about(0, 0, { sx: p.size, sy: p.size }), M.move(-40, -40)), p => p.halo > 0, p => p.halo)],
    ['LuckyClover_foot0', lay('foot', p => chain(M.move(39, 77), M.about(0, 0, { r: -62 - p.foot, sx: -1 })))],
    ['LuckyClover_foot1', lay('foot', p => chain(M.move(42, 77), M.about(0, 0, { r: 60 + p.foot, sx: .92, sy: .92 })))],
    ['LuckyClover_stem', lay('stem', p => M.about(40.6, 77, { sy: 1 - p.y / 43 }))],
    ...TURNS.map(([r, part], i) => [`LuckyClover_lobe${i}`, petal(part, r)]),
    ...TURNS.map(([r], i) => [`LuckyClover_gold${i}`, petal('gold', r, p => p.gold, p => p.gold > 0)]),
    ['anim_face', lay('face', at)],
    ['anim_eyes', lay('eyes', at, p => p.eyes !== 'wish')],
    ['anim_eyes_pupils', lay('pupils', p => chain(at(p), M.move(p.look, 0)), p => p.eyes !== 'wish')],
    ['LuckyClover_wink', lay('wink', at, p => p.eyes === 'wink')],
    ['LuckyClover_eyes_wish', lay('eyes_wish', at, p => p.eyes === 'wish')],
    ['LuckyClover_blink', a => a === 'anim_blink' ? { part: 'blink' } : null],
    ['LuckyClover_grin', lay('grin', at)],
    ...[[14, 12, 3], [68, 20, 14], [58, 60, 9]].map(([x, y, d], i) => [`LuckyClover_star${i}`, (a, f) => { if (a !== 'anim_lucky') return null; const t = (f - d) / 9; return t <= 0 || t >= 1 ? null : { part: 'star', m: chain(M.move(x, y), M.about(0, 0, { sx: Math.sin(Math.PI * t), sy: Math.sin(Math.PI * t), r: 60 * t }), M.move(-9, -9)) }; }]),
  ]);

  // ---- the burst: golden clover leaves and stars fly off; origin: the middle of the plant
  const fx = new Kit('CloverBurst');
  fx.part('halo', 0, 0, 80, 80, `<defs>${halo.def}</defs><circle cx="40" cy="40" r="39" fill="${halo.ref}"/>`);
  fx.part('ring', 0, 0, 120, 120, `<circle cx="60" cy="60" r="52" fill="none" stroke="#ffd83a" stroke-width="7" opacity=".55"/><circle cx="60" cy="60" r="52" fill="none" stroke="#fffbd8" stroke-width="3"/>`);
  fx.part('lobe', -19, -31, 38, 35, lobe('#fff3a0', '#ffd23f', '#d6920e'));
  fx.part('leaf', -19, -31, 38, 35, lobe('#a6ee62', '#4fb83c', '#1f7d34'));
  fx.part('star', -3, -3, 24, 24, twinkle);
  await fx.renderParts();
  const N = 26, R = rnd(4243), size = { halo: [40, 40], ring: [60, 60], star: [9, 9], lobe: [0, -14], leaf: [0, -14] }, out = t => 1 - (1 - t) * (1 - t);
  const place = (part, x, y, s, r, al) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy: s, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  fx.write(24, [['anim_idle', N]], [
    ['CloverBurst_halo', (a, f) => f < 14 ? place('halo', 0, -6, keys([[0, 1.3], [3, 2.1], [13, 1.5]], f), 0, keys([[0, 1], [4, .9], [13, 0]], f)) : null],
    ['CloverBurst_ring', (a, f) => f < 12 ? place('ring', 0, -6, keys([[0, .25], [11, 1.35]], f), 0, keys([[0, 1], [5, .9], [11, 0]], f)) : null],
    ...Array.from({ length: 8 }, (_, i) => { const g = (i + .35) / 8 * 6.283, d = 58 + R() * 24, sp = (R() - .5) * 700, s = .42 + R() * .2, part = i % 2 ? 'leaf' : 'lobe'; return [`CloverBurst_leaf${i}`, (a, f) => { const t = f / (N - 1); return place(part, Math.cos(g) * d * out(t), -6 + Math.sin(g) * d * out(t) + 46 * t * t, s, i * 45 + sp * t, keys([[0, 1], [15, 1], [N - 1, 0]], f)); }]; }),
    // The luck itself rises to the seed packets.
    ...Array.from({ length: 10 }, (_, i) => { const x = -34 + i * 7.4 + R() * 4, d = Math.floor(R() * 8), h = 70 + R() * 60, s = .6 + R() * .6; return [`CloverBurst_star${i}`, (a, f) => { const t = (f - d) / (N - 1 - d); return t < 0 ? null : place('star', x * (.4 + .8 * t), -8 - h * t * t - 14 * t, s * (1 - .4 * t), 140 * t, Math.sin(Math.PI * Math.min(1, .12 + t * .9))); }]; }),
  ]);
  console.log('built LuckyClover and CloverBurst');
})().catch(e => { console.error(e); process.exit(1); });
