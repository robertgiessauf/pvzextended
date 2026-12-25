// Butter Mine: draws the sprites and builds ButterMine.reanim plus the ButterBurst explosion.
// Run: node art/ButterMine/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

(async () => {
  const kit = new Kit('ButterMine');
  const front = lin([[0, '#fff3a0'], [.55, '#ffe873'], [1, '#fdd04a']]), side = lin([[0, '#f9d35c'], [1, '#e2a42a']]);
  // ---- the block of butter: a light top, a glossy front with the face and a darker right side
  const block = 'M13.8 76.5L12.6 45C12.5 41.6 13.4 39.8 16 37.8L24.6 31.4C26.6 30 28.4 29.4 31 29.3L63.5 28.2C67.4 28.1 69 29.8 68.9 33.4L67.6 76.5Z';
  const face = line('M28.5 64.5C33 69.3 43 69.3 48.6 63', '#5a2f05', 2) + line('M47 61.8C48.4 62.1 49.5 63.1 49.9 64.4', '#5a2f05', 1.6);
  kit.part('body', 7, 23, 68, 59, ink(block, '#ffdc50', '<path d="M8 42.5L28 28L74 26L60.5 40.6Z" fill="#fffbd6"/>' + `<defs>${front.def}${side.def}</defs><path d="M8 42.6L60.5 40.6L60 84L8 84Z" fill="${front.ref}"/><path d="M60.5 40.6L74 24L74 84L60 84Z" fill="${side.ref}"/>`
    + soft('M10 70C26 76 46 76 60 70L60 84L10 84Z', '#e8a822', 3.5, .45) + soft('M17 47C16 55 16.4 63 17.6 70C19.6 62 19.6 54 20.6 46.4Z', '#fffde0', 1.3, .85) + soft(ell(38, 57, 17, 9), '#fff08c', 4.5, .7)
    + line('M14.5 42.6L60.2 40.8', '#fffef0', 1.8, .95) + line('M60.4 41.4L60 78', '#fff0a0', 1.3, .75), { w: 2.2 }) + face);
  // ---- eyes
  const eye = (x, y, r, px) => ink(ell(x, y, r, r * 1.08), rad([[0, '#ffffff'], [.7, '#fffdf2'], [1, '#d9d3bd']], .4, .35, .7), `<circle cx="${x + px}" cy="${y + .8}" r="${r * .47}" fill="#160d05"/><circle cx="${x + px + 1}" cy="${y - .4}" r="${r * .17}" fill="#fff"/>`, { w: 1.7 });
  const brow = (x1, y1, x2, y2) => line(`M${x1} ${y1}L${x2} ${y2}`, '#4a2404', 2.3);
  kit.part('eyes', 20, 40, 38, 24, eye(30.5, 54, 6, 1.5) + eye(46, 53.5, 6.6, 1.2) + brow(24, 46.4, 34, 48.9) + brow(41.5, 48.2, 52.4, 45));
  const shut = (x, y, r) => ink(ell(x, y, r, r * 1.08), lin([[0, '#fff0a0'], [1, '#f7c844']]), line(`M${x - r} ${y + 1.8}C${x - 2} ${y + 4} ${x + 2} ${y + 4} ${x + r} ${y + 1.8}`, '#4a2404', 1.8), { w: 1.7 });
  kit.part('eyes_shut', 20, 40, 38, 24, shut(30.5, 54, 6) + shut(46, 53.5, 6.6) + brow(24, 47.2, 34, 49.3) + brow(41.5, 48.9, 52.4, 46.1));
  // ---- melted butter: a golden pool under the pat that runs down the front in two streams
  const melt = 'M24.4 35.6C27 32.4 34 31.4 42 31.3C50 31.2 58.4 31.6 60.4 34C61.6 35.6 60.6 37.4 59.6 39.4C58.6 41.6 59 47 59 55C59 60.4 53.2 60.4 53.2 55C53.4 46.6 53.6 43.4 51.2 42.4C48.4 41.6 45.6 42 42.6 41.8C40 41.6 39.6 44.8 36.8 44.8C34 44.8 34.2 41 31.6 40.8C28 40.6 27 38.6 25.2 38.4C23.4 38 22.8 37 24.4 35.6Z';
  // ---- the pat on top, a small softened slab
  const slab = 'M26 19.5C26 17.5 27.3 16.6 29 16.2L46 12.8C48.3 12.4 49.6 12.8 51.2 14L55.6 17.6C56.8 18.6 57 19.6 57 21L56.6 29.2C56.5 31 55.6 31.8 54 32.2L35 35.4C33 35.7 31.7 35.4 30.4 34.2L26.9 31C25.9 30 25.7 29.2 25.8 27.8Z';
  kit.part('melt', 18, 27, 48, 36, ink(melt, lin([[0, '#ffe07a'], [.4, '#ffcb3a'], [1, '#f9b21c']]), soft(ell(43, 35, 14, 2.4), '#d98a0c', 1.4, .6) + line('M55.4 43C55.3 46 55.2 51 55.5 55.4', '#fffbe0', 1.5, .95) + line('M29 37.8C33 38.4 37 39.4 41 39.2', '#fffbe0', 1.3, .85), { w: 1.7 }));
  kit.part('butter', 18, 8, 44, 32, ink(slab, '#ffe25c', `<path d="M24 14L49 10L58 19.5L33 23.8Z" fill="#fffbc4"/><path d="M24 17L33 23.8L33.5 38L22 34Z" fill="#ffe873"/><path d="M33 23.8L60 19L60 33L33.5 38Z" fill="${'#ffd542'}"/>` + soft('M36 34C44 33 52 31 58 28L60 36L34 40Z', '#eba81c', 1.8, .75) + line('M27 18.3L33 23.6L56.5 19.5', '#fffde6', 1.3, .95) + line('M33.2 24.5L33.5 34.5', '#fff4a4', 1.1, .8) + soft('M31 17.5L45 14.8L47 16.5L34 19Z', '#ffffff', .9, .9), { w: 1.9 }));
  // ---- soil
  const clod = (x, y, r, k = .72) => { const R = rnd(Math.round(x * 91 + y * 17 + 7)), p = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, q = r * (.86 + R() * .26); return [x + Math.cos(a) * q, y + Math.sin(a) * q * k]; });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], q = p.map((v, i) => { const m = mid(v, p[(i + 1) % 9]); return `Q${v[0].toFixed(1)} ${v[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }), m0 = mid(p[8], p[0]);
    return ink(`M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}${q.join('')}Z`, rad([[0, '#c08a55'], [.55, '#8d5a30'], [1, '#54301a']], .38, .28, .8), soft(ell(x - r * .3, y - r * k * .45, r * .4, r * k * .22), '#e8bd84', .8, .8), { w: 1.7 }); };
  kit.part('dirt_back', 0, 54, 80, 28, clod(15, 69, 8) + clod(65, 69, 8) + clod(27, 66, 7) + clod(53, 66, 7) + clod(40, 65, 7.5));
  kit.part('dirt_front', -4, 58, 88, 26, clod(7, 73, 7) + clod(73, 73, 7) + clod(62, 75, 7.6) + clod(18, 75, 8) + clod(51, 77, 6.6) + clod(29, 77, 6.8) + clod(40, 77.5, 6.4) + clod(11, 79, 3.6) + clod(68, 79.5, 3.4));
  await kit.renderParts();

  // ---- animation. The block rises out of the ground at y = 78; everything above scales from there.
  const IDLE = 16, RISE = 20, ARMED = 20;
  // `grow` is how far the block has come up (0 = underground, 1 = full height); the butter rides on its top.
  const pose = (a, f) => {
    if (a === 'anim_idle') return { grow: -.1, sx: 1, r: 0, butter: 1.5 * wave(f, IDLE - 1), dirt: 0 };
    if (a === 'anim_rise') return { grow: keys([[0, -.1], [4, -.15], [9, 1.13], [12, .93], [15, 1.02], [18, 1]], f), sx: keys([[0, 1], [4, 1.06], [8, .92], [12, 1.05], [16, 1]], f), r: keys([[0, 0], [9, -3], [13, 2], [17, 0]], f),
      butter: keys([[0, 0], [7, -4], [10, 9], [13, -7], [16, 4], [19, 0]], f), dirt: keys([[0, 0], [4, 2], [8, -3], [12, 0]], f) };
    const s = wave(f, ARMED - 1); return { grow: 1 + .018 * s, sx: 1 - .012 * s, r: 0, butter: 5.5 * wave(f, ARMED - 1, .1), squash: .035 * wave(f, ARMED - 1, .3, 2), dirt: 0 };
  };
  const body = p => M.about(40, 78, { sx: p.sx, sy: p.grow, r: p.r }), on = a => a !== 'anim_blink';
  const top = p => chain(M.about(40, 78, { r: p.r }), M.about(40, 36, { r: p.butter, sx: 1 + (p.squash || 0), sy: 1 - (p.squash || 0), dy: 42 * (1 - p.grow) }));
  const show = (part, m) => (a, f) => on(a) ? { part, m: m(pose(a, f)) } : null;
  const above = (fn, from = .3) => (a, f) => on(a) && pose(a, f).grow > from ? fn(a, f) : null;
  kit.write(12, [['anim_idle', IDLE], ['anim_rise', RISE], ['anim_armed', ARMED], ['anim_blink', 4]], [
    ['ButterMine_dirt_back', show('dirt_back', p => M.move(0, p.dirt))],
    ['anim_face', above(show('body', body))],
    ['anim_eyes', above(show('eyes', body))],
    ['ButterMine_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['ButterMine_melt', above(show('melt', body))],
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
  const chunk = (out, top, left, right, light) => ink(out, '#ffe873', `<path d="${top}" fill="#fffbd0"/><path d="${left}" fill="#ffee90"/><path d="${right}" fill="#ffda50"/>` + line(light, '#ffffff', 1.3, .95), { w: 1.9, color: '#6b3f05' });
  fx.part('chunk_a', 23, 10, 37, 28, chunk(slab, 'M22 14L49 10L60 19.2L33 23.8Z', 'M22 16L33 23.8L33.5 38L20 34Z', 'M33 23.8L62 18.6L62 33L33.5 38Z', 'M27 18.3L33 23.6L56.5 19.5'));
  fx.part('chunk_b', 0, 0, 38, 22, chunk('M2.8 9.6C2.8 8 4 7.2 5.6 6.8L23 2.6C25 2.2 26.6 2.4 28.2 3.4L33.6 7C35 8 35.2 9 35.2 10.2L34.8 12.8C34.6 14.4 33.8 15 32.2 15.4L14 19.4C12 19.8 10.4 19.6 9 18.4L4 14.4C3 13.6 2.8 12.8 2.8 11.4Z', 'M0 7L25 0L38 9L11 15Z', 'M0 8L11 14.4L11.4 22L0 18Z', 'M11 14.4L38 8L38 18L11.4 22Z', 'M5 9.8L11.4 14L33.4 9'));
  await fx.renderParts();
  await puddle.renderParts();
  const N = 36, bits = [];
  for (let i = 0; i < 28; i++) { const ang = -Math.PI * (.02 + .96 * ((i * 11 % 28) + R()) / 28), v = 70 + 120 * Math.pow(R(), .8); bits.push({ part: i % 5 > 2 ? 'drop' : i % 2 ? 'chunk_a' : 'chunk_b', vx: Math.cos(ang) * v * .85, vy: Math.sin(ang) * v * 1.25, spin: (R() - .5) * 20, r0: (R() - .5) * 80, s: i % 5 > 2 ? .55 + R() * .75 : .6 + R() * .45, g: 210 + R() * 90, land: 8 + R() * 44 }); }
  const G = (b, t) => ({ x: b.vx * (1 - Math.exp(-t * 2.2)) * 1.1, y: b.vy * (1 - Math.exp(-t * 2.2)) * 1.05 + b.g * t * t * .6 });
  const size = { flash: [80, 80], puddle: [95, 45], drop: [13, 20], chunk_a: [18, 14], chunk_b: [19, 11] };
  const place = (part, x, y, s, r = 0, sy = s, al = 1) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  fx.write(24, [['anim_idle', N]], [
    ['ButterBurst_flash', (a, f) => f < 7 ? place('flash', 0, 6, keys([[0, 1.25], [2, 1.8], [6, 2.1]], f), 0, undefined, keys([[0, 1], [2, .95], [6, 0]], f)) : null],
    ...bits.map((b, i) => [`ButterBurst_bit${i}`, (a, f) => { const t = f / 24 + .09, p = G(b, t); let y = p.y, r = b.r0 + b.spin * f * Math.max(.2, 1 - t * .6), x = p.x; const hit = y > b.land && t > .3;
      if (hit) { y = b.land; r = b.r0 + b.spin * 14; } if (b.part === 'drop') { const q = G(b, t + .02); r = Math.atan2(q.y - p.y, q.x - p.x) * 57.3 + 90 + 180; if (hit) return null; }
      const s = b.s * keys([[0, .85], [3, 1.1], [6, 1]], f); return place(b.part, x, y, s, r, undefined, keys([[0, 1], [26, 1], [35, 0]], f)); }]),
  ]);
  // The puddle lies under the zombies and stays for as long as they are stuck (eight seconds, BUTTER_MINE_STUN_TIME in Plant.cpp).
  puddle.write(12, [['anim_idle', 96]], [['ButterPuddle_puddle', (a, f) => place('puddle', 0, 34, keys([[0, .55], [1, .95], [3, 1.06], [5, 1]], f), 0, undefined, keys([[0, .9], [1, 1], [84, 1], [95, 0]], f))]]);
  console.log('built ButterMine, ButterBurst and ButterPuddle');
})().catch(e => { console.error(e); process.exit(1); });
