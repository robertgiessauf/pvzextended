// Espresso Bush: draws the sprites and builds EspressoBush.reanim plus EspressoAroma (the steam over a plant it wakes up).
// Run: node art/EspressoBush/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { leaf } = require('../tools/pult');
const DARK = '#12280f';

(async () => {
  const kit = new Kit('EspressoBush');
  const glossy = lin([[0, '#1d5a2b'], [.5, '#2f8a3b'], [1, '#6cc458']], 0, 1, 0, 0), back = lin([[0, '#123f20'], [.6, '#1f6a2e'], [1, '#3f9440']], 0, 1, 0, 0);
  // Coffee leaves: broad, wavy, very glossy. Origin: the leaf's stalk, pointing up.
  const coffee = (len, w, bow, fill, x = 0, y = 0, turn = 0) => { const l = leaf(len, w, { bow, x, y, turn, fat: .46 }), v = leaf(len, w * .45, { bow, x, y, turn, fat: .42 });
    return ink(l.path, fill, soft(v.path, '#a8ec86', 2, .55) + line(l.rib, '#c9f5a0', 1.3, .9), { w: 2, color: DARK }); };
  kit.part('leaf', -14, -34, 28, 38, coffee(30, 9.4, 2, glossy));
  kit.part('leaf_back', -14, -34, 28, 38, coffee(30, 9.4, 2, back));
  // ---- the bush: a round, leafy head on a short woody stem
  kit.part('stem', 24, 60, 34, 24, ink('M34 62C35 68 34 73 29 80C35 82.4 47 82.4 53 80C48 73 47 68 48 62Z', lin([[0, '#6d4425'], [.4, '#a87343'], [1, '#5a3519']], 0, 0, 1, 0), line('M38 66C39 71 38 75 35.4 79M44 66C43.6 71 45 75 47 79', '#5a3519', 1.2, .7), { w: 2.1, color: '#2a160a' }));
  const lobe = 'M12 53C7.6 47 9.6 38.6 16 36C15 27 23.6 20.6 30.6 23C34.6 16.4 47.4 16.4 51.4 23C58.4 20.6 67 27 66 36C72.4 38.6 74.4 47 70 53C72 61 65.4 67.4 58 66C53 71.4 45 71.4 41 68.4C37 71.4 29 71.4 24 66C16.6 67.4 10 61 12 53Z';
  const tuft = d => line(d, '#12451f', 1.7, .55) + line(d.replace(/^M([\d.]+) ([\d.]+)/, (_, x, y) => `M${x} ${+y + 1.4}`), '#8fd970', 1, .0);
  kit.part('bush', 4, 12, 74, 62, ink(lobe, rad([[0, '#6cc458'], [.45, '#3b9a42'], [1, '#17502a']], .4, .3, .78),
    soft('M62 28C72 42 70 58 54 72L80 72L80 28Z', '#0c2c17', 4, .5) + soft('M12 62C28 73 54 73 70 62L70 78L12 78Z', '#0c2c17', 3, .5) + soft(ell(29, 28, 7, 4), '#d6ffb0', 2.6, .75)
    + ['M16 36C19 37 21.6 38.6 22.6 41', 'M30.6 23C31.4 25.6 31.2 28 30 30.4', 'M51.4 23C50.4 25.6 50.6 28 52 30.4', 'M66 36C63 37 60.4 38.6 59.4 41', 'M12 53C14.6 53 17.4 52 19 50.4', 'M70 53C67.4 53 64.6 52 63 50.4'].map(tuft).join(''), { w: 2.3, color: DARK }));
  // ---- wide awake
  const eye = (x, y, r) => ink(ell(x, y, r, r * 1.06), rad([[0, '#ffffff'], [.75, '#fffdf4'], [1, '#d5dcc8']], .42, .4, .7), [[-.78, -.35], [-.86, .3], [.8, -.42], [.84, .32], [.3, .86], [-.36, .84]].map(([a, b]) => line(`M${x + a * r} ${y + b * r}L${(x + a * r * .62).toFixed(1)} ${(y + b * r * .74).toFixed(1)}`, '#e2574c', .8, .8)).join(''), { w: 1.9, color: DARK });
  kit.part('eyes', 18, 34, 46, 24, eye(32.4, 45.6, 9.2) + eye(51, 45, 8.6));
  kit.part('pupils', 26, 38, 32, 14, [[32.8, 45.8], [51, 45.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7" fill="#160b05"/><circle cx="${x + .9}" cy="${y - 1}" r=".9" fill="#fff"/>`).join(''));
  const shut = (x, y, r) => ink(ell(x, y, r, r * 1.06), lin([[0, '#5bb44e'], [1, '#2f8a3b']]), line(`M${x - r} ${y + 1}C${x - 3} ${y + 4} ${x + 3} ${y + 4} ${x + r} ${y + 1}`, DARK, 1.9), { w: 1.9, color: DARK });
  kit.part('eyes_shut', 18, 34, 46, 24, shut(32.4, 45.6, 9.2) + shut(51, 45, 8.6));
  kit.part('grin', 26, 54, 32, 15, ink('M30.4 57.4C33 58.6 35 57.4 37.4 58.4C40 59.4 42 57.6 44.6 58.4C47.4 59.2 50 57.4 53 56.8C52.6 62.4 48 65.8 42 65.8C35.6 65.8 31 62.6 30.4 57.4Z', '#fffdf2', line('M31.4 61.4C35 62.8 38 61 42 62.2C46 63.2 49 61 52.4 60.6', DARK, 1.1) + ['36', '41', '46.4'].map(x => line(`M${x} 56L${x} 68`, DARK, 1)).join(''), { w: 1.9, color: DARK }));
  // "Brewing": it takes a deep breath and blows out the aroma.
  kit.part('blow', 30, 54, 24, 15, ink(ell(42, 61.4, 5, 4.4), '#4a1622', soft(ell(42, 63.6, 3, 1.6), '#c04a55', .8, .9), { w: 2, color: DARK }));
  // ---- ripe coffee cherries
  const cherry = (x, y, r) => ink(ell(x, y, r, r * 1.05), rad([[0, '#ff8a70'], [.4, '#e02f2b'], [1, '#8f1016']], .36, .32, .75), soft(ell(x - r * .36, y - r * .4, r * .3, r * .22), '#ffffff', .5, .95) + line(`M${x - .9} ${y + r * .62}L${x + .9} ${y + r * .62}`, '#5a0a0e', 1.1), { w: 1.8, color: '#3b0608' });
  kit.part('cherries', -11, -4, 23, 19, line('M0 0L-4 5M0 0L4.4 4', DARK, 2.6) + line('M0 0L-4 5M0 0L4.4 4', '#5bb44e', 1.1) + cherry(-3.8, 8, 4.4) + cherry(4.8, 7, 4.6));
  // ---- steam
  const curl = 'M0 0C-7 -5 6 -10 0 -16C-5 -21 4 -25 1 -30', steam = line(curl, '#5d3a22', 5.6, .5) + line(curl, '#fff4e2', 3.6, 1);
  kit.part('steam', -11, -35, 22, 40, steam);
  await kit.renderParts();

  // ---- animation. anim_idle: too much coffee. anim_shooting: it brews, the aroma leaves on frame 16 at 24 fps.
  const IDLE = 32, SHOOT = 36, RELEASE = 16;
  const pose = (a, f) => {
    if (a === 'anim_shooting') { const t = f >= 5 && f < RELEASE ? (f % 2 ? 1 : -1) : 0; return { sx: keys([[0, 1], [6, 1.04], [14, 1.1], [16, .9], [20, 1.05], [26, .99], [35, 1]], f), sy: keys([[0, 1], [6, .95], [14, .9], [16, 1.13], [20, .95], [26, 1.01], [35, 1]], f),
      dx: t * keys([[5, .4], [15, 1.3]], f), dy: 0, k: 0, open: keys([[0, 0], [6, -5], [14, -12], [16, 20], [22, 6], [30, 0], [35, 0]], f), px: 0, py: keys([[0, 0], [6, 1.4], [14, 1.8], [16, -2.2], [26, -1.6], [32, 0], [35, 0]], f), blow: f >= RELEASE - 1 && f < 27, t: f / SHOOT }; }
    // A shiver, a quiet moment, then the next shiver; the eyes dart from side to side.
    const T = IDLE, s = wave(f, T), burst = [[6, 13], [21, 27]].some(([b, e]) => f >= b && f <= e), j = burst ? (f % 2 ? 1 : -1) : 0;
    return { sx: 1 - .012 * s, sy: 1 + .02 * s, dx: j * .8, dy: burst && f % 3 === 0 ? -.6 : 0, k: 0, open: 2 * s + j * 2, px: keys([[0, 0], [5, 0], [7, 3.2], [13, 3.2], [15, -3.2], [22, -3.2], [24, 0], [T - 1, 0]], f), py: keys([[0, 0], [13, 0], [15, -.8], [22, -.8], [24, 0], [T - 1, 0]], f), blow: false, t: f / T };
  };
  const body = p => chain(M.move(p.dx, p.dy), M.about(41, 80, { sx: p.sx, sy: p.sy, k: p.k }));
  const lay = (part, m, cond = () => true) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p) } : null; };
  const twig = (part, x, y, r, s, k = 1, lag = 0) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f), side = Math.sign(r) || 1; return { part, m: chain(body(p), M.move(x, y), M.about(0, 0, { r: r + side * p.open * k + 1.6 * Math.sin(f * .9 + lag) * (a === 'anim_idle' ? .6 : 0), sx: s * (r < 0 ? -1 : 1), sy: s })) }; };
  // The steam above its head: three curls, each at another height of the same cycle.
  const curls = i => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f), fast = a === 'anim_shooting' ? 2 : 1, t = (p.t * fast + i / 3) % 1; return { part: 'steam', m: chain(M.move(41 + [-13, 2, 14][i] + Math.sin(t * 6.283) * 1.5, 19 - 15 * t), M.about(0, 0, { sx: (i % 2 ? -1 : 1) * (.55 + .2 * t), sy: .42 + .3 * t })), a: .95 * Math.sin(Math.PI * t) }; };
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 4]], [
    ...[0, 1, 2].map(i => [`EspressoBush_steam${i}`, curls(i)]),
    ...[[33, 27, -34, .78], [49, 27, 34, .78], [41, 26, 3, .86], [19, 43, -70, .72], [63, 43, 70, .72]].map(([x, y, r, s], i) => [`EspressoBush_back${i}`, twig('leaf_back', x, y, r, s, i === 2 ? 0 : 1, i)]),
    ['EspressoBush_stem', lay('stem', () => M.id())],
    ['anim_face', lay('bush', body)],
    ...[[18, 60, -110, .64], [64, 60, 110, .64], [28, 29, -52, .66], [54, 29, 52, .66]].map(([x, y, r, s], i) => [`EspressoBush_leaf${i}`, twig('leaf', x, y, r, s, .7, i + 2)]),
    ...[[17, 31, -9, .95], [63.6, 53, 7, 1], [47, 19.6, 5, .85]].map(([x, y, r, s], i) => [`EspressoBush_cherries${i}`, (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return { part: 'cherries', m: chain(body(p), M.move(x, y), M.about(0, 0, { r: r + p.dx * 7 + 3 * Math.sin(f * .39 + i * 2), sx: s, sy: s })) }; }]),
    ['anim_eyes', lay('eyes', body)],
    ['EspressoBush_pupils', lay('pupils', p => chain(body(p), M.move(p.px, p.py)))],
    ['EspressoBush_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['EspressoBush_grin', lay('grin', body, p => !p.blow)],
    ['EspressoBush_blow', lay('blow', body, p => p.blow)],
  ]);

  // ---- the aroma over a plant that feels the coffee; origin: the middle of the plant's cell
  const fx = new Kit('EspressoAroma');
  fx.part('curl', -11, -35, 22, 40, steam);
  const bean = ink(ell(9, 11, 6, 8), rad([[0, '#b5733c'], [.5, '#7d451c'], [1, '#43220c']], .36, .3, .8), line('M9.6 3.6C6 8 12.4 13 8.6 18.4', '#2a1206', 1.7) + soft(ell(6.4, 7, 1.4, 2.4), '#ffe0b8', .8, .9), { w: 1.8, color: '#2a1206' });
  fx.part('bean', 0, 0, 18, 22, bean);
  await fx.renderParts();
  const N = 30;
  fx.write(24, [['anim_idle', N]], [
    ...[[-17, 4, 0], [1, -4, 4], [18, 5, 8]].map(([x, y, d], i) => [`EspressoAroma_curl${i}`, (a, f) => { const t = (f - d) / (N - 1 - 8); return t < 0 || t > 1 ? null : { part: 'curl', m: chain(M.move(x + Math.sin(t * 7) * 2.4, y - 26 * t), M.about(0, 0, { sx: (i % 2 ? -1 : 1) * (.7 + .3 * t), sy: .55 + .45 * t })), a: Math.sin(Math.PI * t) }; }]),
    ...[[-10, -20, 2, -1], [11, -24, 6, 1]].map(([x, y, d, s], i) => [`EspressoAroma_bean${i}`, (a, f) => { const t = (f - d) / 20; return t < 0 || t > 1 ? null : { part: 'bean', m: chain(M.move(x + s * 10 * t, y - 30 * t + 26 * t * t), M.about(0, 0, { r: s * (20 + 120 * t), sx: .62, sy: .62 }), M.move(-9, -11)), a: keys([[0, 0], [.15, 1], [.7, 1], [1, 0]], t) }; }]),
  ]);
  console.log('built EspressoBush and EspressoAroma');
})().catch(e => { console.error(e); process.exit(1); });
