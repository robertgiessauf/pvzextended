// Healing-shroom: draws the sprites and builds HealingShroom.reanim plus HealingWave (its spores spreading over the lawn).
// Run: node art/HealingShroom/build.js. The plus and the star are sprites of the Healing Aloe.
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const DARK = '#3a1226';
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// A heart around (0, 0), about 20 wide.
const heart = 'M0 8.4C-4 4.6 -9.8 1 -9.8 -3.8C-9.8 -8.6 -3.4 -10 0 -5C3.4 -10 9.8 -8.6 9.8 -3.8C9.8 1 4 4.6 0 8.4Z';
const put = (x, y, r, sx, sy, svg) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${sx} ${sy})">${svg}</g>`;

(async () => {
  const kit = new Kit('HealingShroom');
  // ---- stem with the face
  const stem = 'M25 46C26 55 22.4 61 21.4 68.4C20.4 76.8 28.4 79 40 79C51.6 79 59.6 76.8 58.6 68.4C57.6 61 54 55 55 46Z';
  kit.part('stem', 14, 41, 52, 42, ink(stem, lin([[0, '#e4c8bd'], [.3, '#fffaf0'], [.62, '#fdeede'], [1, '#cfa79c']], 0, 0, 1, 0), soft('M55 43C52 54 57 64 57 80L70 80L68 43Z', '#a5606c', 3.2, .5) + soft('M18 43L62 43L62 53C52 49.6 28 49.6 18 53Z', '#7c2f4c', 2.6, .7) + soft(ell(29.4, 66, 3.6, 6), '#ffffff', 2.2, .9)
    + soft('M16 75.6C28 80 52 80 64 75.6L64 86L16 86Z', '#b5747a', 2, .6) + soft(ell(28, 69.4, 3.6, 2.3), '#ff7f94', 1.2, .75) + soft(ell(52.4, 69.4, 3.6, 2.3), '#ff7f94', 1.2, .75), { w: 2.3, color: DARK }));
  // Big kind eyes with two lights in each and a lash on the outer side.
  const eye = (x, r, s) => line(`M${x + s * (r - .4)} 59.4L${x + s * (r + 2.6)} 57.2`, DARK, 1.7) + ink(ell(x, 62, r, r * 1.16), rad([[0, '#ffffff'], [.76, '#fffdfb'], [1, '#e6cfd0']], .45, .42, .7), '', { w: 1.7, color: DARK });
  kit.part('eyes', 23, 51, 35, 21, eye(33.6, 5.2, -1) + eye(46.8, 5.4, 1));
  kit.part('pupils', 28, 56, 26, 13, [[34.6, 62.5], [46.6, 62.5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.1" ry="3.7" fill="#3f8f4a"/><ellipse cx="${x}" cy="${y}" rx="2.1" ry="2.7" fill="#1b2a16"/><circle cx="${x + 1.1}" cy="${y - 1.5}" r="1.15" fill="#fff"/><circle cx="${x - 1}" cy="${y + 1.5}" r=".6" fill="#fff"/>`).join(''));
  const shut = (x, s) => line(`M${x - 4.6} 61.8C${x - 2} 65.4 ${x + 2} 65.4 ${x + 4.6} 61.8`, DARK, 2) + line(`M${x + s * 4.4} 62.2L${x + s * 6.8} 63`, DARK, 1.5);
  kit.part('eyes_shut', 23, 52, 35, 18, shut(33.6, -1) + shut(46.8, 1));
  kit.part('smile', 32, 67, 18, 10, line('M36 70.2C37.8 73.2 42.8 73.2 44.6 70.2', DARK, 1.9));
  // Cheeks puffed up around a tiny mouth while it holds its breath.
  kit.part('puff', 20, 62, 41, 15, soft(ell(29, 69.4, 5.4, 4), '#ff5f7e', 1.3, .7) + soft(ell(51.6, 69.4, 5.4, 4), '#ff5f7e', 1.3, .7) + ink(ell(40.3, 71, 1.9, 1.5), '#8c2440', '', { w: 1.6, color: DARK }));
  kit.part('mouth_sleep', 33, 66, 16, 12, ink(ell(40.3, 71.6, 1.8, 2.2), '#8c2440', '', { w: 1.5, color: DARK }));

  // ---- cap: rosy, with cream hearts for spots and a bandage where it was once bitten
  const gills = 'M13 45C21 50.4 59 50.4 67 45C63 53 53 55.2 40 55.2C27 55.2 17 53 13 45Z';
  kit.part('gills', 9, 40, 62, 19, ink(gills, lin([[0, '#c07a8c'], [1, '#ffe3da']]), [21, 27, 32.5, 37.5, 42.5, 47.5, 53, 59].map(x => line(`M${x} 45L${40 + (x - 40) * .72} 56`, '#a04c68', 1.1, .65)).join(''), { w: 2, color: DARK }));
  const cap = 'M4.6 43.4C3.4 26 17 10.6 40 10.6C63 10.6 76.6 26 75.4 43.4C75 49 62 50.6 40 50.6C18 50.6 5 49 4.6 43.4Z';
  const spots = [[25, 25.6, -14, .92, .92], [50.6, 20.4, 8, .62, .6], [43.6, 39.6, 3, .72, .68], [12.4, 40, -24, .44, .52]];
  const mark = ink(heart, lin([[0, '#fffdf4'], [1, '#ffe0d2']]), soft('M2 8C8 4 11 -2 9 -9L16 -4L8 12Z', '#e79a9c', 1.8, .7), { w: 1.5, color: '#a63258' });
  const plaster = put(62, 32.6, 38, 1, 1, ink('M-8 -3.6L8 -3.6C12.4 -3.6 12.4 3.6 8 3.6L-8 3.6C-12.4 3.6 -12.4 -3.6 -8 -3.6Z', lin([[0, '#ffe2b4'], [1, '#e5b27a']]), '<rect x="-3.8" y="-4" width="7.6" height="8" fill="#fff4dc"/>' + line('M-3.8 -3.4L-3.8 3.4M3.8 -3.4L3.8 3.4', '#c98f58', .9, .8) + [[-1.6, -1.4], [1.6, -1.4], [-1.6, 1.4], [1.6, 1.4], [-7.4, 0], [7.4, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".6" fill="#b87b46"/>`).join(''), { w: 1.6, color: DARK }));
  kit.part('cap', 0, 6, 80, 49, ink(cap, rad([[0, '#ffa3b4'], [.42, '#f2607f'], [.8, '#cf3560'], [1, '#972048']], .36, .24, .82), soft('M70 14C78 32 76 46 60 53L88 58L88 14Z', '#6d1238', 4.6, .55) + soft('M1 45C18 52.4 62 52.4 79 45L80 60L0 60Z', '#6d1238', 2.6, .55) + spots.map(([x, y, r, sx, sy]) => put(x, y, r, sx, sy, mark)).join('') + soft('M11 32C14 22 23 15 34 13.4C26 18 18 24 14.4 34Z', '#ffe3e6', 1.7, .8), { w: 2.4, color: DARK }));
  kit.part('bandage', 48, 20, 28, 26, plaster);
  // The same hearts alight, laid over the cap while it draws its breath.
  kit.part('cap_lit', 0, 6, 80, 49, `<defs><clipPath id="cl"><path d="${cap}"/></clipPath></defs><g clip-path="url(#cl)">` + spots.map(([x, y, r, sx, sy]) => put(x, y, r, sx, sy, soft(heart, '#b8ff8a', 3.2, 1) + `<path d="${heart}" fill="#f4ffd6"/>` + soft(ell(0, -1, 4, 3), '#ffffff', 1.4, 1))).join('') + '</g>');
  const halo = rad([[0, '#ffffff', .95], [.3, '#efffbe', .8], [.62, '#b4f57c', .35], [1, '#7be05a', 0]]);
  kit.part('halo', -10, -20, 100, 100, `<defs>${halo.def}</defs><circle cx="40" cy="30" r="49" fill="${halo.ref}"/>`);
  await kit.renderParts();

  // ---- animation. anim_heal: a deep breath, then it holds it, trembling, until the spores burst out; 1 second at 24 fps.
  const IDLE = 32, HEAL = 25, SLEEP = 24;
  const pose = (a, f) => {
    if (a === 'anim_heal') { const shake = keys([[11, 0], [22, 1]], f) * (f % 2 ? 1 : -1); return { sx: keys([[0, 1], [5, 1.08], [12, .95], [21, 1.07], [24, 1.13]], f), sy: keys([[0, 1], [5, .88], [12, 1.06], [21, 1], [24, .95]], f), x: .9 * shake, tilt: 1.3 * shake, capS: keys([[0, 1], [5, .97], [13, 1.07], [21, 1.15], [24, 1.24]], f), capY: keys([[0, 0], [5, 1.4], [12, -2.6], [24, -1]], f), lit: keys([[4, 0], [14, .7], [22, 1]], f), eyes: f < 3 ? 'open' : 'shut', mouth: f < 5 ? 'smile' : 'puff', look: 0 }; }
    if (a === 'anim_sleep') { const s = wave(f, SLEEP); return { sx: 1.03 - .02 * s, sy: .93 + .03 * s, x: 0, tilt: 5 + 1.2 * s, capS: 1, capY: 2.2 - .8 * s, lit: 0, eyes: 'shut', mouth: 'sleep', look: 0 }; }
    const s = wave(f, IDLE); return { sx: 1 - .014 * s, sy: 1 + .022 * s, x: 0, tilt: 2 * wave(f, IDLE, .2), capS: 1, capY: -.7 * s, lit: 0, eyes: 'open', mouth: 'smile', look: keys([[0, 0], [8, 0], [11, 1.3], [18, 1.3], [21, -1.3], [28, -1.3], [31, 0]], f) };
  };
  const body = p => M.about(40, 78, { sx: p.sx, sy: p.sy, dx: p.x }), head = p => chain(body(p), M.about(40, 50, { r: p.tilt, dy: p.capY, sx: p.capS, sy: p.capS }));
  const lay = (part, m, cond = () => true, alpha) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p), a: alpha ? alpha(p) : 1 } : null; };
  kit.write(12, [['anim_idle', IDLE], ['anim_heal', HEAL], ['anim_sleep', SLEEP], ['anim_blink', 4]], [
    ['HealingShroom_halo', lay('halo', p => chain(head(p), M.about(40, 30, { sx: .6 + .5 * p.lit, sy: .6 + .5 * p.lit })), p => p.lit > 0, p => p.lit)],
    ['anim_face', lay('stem', body)],
    ['anim_eyes', lay('eyes', body, p => p.eyes === 'open')],
    ['anim_eyes_pupils', lay('pupils', p => chain(body(p), M.move(p.look, 0)), p => p.eyes === 'open')],
    ['HealingShroom_eyes_shut', lay('eyes_shut', body, p => p.eyes === 'shut')],
    ['HealingShroom_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['HealingShroom_smile', lay('smile', body, p => p.mouth === 'smile')],
    ['HealingShroom_puff', lay('puff', body, p => p.mouth === 'puff')],
    ['HealingShroom_mouth_sleep', lay('mouth_sleep', body, p => p.mouth === 'sleep')],
    ['HealingShroom_gills', lay('gills', head)],
    ['HealingShroom_cap', lay('cap', head)],
    ['HealingShroom_cap_lit', lay('cap_lit', head, p => p.lit > 0, p => p.lit)],
    ['HealingShroom_bandage', lay('bandage', head)],
  ]);

  // ---- the wave; origin: the middle of the plant. Rings of light spread over the lawn, hearts and pluses fly along.
  const fx = new Kit('HealingWave');
  fx.use('plus', 'HealingAloe_plus'); fx.use('star', 'HealingAloe_star');
  fx.part('halo', 0, 0, 120, 120, `<defs>${halo.def}</defs><circle cx="60" cy="60" r="59" fill="${halo.ref}"/>`);
  const band = rad([[0, '#c8ff9a', 0], [.72, '#c8ff9a', 0], [.86, '#d4ff9e', .4], [.93, '#fbffe4', .9], [.965, '#c4f98c', .45], [1, '#8fe860', 0]]);
  fx.part('ring', 0, 0, 240, 240, `<defs>${band.def}</defs><circle cx="120" cy="120" r="119" fill="${band.ref}"/>`);
  fx.part('heart', -13, -13, 26, 25, ink(heart, rad([[0, '#ffc2cd'], [.5, '#f9718e'], [1, '#d23a64']], .36, .3, .8), soft(ell(-4, -4.6, 2.6, 1.8), '#ffffff', .8, .9), { w: 1.8, color: DARK }));
  await fx.renderParts();
  const N = 28, R = rnd(8123), out = t => 1 - (1 - t) * (1 - t), size = { halo: [60, 60], ring: [120, 120], heart: [0, 0], plus: [11, 11], star: [11, 11] };
  const place = (part, x, y, s, r, al) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy: s, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  const ring = d => (a, f) => { const t = (f - d) / 21; return t < 0 || t > 1 ? null : place('ring', 0, 0, .25 + 4.6 * Math.pow(t, .85), 0, keys([[0, .3], [.12, 1], [.55, .75], [1, 0]], t)); };
  fx.write(24, [['anim_idle', N]], [
    ['HealingWave_ring0', ring(0)], ['HealingWave_ring1', ring(6)],
    ['HealingWave_halo', (a, f) => f < 15 ? place('halo', 0, -6, keys([[0, 1], [3, 1.9], [14, 1.3]], f), 0, keys([[0, 1], [4, .9], [14, 0]], f)) : null],
    ...Array.from({ length: 14 }, (_, i) => { const part = i % 7 === 3 ? 'star' : i % 2 ? 'plus' : 'heart', g = (i + R() * .7) / 14 * 6.283, d = 70 + R() * 80, s = .7 + R() * .5, tw = (R() - .5) * 50, late = Math.floor(R() * 4);
      return [`HealingWave_bit${i}`, (a, f) => { const t = (f - late) / (N - 1 - late); return t < 0 ? null : place(part, Math.cos(g) * d * out(t), -8 + Math.sin(g) * d * .8 * out(t) - 26 * t, s * keys([[0, .3], [.18, 1.1], [.7, 1], [1, .5]], t), tw * t, keys([[0, .4], [.1, 1], [.65, 1], [1, 0]], t)); }]; }),
  ]);
  console.log('built HealingShroom and HealingWave');
})().catch(e => { console.error(e); process.exit(1); });
