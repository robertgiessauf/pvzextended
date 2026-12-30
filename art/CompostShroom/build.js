// Compost-shroom: draws the sprites and builds CompostShroom.reanim plus CompostSpores (a zombie turning into compost).
// Run: node art/CompostShroom/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { leaf } = require('../tools/pult');
const DARK = '#23150a', GREEN = '#14290f';
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

(async () => {
  const kit = new Kit('CompostShroom');
  // ---- stem with the face
  const stem = 'M24 45C25 54 21.4 61 20.4 68.6C19.4 77 28 79 40 79C52 79 60.6 77 59.6 68.6C58.6 61 55 54 56 45Z';
  kit.part('stem', 14, 40, 52, 43, ink(stem, lin([[0, '#c9ab78'], [.3, '#f6e6bf'], [.62, '#ecd6a6'], [1, '#b18f5c']], 0, 0, 1, 0), soft('M55 42C52 54 57 64 57 80L70 80L68 42Z', '#7d5a30', 3.2, .6) + soft('M18 42L62 42L62 53C52 49 28 49 18 53Z', '#4a2d12', 2.6, .8) + soft(ell(29.6, 66, 4, 7), '#ffffff', 2.4, .8)
    + soft('M16 75C28 80 52 80 64 75L64 86L16 86Z', '#8a6433', 2, .7) + line('M24 69C23.6 71.6 23.7 73.4 24.4 75.2', '#a5844f', 1.1, .8) + line('M55.6 68C56.2 71 56.2 73 55.6 75', '#8d6b3a', 1.1, .8), { w: 2.3, color: DARK }));
  const eye = (x, r) => ink(ell(x, 62, r, r * 1.1), rad([[0, '#ffffff'], [.74, '#fffdf5'], [1, '#dccfab']], .45, .42, .7), '', { w: 1.8, color: DARK });
  kit.part('eyes', 24, 51, 34, 22, eye(33.4, 5.7) + eye(46.8, 5.9));
  kit.part('pupils', 28, 56, 26, 13, [[34.4, 62.6], [47.8, 62.6]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="3.1" fill="#2a1807"/><circle cx="${x + .9}" cy="${y - 1.2}" r=".95" fill="#fff"/>`).join(''));
  const shut = x => line(`M${x - 5} 62.4C${x - 2} 66 ${x + 2} 66 ${x + 5} 62.4`, DARK, 2.1);
  // The stem colour underneath hides the open eyes while it blinks.
  kit.part('blink', 24, 52, 34, 22, [[33.4, 5.7], [46.8, 5.9]].map(([x, r]) => `<path d="${ell(x, 62, r + 1, r * 1.1 + 1)}" fill="#efdbaf"/>`).join('') + shut(33.4) + shut(46.8));
  kit.part('eyes_shut', 24, 52, 34, 22, shut(33.4) + shut(46.8));
  // Eyes squeezed with pleasure while it digests.
  kit.part('eyes_happy', 24, 52, 34, 22, [33.4, 46.8].map(x => line(`M${x - 4.6} 64.4C${x - 2} 59.4 ${x + 2} 59.4 ${x + 4.6} 64.4`, DARK, 2.4)).join(''));
  kit.part('smile', 32, 68, 18, 10, line('M35.8 71.4C38 74 43.4 74 45.6 71.4', DARK, 2) + line('M35 70.8L36.6 72.2M46.4 70.8L44.8 72.2', DARK, 1.5));
  kit.part('mouth_open', 30, 65, 22, 16, ink('M34.4 68.4C37 69.6 44 69.6 47 68.4C47.4 73.6 44.6 76.6 40.7 76.6C36.8 76.6 34 73.6 34.4 68.4Z', '#6b1f14', soft(ell(40.8, 76, 4.4, 2.6), '#f08a72', .6, 1), { w: 1.8, color: DARK }));
  kit.part('mouth_sleep', 32, 66, 18, 14, ink(ell(40.4, 72.6, 2, 2.4), '#5a3216', '', { w: 1.5, color: DARK }));

  // ---- cap: a heap of dark soil on pale gills, with moss, a cabbage leaf, an egg shell and an earthworm in it
  const gills = 'M12 45C20 50.6 60 50.6 68 45C64 53.4 53 55.6 40 55.6C27 55.6 16 53.4 12 45Z';
  kit.part('gills', 8, 40, 64, 20, ink(gills, lin([[0, '#8c6a3a'], [1, '#d9b877']]), [20, 26, 32, 37.5, 43, 48.5, 54, 60].map(x => line(`M${x} 45L${40 + (x - 40) * .72} 56`, '#6d4c22', 1.1, .7)).join(''), { w: 2, color: DARK }));
  kit.part('gills_lit', 2, 34, 76, 32, soft(gills, '#ffb52e', 4, .95) + `<path d="${gills}" fill="#ffe58a"/>` + soft(ell(40, 51, 18, 3), '#ffffff', 1.6, .9));
  const cap = 'M5 43.6C3.6 37 8 33.6 9.4 29.6C10.8 25.4 15 24.6 18 20.6C20.8 16.8 25.6 18.6 29 14.8C32.4 11 37.4 13.4 41.4 11.6C46 9.6 50 13 53.6 15.4C57 17.8 61.6 18 63.6 22.4C65.4 26.2 69.8 27.2 71 31.6C72.2 36 76.6 38.4 75 43.8C73.4 49.4 66.4 48.6 61 48C54 47.2 50 49.8 43 49.2C36 48.6 32 50 25.6 48.6C19 47.4 6.6 51.4 5 43.6Z';
  const Q = rnd(977), crumbs = Array.from({ length: 34 }, () => { const x = 8 + Q() * 64, y = 16 + Q() * 31, r = .9 + Q() * 1.7, light = Q() < .5; return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * .72).toFixed(1)}" transform="rotate(${Math.round(Q() * 90)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${light ? '#a8753f' : '#2e1a0a'}" opacity="${light ? .75 : .6}"/>`; }).join('');
  kit.part('cap', 0, 6, 80, 48, ink(cap, rad([[0, '#a06c38'], [.45, '#704521'], [.8, '#4a2b12'], [1, '#331c0a']], .36, .24, .8), crumbs + soft('M70 18C78 34 76 48 62 54L86 58L86 18Z', '#1c0e04', 4.4, .7) + soft('M2 44C18 51 62 51 78 44L80 60L0 60Z', '#1c0e04', 2.6, .6) + soft('M12 30C17 21 26 17 35 15C28 20 20 25 15 34Z', '#e0b070', 1.8, .65), { w: 2.4, color: DARK })
    // moss on the left side of the heap
    + ink('M12.6 27.4C15 21.6 20.6 17.8 25.6 17.2C27 20.4 23.4 21.4 24 24.4C24.6 27.6 20 26.6 19.4 29.6C18.8 32.4 15 30.6 12.6 27.4Z', lin([[0, '#a5d25a'], [1, '#568c2e']]), soft(ell(19, 21.6, 3.4, 1.8), '#e4f7a4', 1, .8), { w: 1.5, color: GREEN })
    // half an egg shell near the top
    + `<g transform="translate(-8.6 -6.4) rotate(14 58 30)">` + ink('M51.4 28.6L54 25.4L56.4 28L59 24.8L61.4 27.8L64.6 25.8C66 31.6 62.6 35.2 58.6 35C54.4 34.8 51 32.6 51.4 28.6Z', lin([[0, '#ffffff'], [1, '#dcd2bd']]), soft(ell(62.4, 32, 2.6, 3), '#a99a7c', 1.2, .6), { w: 1.6, color: DARK }) + '</g>'
    // a bone that a zombie left behind, half buried on the right
    + `<g transform="rotate(-28 60 39)">` + ink('M52 37.4L62 37.2C61.6 34.4 65.4 33.2 66.8 35.8C69.4 35.4 70 39 67.6 39.8C69.4 41.8 66.8 44.6 64.6 43C63 43.6 61.8 42.4 62 41L52 41.2C51 40.2 51 38.4 52 37.4Z', lin([[0, '#fffaf0'], [1, '#d3c4a4']]), '', { w: 1.6, color: DARK }) + '</g>' + soft(ell(52.4, 43.4, 4.6, 2.6), '#4a2b12', .8, .95));
  // The seedling on top, which stands for what compost is good for. Origin: where it grows from the heap.
  const blade = (turn, len, w) => { const l = leaf(len, w, { turn, bow: turn > 0 ? 2 : -2, y: -7.4, fat: .5 }); return ink(l.path, lin([[0, '#b7ea6c'], [1, '#4f9f3a']]), line(l.rib, '#e8fcb8', 1, .9), { w: 1.7, color: GREEN }); };
  kit.part('sprout', -17, -23, 34, 30, line('M0 3C-.6 -1 .4 -4 0 -8', GREEN, 4.4) + line('M0 3C-.6 -1 .4 -4 0 -8', '#6db84a', 2) + blade(-58, 13, 4.2) + blade(52, 14, 4.4));
  // The earthworm looks out of the heap. Origin: the hole.
  const worm = 'M0 6C-2 1 -4.6 -2 -2.4 -6.4C-.4 -10 5.4 -9.4 6.6 -5.6';
  kit.part('worm', -14, -18, 32, 30, line(worm, DARK, 8.4) + line(worm, '#e58c84', 5.2) + line('M-1.8 -3.4C-2.8 -6 .6 -8.6 3.6 -7.8', '#ffc9bf', 1.5, .9) + line('M-3.8 -.6L.6 -2M-1.6 3.4L2.2 2', '#b75c58', 1.1, .9) + `<circle cx="4.4" cy="-6.7" r="1.05" fill="${DARK}"/><circle cx="7.3" cy="-6.1" r="1.05" fill="${DARK}"/>`);
  kit.part('hole', -9, -6, 18, 12, `<path d="${ell(0, 0, 6.6, 3.2)}" fill="#1c0e04"/>` + line('M-6 1.6C-3 4.2 3 4.2 6 1.6', '#8a5a2c', 2.2));
  await kit.renderParts();

  // ---- animation. anim_compost: it gulps, swells, the gills light up and the sun pops out.
  const IDLE = 32, EAT = 26, SLEEP = 24;
  const pose = (a, f) => {
    if (a === 'anim_compost') return { sx: keys([[0, 1], [5, 1.1], [9, .93], [14, 1.05], [20, .99], [25, 1]], f), sy: keys([[0, 1], [5, .87], [9, 1.12], [14, .96], [20, 1.02], [25, 1]], f), tilt: keys([[0, 0], [5, -3], [10, 4], [16, -2], [25, 0]], f), capY: keys([[0, 0], [5, 0], [9, -5], [14, 1], [25, 0]], f),
      lit: keys([[0, 0], [4, .5], [9, 1], [16, .7], [25, 0]], f), worm: keys([[0, 0], [4, 9], [16, 9], [24, 0]], f), sprout: keys([[0, 0], [5, 12], [9, -16], [14, 9], [20, -4], [25, 0]], f), eyes: f < 22 ? 'happy' : 'open', mouth: f >= 6 && f < 17 ? 'open' : 'smile', look: 0 };
    if (a === 'anim_sleep') { const s = wave(f, SLEEP); return { sx: 1.03 - .02 * s, sy: .93 + .03 * s, tilt: 6 + 1.2 * s, capY: 2.4 - .8 * s, lit: 0, worm: 9, sprout: 14 + 2 * s, eyes: 'shut', mouth: 'sleep', look: 0 }; }
    const s = wave(f, IDLE); return { sx: 1 - .014 * s, sy: 1 + .022 * s, tilt: 1.8 * wave(f, IDLE, .2), capY: -.6 * s, lit: 0, worm: 1.6 + 1.6 * wave(f, IDLE, .1, 2), sprout: 5 * wave(f, IDLE, .3), eyes: 'open', mouth: 'smile', look: keys([[0, 0], [15, 0], [18, -1.8], [25, -1.8], [28, 0]], f) };
  };
  const body = p => M.about(40, 78, { sx: p.sx, sy: p.sy }), head = p => chain(body(p), M.about(40, 50, { r: p.tilt, dy: p.capY }));
  const lay = (part, m, cond = () => true, alpha) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p), a: alpha ? alpha(p) : 1 } : null; };
  kit.write(12, [['anim_idle', IDLE], ['anim_compost', EAT], ['anim_sleep', SLEEP], ['anim_blink', 4]], [
    ['anim_face', lay('stem', body)],
    ['anim_eyes', lay('eyes', body, p => p.eyes === 'open')],
    ['anim_eyes_pupils', lay('pupils', p => chain(body(p), M.move(p.look, 0)), p => p.eyes === 'open')],
    ['CompostShroom_eyes_happy', lay('eyes_happy', body, p => p.eyes === 'happy')],
    ['CompostShroom_eyes_shut', lay('eyes_shut', body, p => p.eyes === 'shut')],
    ['CompostShroom_blink', a => a === 'anim_blink' ? { part: 'blink' } : null],
    ['CompostShroom_smile', lay('smile', body, p => p.mouth === 'smile')],
    ['CompostShroom_mouth_open', lay('mouth_open', body, p => p.mouth === 'open')],
    ['CompostShroom_mouth_sleep', lay('mouth_sleep', body, p => p.mouth === 'sleep')],
    ['CompostShroom_gills', lay('gills', head)],
    ['CompostShroom_gills_lit', lay('gills_lit', head, p => p.lit > 0, p => p.lit)],
    ['CompostShroom_sprout', lay('sprout', p => chain(head(p), M.move(42, 13), M.about(0, 0, { r: p.sprout })))],
    ['CompostShroom_cap', lay('cap', head)],
    ['CompostShroom_worm', lay('worm', p => chain(head(p), M.move(27, 31 + p.worm * .4), M.about(0, 6, { sx: 1 - p.worm * .06, sy: Math.max(.05, 1 - p.worm * .105), r: p.sprout * .4 })), p => p.worm < 8.8)],
    ['CompostShroom_hole', lay('hole', p => chain(head(p), M.move(27, 36)))],
  ]);

  // ---- a zombie turning into compost; origin: the ground under it. Little mushrooms pop up, their spores fly off as light.
  const fx = new Kit('CompostSpores');
  const small = (c0, c1) => ink('M-2.6 -7C-2 -4 -3 -2 -3.4 .6L3.4 .6C3 -2 2 -4 2.6 -7Z', '#f4e4bd', '', { w: 1.6, color: DARK }) + ink('M-9 -7C-8.6 -13.6 -4.6 -17 0 -17C4.6 -17 8.6 -13.6 9 -7C6 -5.4 -6 -5.4 -9 -7Z', rad([[0, c0], [1, c1]], .36, .3, .8), soft(ell(-3.4, -12.6, 2.6, 1.6), '#ffffff', .9, .8), { w: 1.8, color: DARK });
  fx.part('shroom_a', -12, -20, 24, 23, small('#c88a4a', '#6b3d18'));
  fx.part('shroom_b', -12, -20, 24, 23, small('#ffd873', '#c98420'));
  fx.part('soil', -34, -14, 68, 22, ink('M-30 3C-26 -4 -17 -3 -12 -7C-6 -11.4 2 -8 7 -8.6C13 -9.4 18 -3.6 23 -3C27 -2.6 29 0 30 3C18 5 -18 5 -30 3Z', lin([[0, '#7b4d25'], [1, '#3d230e']]), soft(ell(-6, -5, 10, 2.4), '#c08a50', 1.4, .7), { w: 2, color: DARK }));
  const g = rad([[0, '#ffffff', 1], [.3, '#fff3a6', .95], [.6, '#ffd23f', .5], [1, '#ffb400', 0]]);
  fx.part('spore', -10, -10, 20, 20, `<defs>${g.def}</defs><circle r="9.4" fill="${g.ref}"/>`);
  await fx.renderParts();
  const N = 28, R = rnd(271);
  const grow = (part, x, y, d, s) => (a, f) => { const t = f - d; return t < 0 ? null : { part, m: chain(M.move(x, y), M.about(0, 0, { sx: s * keys([[0, .2], [4, 1.15], [7, 1], [N - 8, 1], [N - 1, 1.1]], t), sy: s * keys([[0, .1], [4, 1.2], [7, 1], [N - 8, 1], [N - 1, .4]], t) })), a: keys([[0, 1], [N - 9, 1], [N - 1 - d, 0]], t) }; };
  fx.write(24, [['anim_idle', N]], [
    ['CompostSpores_soil', (a, f) => ({ part: 'soil', m: M.about(0, 3, { sx: keys([[0, .4], [5, 1]], f), sy: keys([[0, .2], [5, 1.05], [N - 1, .7]], f) }), a: keys([[0, 1], [18, 1], [N - 1, 0]], f) })],
    ['CompostSpores_shroom0', grow('shroom_a', -15, -3, 2, .95)],
    ['CompostSpores_shroom1', grow('shroom_b', 14, -2, 4, .85)],
    ['CompostSpores_shroom2', grow('shroom_a', 1, -4, 6, 1.15)],
    ...Array.from({ length: 9 }, (_, i) => { const x = -24 + i * 6 + R() * 5, d = 5 + Math.floor(R() * 8), h = 36 + R() * 34, s = .55 + R() * .6, w = R() * 6; return [`CompostSpores_spore${i}`, (a, f) => { const t = (f - d) / (N - 1 - d); return t < 0 ? null : { part: 'spore', m: chain(M.move(x + 5 * Math.sin(t * 7 + w), -14 - h * t), M.about(0, 0, { sx: s, sy: s })), a: Math.sin(Math.PI * Math.min(1, t * 1.02)) }; }]; }),
  ]);
  console.log('built CompostShroom and CompostSpores');
})().catch(e => { console.error(e); process.exit(1); });
