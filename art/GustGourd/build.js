// Gust Gourd: draws the sprites and builds GustGourd.reanim plus GustWind (the gust that blows down the lane).
// Run: node art/GustGourd/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { leaf } = require('../tools/pult');
const DARK = '#2b2208', GREEN = '#12280f';

(async () => {
  const kit = new Kit('GustGourd');
  // ---- leaves at the foot, and the curly stem. Origins: where they grow from the gourd, pointing up.
  const blade = (len, w, bow, dark) => { const l = leaf(len, w, { bow, fat: .5 }), v = leaf(len, w * .45, { bow, fat: .5 });
    return ink(l.path, dark ? lin([[0, '#2f7a34'], [1, '#174a22']]) : lin([[0, '#8fd45c'], [.6, '#4aa03f'], [1, '#2b7433']]), soft(v.path, dark ? '#6cb657' : '#d0f59a', 2, .5) + line(l.rib, dark ? '#7cc463' : '#d8f7a6', 1.3, .85), { w: 2, color: GREEN }); };
  kit.part('leaf', -14, -34, 28, 38, blade(29, 9.6, 3, false));
  kit.part('leaf_back', -14, -34, 28, 38, blade(29, 9.6, 3, true));
  const curl = 'M0 2C-1 -5 -2 -9 1 -13C5 -18.4 13.4 -17.4 13.6 -11.4C13.8 -7 7.8 -6 7.4 -9.8';
  kit.part('stem', -8, -23, 28, 30, line(curl, GREEN, 7.4) + line(curl, '#4f9a3c', 4) + line(curl.replace('M0 2', 'M-.8 1.4'), '#a9dd72', 1.3, .8));

  // ---- the gourd: a small head on a big round belly, yellow above and striped green below
  const shape = 'M40 13.4C47.4 13 51.4 17.6 51 23.4C50.6 28.4 53 30.4 57 33C66 38 71 46.4 70.4 56C69.4 70.4 57.4 78.4 40.6 78.4C23.8 78.4 11.6 70.4 10.6 56C10 46.4 15 38 24 33C28 30.4 30 28.4 29.6 23.4C29.2 17.6 33 13.8 40 13.4Z';
  const rind = 'M4 64C9 60.4 11 66 15.4 64.6C19.6 63.2 20 69 25 67.8C29.6 66.6 31 71.6 36 70.2C40.6 69 43 72 47.6 70C52 68 54.4 70 58 66.8C61.6 63.6 64 66 67.4 62.4C70 59.6 73 61.4 76 58.6L78 84L4 84Z';
  const stripes = ['M16.4 67C19 71 21.6 73.8 25.4 76.6', 'M28.4 70.4C29.8 73.4 31 75.4 32.8 78', 'M42 72C42 74.4 42 76 41.8 78.4', 'M54.4 70.2C53.6 73 52.4 75.2 50.6 77.6', 'M65.6 65.4C64 69.4 61.4 72.6 58 75.4'].map(d => line(d, '#f4f0b4', 2.3, .9)).join('');
  const ribs = ['M33.6 27C24 36 20.6 48 23.4 63', 'M47.6 27C58.4 36 62.6 47 59.6 62'].map(d => line(d, '#c97a10', 1.6, .38)).join('');
  kit.part('body', 4, 7, 74, 77, ink(shape, rad([[0, '#fff08a'], [.42, '#ffcf3d'], [.8, '#f2a01e'], [1, '#c97412']], .38, .42, .66),
    ribs + `<path d="${rind}" fill="#3f9440"/>` + line(rind, '#1d5a2b', 1.5, .85) + stripes
    + soft('M62 26C76 42 76 66 52 78L84 82L84 26Z', '#6b3506', 4.4, .42) + soft('M8 68C26 80 56 80 72 66L74 88L6 88Z', '#0c2c17', 3, .5)
    + soft(ell(37.4, 20, 4, 3), '#fffbd8', 1.8, .9) + soft(ell(23.6, 45, 4.4, 7), '#fffbd8', 2.8, .75), { w: 2.4, color: DARK }));
  // The collar the stem grows from.
  kit.part('cap', 27, 8, 28, 14, ink('M30.6 17.6C31 12.6 35 10.6 40.4 10.6C46 10.6 50 12.6 50.4 17.6C47.6 16 46.4 19 43.6 17.4C41.4 16.2 39.6 19.4 37.2 17.4C34.6 15.6 33.4 18.8 30.6 17.6Z', lin([[0, '#7cc455'], [1, '#37833a']]), '', { w: 1.9, color: GREEN }));

  // ---- face. It looks to the right, where the zombies come from.
  const white = (x, y, rx, ry) => ink(ell(x, y, rx, ry), rad([[0, '#ffffff'], [.75, '#fffdf4'], [1, '#e2d3b0']], .45, .42, .7), '', { w: 1.9, color: DARK });
  kit.part('eyes', 26, 34, 42, 22, white(37.6, 45, 6.8, 7.8) + white(54.6, 44.4, 6.2, 7.4));
  kit.part('pupils', 34, 38, 32, 14, [[40, 45.4], [56.6, 44.8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.9" ry="3.4" fill="#1c1204"/><circle cx="${x + .9}" cy="${y - 1.3}" r="1" fill="#fff"/>`).join(''));
  const lid = (x, y, rx, ry) => ink(ell(x, y, rx, ry), lin([[0, '#ffd348'], [1, '#f0a322']]), line(`M${x - rx} ${y + 1}C${x - 3} ${y + 4.4} ${x + 3} ${y + 4.4} ${x + rx} ${y + 1}`, DARK, 1.9), { w: 1.9, color: DARK });
  kit.part('eyes_shut', 26, 34, 42, 22, lid(37.6, 45, 6.8, 7.8) + lid(54.6, 44.4, 6.2, 7.4));
  // Squeezed shut with the effort of blowing.
  kit.part('eyes_squeeze', 26, 34, 42, 22, line('M32 40.6L42.6 45.2L32.6 48.8', DARK, 2.5) + line('M60.6 40L50.6 44.8L60 48.2', DARK, 2.5));
  kit.part('smile', 36, 54, 28, 12, line('M41.4 58.6C44.6 62 52.6 62 56.6 57.8', DARK, 2.3) + line('M40 57.4L42.4 59.6M55.4 58.8L58 56.6', DARK, 1.8));
  // Lips pressed together while it holds its breath.
  kit.part('hold', 42, 53, 18, 13, line('M46.6 59.6C48.4 58 50 60.8 51.4 59.4C52.8 58 54.2 60.6 56 59', DARK, 2.3) + line('M46 57.2L46.8 61.8M56.6 56.6L56.2 61.4', DARK, 1.6));
  // Blowing: the lips stick out to the right.
  kit.part('blow', 44, 49, 28, 22, ink('M47.4 58.8C50 55.6 54.6 55.4 58.4 54C61 53 64.4 53.4 64.4 59.4C64.4 65.4 61 66.2 58.4 65.2C54.6 63.8 50 63 47.4 58.8Z', lin([[0, '#ffc659'], [1, '#ea9030']]), soft('M47 61C54 64 58 65 65 63L65 70L47 70Z', '#8a3c08', 1.8, .45), { w: 0 })
    + line('M49.6 56.8C52.6 55.6 55.4 55.2 58.4 54M49.6 61.4C52.6 63 55.4 64 58.4 65.2', DARK, 1.9) + ink(ell(61.6, 59.6, 4.7, 6.4), '#ff9a4a', soft(ell(60.4, 56, 2.4, 1.6), '#ffe2b0', .8, .9), { w: 1.9, color: DARK }) + ink(ell(62.4, 59.8, 2.5, 3.9), '#4a1610', '', { w: 1.2, color: DARK }));
  // A cheek full of air; it grows out of nothing, so it has no outline above.
  const cheek = (x, y, r, rim) => ink(ell(x, y, r, r * .92), rad([[0, '#ffe7a0'], [.5, '#ffb75a'], [1, '#ee8530']], .4, .34, .75), soft(ell(x - r * .3, y - r * .4, r * .32, r * .22), '#ffffff', 1.1, .95) + soft(ell(x + r * .1, y + r * .2, r * .5, r * .4), '#ff6f4a', 2.4, .5), { w: 0 }) + line(rim(x, y, r), DARK, 1.9);
  kit.part('cheek_left', 23, 48, 24, 23, cheek(35, 59, 9.4, (x, y, r) => `M${x - r * .84} ${y - r * .4}C${x - r * 1.2} ${y + r * .3} ${x - r * .6} ${y + r * .94} ${x} ${y + r * .93}C${x + r * .4} ${y + r * .92} ${x + r * .7} ${y + r * .74} ${x + r * .86} ${y + r * .44}`));
  kit.part('cheek_right', 55, 47, 23, 23, cheek(66, 58, 8.6, (x, y, r) => `M${x + r * .1} ${y - r * .92}C${x + r * .7} ${y - r * .9} ${x + r} ${y - r * .4} ${x + r} ${y}C${x + r} ${y + r * .55} ${x + r * .55} ${y + r * .92} ${x} ${y + r * .92}C${x - r * .4} ${y + r * .92} ${x - r * .7} ${y + r * .74} ${x - r * .84} ${y + r * .44}`));
  // Air that it breathes in, drawn to the mouth.
  kit.part('breath', -1, -4, 24, 8, line('M2 0C7 -2 13 1.6 20 0', '#7fb6d6', 3.6, .55) + line('M2 0C7 -2 13 1.6 20 0', '#ffffff', 2, 1));
  await kit.renderParts();

  // ---- animation. anim_idle: slow breathing. anim_shooting: a deep breath, the gust leaves on frame 24 at 24 fps.
  const IDLE = 30, SHOOT = 50, RELEASE = 24;
  const pose = (a, f) => {
    if (a === 'anim_shooting') {
      const held = f >= 14 && f < RELEASE ? (f % 2 ? 1 : -1) * keys([[14, .2], [23, 1.1]], f) : 0, puffing = f >= RELEASE && f < 40 ? (f % 2 ? .5 : -.5) : 0;
      return { sx: keys([[0, 1], [14, 1.13], [22, 1.17], [25, 1.02], [36, .95], [43, 1.02], [49, 1]], f), sy: keys([[0, 1], [5, .97], [14, 1.05], [22, 1.07], [25, .93], [36, .96], [43, 1.02], [49, 1]], f),
        k: keys([[0, 0], [14, -.1], [22, -.15], [25, .2], [37, .15], [44, -.02], [49, 0]], f), dx: held + puffing, stem: keys([[0, 0], [14, -14], [22, -18], [26, 34], [37, 22], [43, -8], [49, 0]], f) + puffing * 6, leaf: keys([[0, 0], [16, 9], [22, 11], [26, -12], [37, -7], [49, 0]], f),
        cheek: keys([[0, 0], [6, .25], [16, .95], [22, 1.12], [26, .82], [36, .5], [41, 0]], f), look: 0, breath: f >= 2 && f < 17 ? (f - 2) / 15 : -1,
        eyes: f >= RELEASE - 1 && f < 40 ? 'squeeze' : 'open', mouth: f < 5 || f >= 41 ? 'smile' : f < RELEASE ? 'hold' : 'blow' };
    }
    const s = wave(f, IDLE);
    return { sx: 1 + .018 * s, sy: 1 - .016 * s, k: .015 * wave(f, IDLE, .25), dx: 0, stem: 4 * wave(f, IDLE, -.1), leaf: 2.6 * wave(f, IDLE, .1), cheek: 0, look: keys([[0, 0], [9, 0], [12, -2.6], [19, -2.6], [22, 0], [IDLE - 1, 0]], f), breath: -1, eyes: 'open', mouth: 'smile' };
  };
  const body = p => chain(M.move(p.dx, 0), M.about(40.6, 78, { sx: p.sx, sy: p.sy, k: p.k }));
  const lay = (part, m, cond = () => true) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p) } : null; };
  const foot = (part, x, y, r, s) => lay(part, p => chain(M.move(x, y), M.about(0, 0, { r: r + Math.sign(r) * p.leaf, sx: s * Math.sign(r), sy: s })));
  const puff = (part, x, y) => lay(part, p => chain(body(p), M.about(x, y, { sx: p.cheek, sy: p.cheek })), p => p.cheek > .3);
  const breath = i => (a, f) => { if (a !== 'anim_shooting') return null; const p = pose(a, f), t = p.breath < 0 ? -1 : p.breath * 1.7 - i * .23; if (t <= 0 || t >= 1) return null;
    const r = [-26, 24, -2][i], from = 40 * (1 - t); return { part: 'breath', m: chain(M.move(54, 59), M.about(0, 0, { r, sx: .5 + .5 * (1 - t), sy: 1 }), M.move(4 + from, 0)), a: Math.sin(Math.PI * t) }; };
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 4]], [
    ['GustGourd_backleaf0', foot('leaf_back', 20, 74, -58, .86)],
    ['GustGourd_backleaf1', foot('leaf_back', 61, 74, 58, .82)],
    ['GustGourd_stem', lay('stem', p => chain(body(p), M.move(40, 13), M.about(0, 0, { r: p.stem })))],
    ['anim_face', lay('body', body)],
    ['GustGourd_cap', lay('cap', body)],
    ['anim_eyes', lay('eyes', body, p => p.eyes === 'open')],
    ['anim_eyes_pupils', lay('pupils', p => chain(body(p), M.move(p.look, 0)), p => p.eyes === 'open')],
    ['GustGourd_squeeze', lay('eyes_squeeze', body, p => p.eyes === 'squeeze')],
    ['GustGourd_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['GustGourd_smile', lay('smile', body, p => p.mouth === 'smile')],
    ['GustGourd_cheek_left', puff('cheek_left', 38, 59)],
    ['GustGourd_cheek_right', puff('cheek_right', 63, 58)],
    ['GustGourd_hold', lay('hold', body, p => p.mouth === 'hold')],
    ['GustGourd_blow', lay('blow', body, p => p.mouth === 'blow')],
    ['GustGourd_leaf0', foot('leaf', 18, 79, -78, .74)],
    ['GustGourd_leaf1', foot('leaf', 63, 79, 78, .7)],
    ...[0, 1, 2].map(i => [`GustGourd_breath${i}`, breath(i)]),
  ]);

  // ---- the gust; origin: the mouth. It crosses three squares (250 px) and dies away.
  const fx = new Kit('GustWind');
  const windline = (d, w) => line(d, '#5f9cc4', w + 2.4, .5) + line(d, '#f4fcff', w, 1);
  fx.part('swirl', -4, -27, 78, 38, windline('M2 4C18 7 34 5 48 1C62 -3 68 -11 62 -17C56 -22 47 -17 50 -11C52 -7 58 -8 58 -12', 3.2));
  fx.part('streak', -4, -8, 70, 16, windline('M2 1C18 -3 38 3 60 -1', 2.6));
  fx.part('puff', -20, -16, 40, 32, `<g opacity=".92">${soft(ell(0, 1, 13, 8.6), '#8fc3e2', 2.6, .8)}${soft(ell(-1, -.6, 10.6, 6.6), '#ffffff', 2, 1)}</g>`);
  const l = leaf(15, 4.8, { bow: 2, fat: .5 });
  fx.part('leaf', -8, -18, 18, 21, ink(l.path, lin([[0, '#a8df6c'], [1, '#4aa03f']]), line(l.rib, '#e2fbb4', 1, .9), { w: 1.6, color: GREEN }));
  await fx.renderParts();
  const N = 28, out = t => 1 - (1 - t) * (1 - t), fly = (d, n, fn) => (a, f) => { const t = (f - d) / n; return t < 0 || t > 1 ? null : fn(t); };
  const fade = t => keys([[0, 0], [.12, 1], [.6, 1], [1, 0]], t);
  fx.write(24, [['anim_idle', N]], [
    ...[[0, 0, .9], [2, -9, .7], [5, 9, .8]].map(([d, y, s], i) => [`GustWind_puff${i}`, fly(d, 19, t => ({ part: 'puff', m: chain(M.move(8 + 215 * out(t), y * (1 + 2 * t)), M.about(0, 0, { sx: s * (.6 + 1.5 * t), sy: s * (.6 + 1.3 * t) })), a: .8 * fade(t) }))]),
    ...[[0, -5, 1], [3, 14, .8], [6, -21, .85], [9, 3, .9]].map(([d, y, s], i) => [`GustWind_streak${i}`, fly(d, 17, t => ({ part: 'streak', m: chain(M.move(205 * out(t), y * (.3 + .9 * out(t))), M.about(0, 0, { sx: s * keys([[0, .3], [.3, 1.15], [1, .8]], t), sy: s })), a: fade(t) }))]),
    ...[[1, -14, .8, 1], [4, 20, .74, -1], [8, -3, .92, 1]].map(([d, y, s, up], i) => [`GustWind_swirl${i}`, fly(d, 19, t => ({ part: 'swirl', m: chain(M.move(4 + 185 * out(t), y * (.3 + .9 * out(t))), M.about(0, 0, { sx: s * keys([[0, .35], [.35, 1], [1, 1.05]], t), sy: s * up * (.7 + .3 * t) })), a: fade(t) }))]),
    ...[[2, -20, 260], [6, 16, -320]].map(([d, y, r], i) => [`GustWind_leaf${i}`, fly(d, 21, t => ({ part: 'leaf', m: chain(M.move(6 + 235 * out(t), y * out(t) + 7 * Math.sin(t * 9 + i)), M.about(0, 0, { r: 60 + r * t, sx: .85, sy: .85 })), a: fade(t) }))]),
  ]);
  console.log('built GustGourd and GustWind');
})().catch(e => { console.error(e); process.exit(1); });
