// Butter Mine: draws the sprites and builds ButterMine.reanim plus the ButterBurst explosion.
// Run: node art/ButterMine/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// The cob: rows of kernels wrapped around a dome. Every kernel is a small shaded bead, darker towards the rim.
function kernels() {
  let out = '';
  for (let r = 0; r < 8; r++) {
    const y = 31.5 + r * 6.3, w = 28.5 * Math.sqrt(Math.max(.05, 1 - Math.pow((62 - Math.min(62, y)) / 36, 2))), n = 11;
    for (let i = 0; i <= n; i++) {
      const a = ((i + (r % 2 ? .5 : 0)) / n - .5) * Math.PI, c = Math.cos(a), x = 40 + Math.sin(a) * w, rx = Math.max(.9, 4 * c * w / 28.5 + .35), lit = Math.cos(a + .5);
      const tone = lit > .8 ? ['#fffac0', '#ffd63f'] : lit > .45 ? ['#fff09a', '#fcbd2a'] : ['#fccf5a', '#dc9219'];
      out += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.9" fill="${tone[1]}" stroke="#a9600a" stroke-width=".75"/><ellipse cx="${x - rx * .25}" cy="${y - 1.3}" rx="${rx * .5}" ry="1.3" fill="${tone[0]}"/>`;
    }
  }
  return out;
}

(async () => {
  const kit = new Kit('ButterMine');
  // ---- cob with husk leaves
  const dome = 'M12.6 75C11 60 13.5 46 21 37.5C26.5 31 33 28.5 40 28.5C47 28.5 53.5 31 59 37.5C66.5 46 69 60 67.4 75Z';
  const face = line('M31 65.5C36 69.5 45 69.5 51 63.5', '#4a2404', 2) + line('M49.3 62.3C50.6 62.6 51.8 63.6 52.2 65', '#4a2404', 1.6);
  kit.part('body', 8, 24, 64, 58, ink(dome, '#c97a10', kernels() + soft('M60 30C64 48 63 66 58 84L76 84L76 30Z', '#a04e06', 4, .6) + soft('M22 44C17 52 16 62 16.5 72C20 62 22 52 28 42Z', '#fffbd0', 2, .65)
    + soft(ell(40, 60, 19, 12), '#ffd84a', 4.5, .75), { w: 2.2 }) + face);
  const husk = (d, vein, dark) => ink(d, lin([[0, '#c9ec72'], [.55, '#7cc03c'], [1, '#3e8a2b']], .3, 0, .7, 1), soft(dark, '#25692a', 2, .6) + vein, { w: 2 });
  kit.part('husk_left', -2, 34, 34, 46, husk('M26.5 75C24 66 20 56 6 40C1.5 52 1 68 7.2 75Z', line('M8.5 47C14 58 18 67 20 78', '#4b9a30', 1.2, .8) + line('M5.5 53C9 62 11 70 12 78', '#4b9a30', 1, .6) + line('M8 45C13 52 18 60 21 69', '#ecffa8', 1.2, .8), 'M2 58C5 66 8 72 12 80L0 80Z'));
  kit.part('husk_right', 48, 34, 34, 46, husk('M53.5 75C56 66 60 56 74 40C78.5 52 79 68 72.8 75Z', line('M71.5 47C66 58 62 67 60 78', '#4b9a30', 1.2, .8) + line('M74.5 53C71 62 69 70 68 78', '#4b9a30', 1, .6), 'M78 46C76 60 72 70 62 80L82 82Z'));
  // ---- eyes
  const eye = (x, y, r, px) => ink(ell(x, y, r, r * 1.08), rad([[0, '#ffffff'], [.7, '#fffdf2'], [1, '#d9d3bd']], .4, .35, .7), `<circle cx="${x + px}" cy="${y + .8}" r="${r * .47}" fill="#160d05"/><circle cx="${x + px + 1}" cy="${y - .4}" r="${r * .17}" fill="#fff"/>`, { w: 1.7 });
  const brow = (x1, y1, x2, y2) => line(`M${x1} ${y1}L${x2} ${y2}`, '#4a2404', 2.3);
  kit.part('eyes', 22, 40, 38, 24, eye(32.5, 54, 6, 1.5) + eye(48, 53.5, 6.6, 1.2) + brow(26, 45.8, 36, 48.6) + brow(43.5, 47.8, 54.5, 44));
  const shut = (x, y, r) => ink(ell(x, y, r, r * 1.08), lin([[0, '#ffe06a'], [1, '#eda81e']]), line(`M${x - r} ${y + 1.8}C${x - 2} ${y + 4} ${x + 2} ${y + 4} ${x + r} ${y + 1.8}`, '#4a2404', 1.8), { w: 1.7 });
  kit.part('eyes_shut', 22, 40, 38, 24, shut(32.5, 54, 6) + shut(48, 53.5, 6.6) + brow(26, 46.8, 36, 49) + brow(43.5, 48.6, 54.5, 45.3));
  // ---- the pat of butter, a softened block with a melted skirt
  const melt = 'M22 34C22.5 30 28 28 40 28C52 28 58 30 58.5 34C59 37.5 57 38 56.5 41C56 45 51.5 45 51 41C50.7 38.6 48 38.4 46 38.8C43 39.4 42 38.5 38 38.8C35 39 34.5 40.6 34 43.5C33.2 48.5 28 48.2 27.6 43.2C27.4 40 21.8 38.5 22 34Z';
  const slab = 'M26 19.5C26 17.5 27.3 16.6 29 16.2L46 12.8C48.3 12.4 49.6 12.8 51.2 14L55.6 17.6C56.8 18.6 57 19.6 57 21L56.6 29.2C56.5 31 55.6 31.8 54 32.2L35 35.4C33 35.7 31.7 35.4 30.4 34.2L26.9 31C25.9 30 25.7 29.2 25.8 27.8Z';
  kit.part('melt', 18, 24, 44, 26, ink(melt, lin([[0, '#fff6a8'], [1, '#ffd63e']]), soft('M58 30C57 38 52 44 46 40L62 48Z', '#e8a312', 1.6, .7) + `<ellipse cx="30.5" cy="42.5" rx="1.1" ry="2" fill="#fffde0"/>`, { w: 1.9 }));
  kit.part('butter', 18, 8, 44, 32, ink(slab, '#ffe25c', `<path d="M24 14L49 10L58 19.5L33 23.8Z" fill="#fffbc4"/><path d="M24 17L33 23.8L33.5 38L22 34Z" fill="#ffe873"/><path d="M33 23.8L60 19L60 33L33.5 38Z" fill="${'#ffd542'}"/>` + soft('M36 34C44 33 52 31 58 28L60 36L34 40Z', '#eba81c', 1.8, .75) + line('M27 18.3L33 23.6L56.5 19.5', '#fffde6', 1.3, .95) + line('M33.2 24.5L33.5 34.5', '#fff4a4', 1.1, .8) + soft('M31 17.5L45 14.8L47 16.5L34 19Z', '#ffffff', .9, .9), { w: 1.9 }));
  // ---- soil
  const clod = (x, y, r, k = .72) => { const R = rnd(Math.round(x * 91 + y * 17 + 7)), p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (.86 + R() * .26); return [x + Math.cos(a) * q, y + Math.sin(a) * q * k]; });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = p.map((v, i) => { const m = mid(v, p[(i + 1) % 9]); return `Q${v[0].toFixed(1)} ${v[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }), m0 = mid(p[8], p[0]);
    return ink(`M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}${q.join('')}Z`, rad([[0, '#c08a55'], [.55, '#8d5a30'], [1, '#54301a']], .38, .28, .8), soft(ell(x - r * .3, y - r * k * .45, r * .4, r * k * .22), '#e8bd84', .8, .8), { w: 1.7 }); };
  kit.part('dirt_back', 0, 54, 80, 28, clod(15, 69, 8) + clod(65, 69, 8) + clod(27, 66, 7) + clod(53, 66, 7) + clod(40, 65, 7.5));
  kit.part('dirt_front', -4, 58, 88, 26, clod(7, 73, 7) + clod(73, 73, 7) + clod(62, 75, 7.6) + clod(18, 75, 8) + clod(51, 77, 6.6) + clod(29, 77, 6.8) + clod(40, 77.5, 6.4) + clod(11, 79, 3.6) + clod(68, 79.5, 3.4));
  await kit.renderParts();

  // ---- animation. The cob rises out of the ground at y = 78; everything above scales from there.
  const IDLE = 16, RISE = 20, ARMED = 20;
  // `grow` is how far the cob has come up (0 = underground, 1 = full height); the butter rides on its top.
  const pose = (a, f) => {
    if (a === 'anim_idle') return { grow: -.1, sx: 1, r: 0, husk: 26, butter: 1.5 * wave(f, IDLE - 1), dirt: 0 };
    if (a === 'anim_rise') return { grow: keys([[0, -.1], [4, -.15], [9, 1.13], [12, .93], [15, 1.02], [18, 1]], f), sx: keys([[0, 1], [4, 1.06], [8, .92], [12, 1.05], [16, 1]], f), r: keys([[0, 0], [9, -3], [13, 2], [17, 0]], f),
      husk: keys([[0, 26], [6, 26], [10, -9], [14, 4], [18, 0]], f), butter: keys([[0, 0], [7, -4], [10, 9], [13, -7], [16, 4], [19, 0]], f), dirt: keys([[0, 0], [4, 2], [8, -3], [12, 0]], f) };
    const s = wave(f, ARMED - 1); return { grow: 1 + .018 * s, sx: 1 - .012 * s, r: 0, husk: 1.8 * wave(f, ARMED - 1, .2), butter: 5.5 * wave(f, ARMED - 1, .1), squash: .035 * wave(f, ARMED - 1, .3, 2), dirt: 0 };
  };
  const cob = p => M.about(40, 78, { sx: p.sx, sy: p.grow, r: p.r }), on = a => a !== 'anim_blink';
  const top = p => chain(M.about(40, 78, { r: p.r }), M.about(40, 36, { r: p.butter, sx: 1 + (p.squash || 0), sy: 1 - (p.squash || 0), dy: 42 * (1 - p.grow) }));
  const show = (part, m) => (a, f) => on(a) ? { part, m: m(pose(a, f)) } : null;
  const above = (fn, from = .3) => (a, f) => on(a) && pose(a, f).grow > from ? fn(a, f) : null;
  kit.write(12, [['anim_idle', IDLE], ['anim_rise', RISE], ['anim_armed', ARMED], ['anim_blink', 4]], [
    ['ButterMine_dirt_back', show('dirt_back', p => M.move(0, p.dirt))],
    ['ButterMine_husk_left', above(show('husk_left', p => chain(cob(p), M.about(20, 78, { r: p.husk }))), .7)],
    ['ButterMine_husk_right', above(show('husk_right', p => chain(cob(p), M.about(60, 78, { r: -p.husk }))), .7)],
    ['anim_face', above(show('body', cob))],
    ['anim_eyes', above(show('eyes', cob))],
    ['ButterMine_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['ButterMine_melt', above(show('melt', top))],
    ['ButterMine_butter', show('butter', top)],
    ['ButterMine_dirt_front', show('dirt_front', p => M.move(0, p.dirt))],
  ]);

  // ---- explosion, about three tiles wide. Its origin is the centre of the plant.
  const fx = new Kit('ButterBurst'), R = rnd(4242);
  const flash = rad([[0, '#ffffff', 1], [.3, '#fff9c0', .95], [.62, '#ffd84a', .5], [1, '#ffb400', 0]]);
  fx.part('flash', 0, 0, 160, 160, `<defs>${flash.def}</defs><circle cx="80" cy="80" r="79" fill="${flash.ref}"/>`);
  // A splat: a round body with fingers that end in fat drops. `k` flattens it for the puddle on the ground.
  const splat = (cx, cy, r, n, k, seed, paint, inside) => {
    const q = rnd(seed), at = (a, l) => [cx + Math.cos(a) * l, cy + Math.sin(a) * l * k], xy = p => p.map(v => v.toFixed(1)).join(' '), shapes = [`<ellipse cx="${cx}" cy="${cy}" rx="${r * .66}" ry="${r * .66 * k}"/>`];
    for (let i = 0; i < n; i++) { const a = (i + (q() - .5) * .5) / n * 6.283, tip = r * (.72 + q() * .2), w = r * (.075 + q() * .06), b = .3, end = at(a, tip), nx = -Math.sin(a), ny = Math.cos(a) * k;
      const l = at(a - b, r * .62), m = at(a + b, r * .62), p = at(a, r * .72);
      shapes.push(`<path d="M${xy(l)}Q${xy([p[0] - nx * w, p[1] - ny * w])} ${xy([end[0] - nx * w * .8, end[1] - ny * w * .8])}L${xy([end[0] + nx * w * .8, end[1] + ny * w * .8])}Q${xy([p[0] + nx * w, p[1] + ny * w])} ${xy(m)}Z"/>`, `<ellipse cx="${end[0]}" cy="${end[1]}" rx="${w * 1.25}" ry="${w * 1.25 * Math.max(k, .6)}"/>`); }
    const id = 'sp' + seed, all = shapes.join('');
    return `<defs>${paint.def}<clipPath id="${id}">${all}</clipPath></defs><g fill="#6b3f05" stroke="#6b3f05" stroke-width="4" stroke-linejoin="round">${all}</g><g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="${paint.ref}"/>${inside}</g>`;
  };
  const puddle = new Kit('ButterPuddle');
  puddle.part('puddle', 0, 0, 190, 90, splat(95, 45, 90, 11, .42, 77, rad([[0, '#fff2a0'], [.6, '#ffdd52'], [1, '#f6bd30']], .5, .5, .5), soft('M46 38C60 26 92 22 120 27C98 29 70 33 54 42Z', '#fffff0', 2.2, .95) + soft(ell(128, 51, 14, 3.4), '#fffff0', 1.8, .75) + soft('M20 56C60 72 130 72 172 54L172 90L20 90Z', '#d98c0c', 5, .5)));
  fx.part('drop', 0, 0, 26, 34, ink('M13 3C15 11 23 16 23 23C23 29 18.5 32 13 32C7.5 32 3 29 3 23C3 16 11 11 13 3Z', lin([[0, '#fff3a0'], [1, '#ffcb2e']]), soft(ell(9.5, 21, 2.2, 4), '#ffffff', .8, .95) + soft('M20 18C22 26 18 31 10 31L24 34Z', '#d98c0c', 1.5, .6), { w: 1.9, color: '#6b3f05' }));
  const pop = (list, core) => list.map(([x, y, r]) => ink(ell(x, y, r, r * .95), rad([[0, '#ffffff'], [.6, '#fff8e2'], [1, '#e2c791']], .38, .32, .75), '', { w: 1.9, color: '#5d3d18' })).join('') + list.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r - .9}" ry="${r * .95 - .9}" fill="#fff9e8"/>` + soft(ell(x + r * .3, y + r * .4, r * .55, r * .35), '#dcb878', 1.1, .75) + soft(ell(x - r * .3, y - r * .35, r * .4, r * .3), '#ffffff', .8, 1)).join('') + soft(ell(...core), '#eba42a', 1.2, .9);
  fx.part('popcorn_a', 0, 0, 34, 34, pop([[11, 12, 7.5], [23, 11, 7], [24, 22, 7.2], [12, 23, 7.6]], [17.5, 17, 3, 2.4]));
  fx.part('popcorn_b', 0, 0, 34, 32, pop([[10, 18, 7.5], [17, 10, 7.2], [25, 17, 7], [17, 22, 7.2]], [17.5, 17, 2.6, 2]));
  await fx.renderParts();
  await puddle.renderParts();
  const N = 36, bits = [];
  for (let i = 0; i < 28; i++) { const ang = -Math.PI * (.02 + .96 * ((i * 11 % 28) + R()) / 28), v = 70 + 120 * Math.pow(R(), .8); bits.push({ part: i % 5 > 2 ? 'drop' : i % 2 ? 'popcorn_a' : 'popcorn_b', vx: Math.cos(ang) * v * .85, vy: Math.sin(ang) * v * 1.25, spin: (R() - .5) * 46, r0: R() * 360, s: i % 5 > 2 ? .55 + R() * .75 : .6 + R() * .45, g: 210 + R() * 90, land: 8 + R() * 44 }); }
  const G = (b, t) => ({ x: b.vx * (1 - Math.exp(-t * 2.2)) * 1.1, y: b.vy * (1 - Math.exp(-t * 2.2)) * 1.05 + b.g * t * t * .6 });
  const size = { flash: [80, 80], puddle: [95, 45], drop: [13, 20], popcorn_a: [17, 17], popcorn_b: [17, 16] };
  const place = (part, x, y, s, r = 0, sy = s, al = 1) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  fx.write(24, [['anim_idle', N]], [
    ['ButterBurst_flash', (a, f) => f < 7 ? place('flash', 0, 6, keys([[0, 1.25], [2, 1.8], [6, 2.1]], f), 0, undefined, keys([[0, 1], [2, .95], [6, 0]], f)) : null],
    ...bits.map((b, i) => [`ButterBurst_bit${i}`, (a, f) => { const t = f / 24 + .09, p = G(b, t); let y = p.y, r = b.r0 + b.spin * f * Math.max(.2, 1 - t * .6), x = p.x; const hit = y > b.land && t > .3;
      if (hit) { y = b.land; r = b.r0 + b.spin * 14; } if (b.part === 'drop') { const q = G(b, t + .02); r = Math.atan2(q.y - p.y, q.x - p.x) * 57.3 + 90 + 180; if (hit) return null; }
      const s = b.s * keys([[0, .85], [3, 1.1], [6, 1]], f); return place(b.part, x, y, s, r, undefined, keys([[0, 1], [26, 1], [35, 0]], f)); }]),
  ]);
  // The puddle lies under the zombies and stays for as long as they are stuck (four seconds).
  puddle.write(12, [['anim_idle', 48]], [['ButterPuddle_puddle', (a, f) => place('puddle', 0, 34, keys([[0, .55], [1, .95], [3, 1.06], [5, 1]], f), 0, undefined, keys([[0, .9], [1, 1], [36, 1], [47, 0]], f))]]);
  console.log('built ButterMine, ButterBurst and ButterPuddle');
})().catch(e => { console.error(e); process.exit(1); });
