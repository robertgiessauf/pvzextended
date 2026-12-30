// Belladonna: a deadly nightshade berry on the motion of the original Melon-pult; draws the sprites and builds Belladonna.reanim,
// BelladonnaBurst (a berry bursting on a zombie) and PoisonBubbles (rise from a poisoned zombie).
// Run: node art/Belladonna/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { apply, melonMotion, leaf } = require('../tools/pult');
const DARK = '#170a22', GREEN = '#13290f';
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

(async () => {
  const kit = new Kit('Belladonna');
  // The body is drawn where it stands at rest: its foot is at (41, 74).
  const berry = 'M41 31C54.6 31 64.6 40 64.6 52.6C64.6 66 54.4 75 41 75C27.6 75 17.4 66 17.4 52.6C17.4 40 27.4 31 41 31Z';
  kit.part('body', 12, 25, 58, 55, ink(berry, rad([[0, '#8a5bc0'], [.4, '#4d2a7c'], [.78, '#2a1449'], [1, '#180a2c']], .36, .28, .8), soft('M60 36C70 50 66 72 46 78L74 82L74 36Z', '#0d0418', 4, .7) + soft(ell(29.4, 41.6, 6.6, 4), '#ffffff', 1.8, .85) + soft('M26 70C36 76 50 75 58 66C54 74 34 77 26 70Z', '#a873e0', 1.8, .7), { w: 2.4, color: DARK }));
  // The five green tips of the cup that the berry sits in, like a collar.
  const tip = (x, y, r, s) => { const l = leaf(17 * s, 5.6 * s, { x, y, turn: r, fat: .42 }); return ink(l.path, lin([[0, '#a3d864'], [1, '#3f8c38']]), line(l.rib, '#dcf8a8', 1.1, .8), { w: 1.8, color: GREEN }); };
  kit.part('collar', 12, 22, 58, 26, [[41, 33, -112, 1.12], [41, 33, 112, 1.12], [41, 33, -146, .8], [41, 33, 146, .8], [41, 32, 180, .66]].map(v => tip(...v)).join('') + ink(ell(41, 32, 7.4, 3.9), lin([[0, '#8fcf58'], [1, '#3c8636']]), '', { w: 1.8, color: GREEN }));
  // ---- the face: belladonna was once dripped into eyes to make them look big, so hers are almost all pupil
  const eye = (x, y, r) => ink(ell(x, y, r, r * 1.08), rad([[0, '#ffffff'], [.8, '#fdf8ff'], [1, '#cdb9de']], .45, .42, .7), `<ellipse cx="${x + .7}" cy="${y + .4}" rx="${r * .76}" ry="${r * .82}" fill="#7d3fb8"/><ellipse cx="${x + .7}" cy="${y + .4}" rx="${r * .64}" ry="${r * .7}" fill="#12061d"/><circle cx="${x + 2.4}" cy="${y - 2}" r="${r * .22}" fill="#fff"/><circle cx="${x - 1.5}" cy="${y + 2.6}" r="${r * .11}" fill="#e8d2ff"/>`, { w: 1.8, color: DARK });
  // A heavy lid and three lashes on the outer side.
  const lid = (x, y, r, k, low) => ink(`M${x - r - .6} ${y + low}C${x - r - .4} ${y - r * 1.5} ${x + r + .4} ${y - r * 1.5} ${x + r + .6} ${y + low}C${x + 2} ${y + low + (low > 0 ? 3 : -2)} ${x - 2} ${y + low + (low > 0 ? 3 : -2)} ${x - r - .6} ${y + low}Z`, lin([[0, '#a67be0'], [1, '#6a3fa3']]), '', { w: 1.7, color: DARK })
    + [[1, -.4, 3.6, -1.6], [.86, -2.4, 3.2, -3.4], [.6, -4.2, 2, -4.4]].map(([u, v, dx, dy]) => line(`M${x + k * r * u} ${y + low * .8 + v + (low > 0 ? 2 : 0)}l${k * dx} ${dy}`, DARK, 1.7)).join('');
  const L = [32.8, 52.4, 6.9], R = [50.4, 52, 7.1];
  kit.part('eyes', 17, 37, 48, 26, eye(...L) + eye(...R) + lid(...L, -1, -2.4) + lid(...R, 1, -2.4));
  kit.part('blink1', 17, 37, 48, 26, lid(...L, -1, 1) + lid(...R, 1, 1));
  kit.part('blink2', 17, 37, 48, 28, lid(...L, -1, 4.6) + lid(...R, 1, 4.6));
  kit.part('mouth', 33, 58, 20, 13, ink('M36.8 62.6C38.8 60.8 40.4 61.2 41.8 62.2C43.2 61 45 60.6 47.4 62C46 66.4 38.6 67 36.8 62.6Z', lin([[0, '#f0588e'], [1, '#a81e58']]), line('M37.4 62.8C40 64 44 64 47 62.2', '#5f0d30', 1), { w: 1.5, color: DARK }) + line('M49 60.6C49.6 61.4 49.6 62.2 49.2 63', DARK, 1.3));
  // ---- her flower, worn like a hat pin. Origin: where it is fastened.
  kit.part('flower', -9, -24, 30, 32, line('M0 3C-1 -5 2 -11 8 -13', GREEN, 4.6) + line('M0 3C-1 -5 2 -11 8 -13', '#6fb54a', 2.2) + ink('M5.4 -16.4C9 -19.6 13.6 -17.4 14.4 -13C15 -9.4 14.4 -6 16.2 -2.6C14 -3.6 12.6 -2.6 11.6 -.6C10 -2.6 7.8 -2.4 6.4 -.6C6 -3 4.4 -3.8 2.2 -3C4.6 -6.4 2.6 -13.4 5.4 -16.4Z', lin([[0, '#8c5a78'], [.5, '#a05cc0'], [1, '#d9a3ea']]), line('M8 -15C7.4 -10 7.6 -6 7 -2M11.4 -15C12 -10 12 -6 12 -2.4', '#5f2f7c', 1, .7), { w: 1.8, color: DARK }) + ink('M4 -14.6C5 -19.4 13 -20 14.6 -14.8C11 -13.6 7.4 -13.2 4 -14.6Z', '#5aa642', '', { w: 1.6, color: GREEN }));
  // ---- leaves at her foot. Origin: where they grow, pointing up.
  const blade = (dark) => { const l = leaf(30, 9.6, { bow: 3, fat: .46 }), v = leaf(30, 4.2, { bow: 3, fat: .46 }); return ink(l.path, dark ? lin([[0, '#3a7c34'], [1, '#1a4a20']]) : lin([[0, '#90cc58'], [.6, '#4a9a3c'], [1, '#2b7030']]), soft(v.path, dark ? '#6cb657' : '#d0f59a', 2, .5) + line(l.rib, dark ? '#7cc463' : '#d8f7a6', 1.3, .85), { w: 2, color: GREEN }); };
  kit.part('leaf', -14, -35, 28, 39, blade(false));
  kit.part('leaf_back', -14, -35, 28, 39, blade(true));

  // ---- the arm. The Melon-pult's own stalk, and at its end the cup with the berry in it.
  kit.use('stalk', 'Melonpult_stalk');
  // Origin of both: the middle of the berry. The cup is open towards the top.
  const sepal = (x, y, r, len) => { const l = leaf(len, 6, { x, y, turn: r, fat: .5 }); return ink(l.path, lin([[0, '#a3d864'], [1, '#3f8c38']]), line(l.rib, '#dcf8a8', 1, .8), { w: 1.7, color: GREEN }); };
  kit.part('cup_back', -28, -20, 56, 44, sepal(-3, 13, -58, 23) + sepal(3, 13, 58, 23) + sepal(0, 13, 0, 21));
  kit.part('cup', -24, -20, 48, 42, sepal(-2, 14.4, -36, 22) + sepal(2, 14.4, 36, 22) + ink(ell(0, 14.4, 6.4, 4.4), lin([[0, '#8fcf58'], [1, '#3c8636']]), '', { w: 1.7, color: GREEN }));
  // The berry is also the projectile: its middle is the middle of the image.
  kit.part('berry', 0, 0, 34, 34, ink(ell(17, 17, 13.4, 13), rad([[0, '#9a63d6'], [.42, '#57308c'], [.82, '#2c1450'], [1, '#1a0a30']], .36, .3, .78), soft(ell(12.2, 10.8, 4, 2.6), '#ffffff', .9, .95) + soft('M9 25C14 30 22 29 26 22C24 28 15 31 9 25Z', '#b985ee', 1, .8), { w: 2, color: DARK }));
  await kit.renderParts();

  // ---- animation: the berry leaves on frame 12 of anim_shooting, a new one grows from frame 27 on
  const IDLE = 31, SHOOT = 38, RELEASE = 12, GROW = 27;
  const { track, body: lean } = melonMotion(), melonStalk = track('Melonpult_stalk'), basket = track('Cabbagepult_basket');
  const body = lean;
  // The stalk of the melon is fastened a little further left and lower than her collar.
  const stalk = (a, f) => chain(M.move(0, -3), melonStalk(a, f));
  const cup = (a, f) => { const m = basket(a, f), [x, y] = apply(m, 30, 14); return chain(M.move(x, y - 3), M.about(0, 0, { r: Math.atan2(m[1], m[0]) * 180 / Math.PI }), M.move(0, -7)); };
  const grown = (a, f) => a !== 'anim_shooting' || f <= RELEASE ? 1 : f < GROW ? 0 : keys([[GROW, .15], [SHOOT - 4, 1.08], [SHOOT - 1, 1]], f);
  const held = (a, f) => { const g = grown(a, f) || 1; return chain(cup(a, f), M.about(0, 13, { sx: g, sy: g }), M.move(-17, -17)); };
  const show = (part, m) => (a, f) => a === 'anim_blink' ? null : { part, m: m(a, f) };
  const sway = (a, f) => a === 'anim_shooting' ? keys([[0, 0], [7, 9], [13, -11], [19, 5], [28, 0]], f) : 2.6 * wave(f, IDLE, .1);
  const foot = (part, x, y, r, s) => (a, f) => a === 'anim_blink' ? null : { part, m: chain(M.move(x, y), M.about(0, 0, { r: r + Math.sign(r) * sway(a, f), sx: s * Math.sign(r), sy: s })) };
  const HEAVY = f => f >= 5 && f < 12;
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 3]], [
    ['Belladonna_backleaf0', foot('leaf_back', 22, 72, -56, .8)],
    ['Belladonna_backleaf1', foot('leaf_back', 60, 72, 56, .8)],
    ['Belladonna_cup_back', show('cup_back', cup)],
    ['Belladonna_berry', (a, f) => a === 'anim_blink' || !grown(a, f) ? null : { part: 'berry', m: held(a, f) }],
    ['Belladonna_cup', show('cup', cup)],
    ['Belladonna_stalk', show('stalk', stalk)],
    ['anim_face', show('body', body)],
    ['Belladonna_eyes', show('eyes', body)],
    // She narrows her eyes while she takes aim.
    ['Belladonna_aim', (a, f) => a === 'anim_shooting' && HEAVY(f) ? { part: 'blink1', m: body(a, f) } : null],
    ['Belladonna_blink', (a, f) => a === 'anim_blink' ? { part: f === 1 ? 'blink2' : 'blink1', m: body('anim_idle', 0) } : null],
    ['Belladonna_mouth', show('mouth', body)],
    ['Belladonna_collar', show('collar', body)],
    ['Belladonna_flower', (a, f) => a === 'anim_blink' ? null : { part: 'flower', m: chain(body(a, f), M.move(56, 38), M.about(0, 0, { r: 20 + sway(a, f) * 1.4 })) }],
    ['Belladonna_leaf0', foot('leaf', 21, 76, -78, .74)],
    ['Belladonna_leaf1', foot('leaf', 62, 76, 78, .7)],
  ]);
  const o = held('anim_shooting', RELEASE), [x, y] = apply(o, 17, 17);
  console.log(`release: the middle of the berry is at (${x.toFixed(1)}, ${y.toFixed(1)}), turned by ${Math.atan2(o[1], o[0]).toFixed(2)}`);

  // ---- the berry bursting; origin: the middle of the hit
  const fx = new Kit('BelladonnaBurst');
  const splash = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, r = i % 2 ? 17 : [36, 27, 32, 24][(i / 2) % 4]; return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r]; });
  const blot = 'M' + splash.map((p, i) => { const n = splash[(i + 1) % splash.length]; return `${i ? '' : ((p[0] + splash[splash.length - 1][0]) / 2).toFixed(1) + ' ' + ((p[1] + splash[splash.length - 1][1]) / 2).toFixed(1)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + n[0]) / 2).toFixed(1)} ${((p[1] + n[1]) / 2).toFixed(1)}`; }).join('') + 'Z';
  fx.part('blot', 5, 5, 90, 90, ink(blot, rad([[0, '#d79bff'], [.4, '#8f48c9'], [1, '#4a2178']], .45, .42, .6), soft(ell(43, 41, 6, 3.6), '#ffffff', 1.6, .9), { w: 2, color: DARK }));
  fx.part('drop', 0, 0, 20, 26, ink('M10 2.4C11.4 9 17 12.4 17 17.6C17 21.6 14 24 10 24C6 24 3 21.6 3 17.6C3 12.4 8.6 9 10 2.4Z', lin([[0, '#b36fe8'], [1, '#5a2b90']]), soft(ell(7.6, 17, 1.7, 2.6), '#ffffff', .6, .9), { w: 1.5, color: DARK }));
  fx.part('skin', 0, 0, 24, 18, ink('M3 12C5 4 15 1.6 21 6C18 8 17 10 18 14C12 11.4 8 12.4 3 12Z', lin([[0, '#5d3492'], [1, '#22103c']]), '', { w: 1.6, color: DARK }));
  const gas = rad([[0, '#d9ff8a', .85], [.55, '#8fd23f', .5], [1, '#5fae22', 0]]);
  fx.part('gas', 0, 0, 60, 60, `<defs>${gas.def}</defs><circle cx="30" cy="30" r="29" fill="${gas.ref}"/>`);
  await fx.renderParts();
  const N = 22, size = { blot: [50, 50], drop: [10, 13], skin: [12, 9], gas: [30, 30] }, Q = rnd(1201);
  const place = (part, px, py, s, r, al = 1) => ({ part, m: chain(M.move(px, py), M.about(0, 0, { sx: s, sy: s, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  fx.write(24, [['anim_idle', N]], [
    ...[[-13, -4, 1], [12, -8, 3], [0, 6, 0]].map(([gx, gy, d], i) => [`BelladonnaBurst_gas${i}`, (a, f) => { const t = (f - d) / (N - 1 - d); return t < 0 ? null : place('gas', gx * (1 + t), gy - 16 * t, .5 + .9 * t, 0, .9 * Math.sin(Math.PI * Math.min(1, .15 + t * .85))); }]),
    ['BelladonnaBurst_blot', (a, f) => f < 9 ? place('blot', 0, 0, keys([[0, .3], [2, .82], [8, .9]], f), 20, keys([[0, 1], [4, 1], [8, 0]], f)) : null],
    ...Array.from({ length: 9 }, (_, i) => { const g = -Math.PI * (.02 + .96 * (i + Q() * .6) / 9), v = 90 + Q() * 90, s = .42 + Q() * .45; return [`BelladonnaBurst_drop${i}`, (a, f) => { const t = f / 24 + .03, vx = Math.cos(g) * v, vy = Math.sin(g) * v; return { part: 'drop', m: chain(M.move(vx * t, vy * t + 400 * t * t), M.about(0, 0, { sx: s, sy: s, r: Math.atan2(vy + 800 * t, vx) * 57.3 - 90 }), M.move(-10, -13)), a: keys([[0, 1], [9, 1], [14, 0]], f) }; }]; }),
    ...[[-105, -120, 22], [115, -105, -25], [20, -170, 18]].map(([vx, vy, sp], i) => [`BelladonnaBurst_skin${i}`, (a, f) => { const t = f / 24 + .03; return place('skin', vx * t, vy * t + 420 * t * t, .72, i * 100 + sp * f, keys([[0, 1], [10, 1], [15, 0]], f)); }]),
  ]);

  // ---- bubbles over a poisoned zombie; origin: its head. One set every half second, so they overlap.
  const bub = new Kit('PoisonBubbles');
  bub.part('bubble', 0, 0, 20, 20, ink(ell(10, 10, 7.6), rad([[0, '#f0ffc4', .55], [.6, '#9be04a', .75], [1, '#4f9a1c', .95]], .4, .36, .7), soft(ell(7.4, 6.8, 2.1, 1.5), '#ffffff', .4, 1), { w: 1.4, color: '#2c5a10' }));
  bub.part('pop', 0, 0, 24, 24, [0, 60, 120, 180, 240, 300].map(d => { const c = Math.cos(d / 57.3), s = Math.sin(d / 57.3); return line(`M${(12 + c * 5).toFixed(1)} ${(12 + s * 5).toFixed(1)}L${(12 + c * 9).toFixed(1)} ${(12 + s * 9).toFixed(1)}`, '#4f9a1c', 2) + line(`M${(12 + c * 5).toFixed(1)} ${(12 + s * 5).toFixed(1)}L${(12 + c * 9).toFixed(1)} ${(12 + s * 9).toFixed(1)}`, '#d9ff8a', 1); }).join(''));
  await bub.renderParts();
  const K = 20;
  bub.write(24, [['anim_idle', K]], [[-11, 4, 0, .62, 26], [8, 0, 3, .8, 32], [0, 8, 7, .5, 24]].flatMap(([bx, by, d, s, h], i) => {
    const end = Math.min(K - 3, d + 13), pos = f => { const t = (f - d) / (end - d); return [bx + 3 * Math.sin(t * 5 + i * 2), by - h * t]; };
    return [[`PoisonBubbles_bubble${i}`, (a, f) => { if (f < d || f >= end) return null; const g = s * keys([[0, .3], [4, 1], [13, 1.12]], f - d); return { part: 'bubble', m: chain(M.move(...pos(f)), M.about(0, 0, { sx: g, sy: g }), M.move(-10, -10)) }; }],
      [`PoisonBubbles_pop${i}`, (a, f) => { if (f < end || f > end + 2) return null; const g = s * (.8 + .25 * (f - end)); return { part: 'pop', m: chain(M.move(...pos(end)), M.about(0, 0, { sx: g, sy: g }), M.move(-12, -12)), a: 1 - .35 * (f - end) }; }]];
  }));
  console.log('built Belladonna, BelladonnaBurst and PoisonBubbles');
})().catch(e => { console.error(e); process.exit(1); });
