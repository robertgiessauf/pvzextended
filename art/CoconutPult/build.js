// Coconut-pult: puts Coconutpult_body.png on the motion of the original Melon-pult, with its stalk, basket and leaves.
// The coconut and the eyelids are made from the same image, so they always match it.
// Also builds CoconutBurst (the shell breaking on a zombie).
// Run: node art/CoconutPult/build.js
const fs = require('fs');
const { Kit, M, chain, keys, lin, ink, soft, line, ell, IMG } = require('../tools/plantkit');
const { decode, encode } = require('../tools/render');
const { apply, melonMotion } = require('../tools/pult');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BODY = 'Coconutpult_body', EDGE = '#1c1206', DARK = '#3a2300';

// ---- the husk: the body image without its face and outline. Every row gets its own brown, which keeps the fibres.
const face = decode(fs.readFileSync(`${IMG}${BODY}.png`)), { w: W, h: H } = face;
const pixel = (x, y) => [...face.px.slice((y * W + x) * 4, (y * W + x) * 4 + 4)];
const isBrown = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const p = pixel(x, y); return p[3] > 250 && p[0] > 70 && p[0] < 115 && p[0] > p[1] + 24 && p[2] < 12; };
// The pixels next to the face and the outline are blended with them, so they do not count either.
const isHusk = (x, y) => [-2, -1, 0, 1, 2].every(d => isBrown(x + d, y)) && isBrown(x, y - 1) && isBrown(x, y + 1);
const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => isHusk(x, y) ? pixel(x, y) : null));
const husk = { w: W, h: H, px: Buffer.alloc(W * H * 4) };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  // The nearest husk pixel in the same row, or in the nearest row that has one.
  let best = null, dist = 1e9;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (rows[j][i]) { const d = Math.abs(j - y) * 60 + Math.abs(i - x); if (d < dist) { dist = d; best = rows[j][i]; } }
  husk.px.set([best[0], best[1], best[2], 255], (y * W + x) * 4);
}
const huskUrl = 'data:image/png;base64,' + encode(husk).toString('base64');
const fibre = (x, y, w, h) => `<image href="${huskUrl}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const pores = (x, y, s = 1) => [[-3.6, -1.6], [3.4, -2], [.2, 3]].map(([u, v]) => `<path d="${ell(x + u * s, y + v * s, 1.9 * s, 1.6 * s)}" fill="${EDGE}"/>`).join('');

(async () => {
  const kit = new Kit('CoconutPult');
  // Parts of the body share its coordinates: (0, 0) is its top-left corner.
  kit.use('face', BODY);
  kit.use('stalk', 'Melonpult_stalk');
  kit.use('basket', 'Cabbagepult_basket');
  kit.use('basket_front', 'Cabbagepult_basket_overlay');
  for (const n of ['frontleaf', 'frontleaf_righttip', 'frontleaf_lefttip']) kit.use(n, 'PeaShooter_' + n);
  // The outline of the image is cut off on its right side, so a dark edge shows from behind it there.
  kit.part('rim', -4, -4, 60, 52, `<path d="${ell(25.7, 21.2, 25.1, 20.9)}" fill="${EDGE}"/>`);
  const EYES = [[4.4, 16.6, 13, 12.6], [30.8, 10.6, 9.6, 9.6]];    // x, y, width, height; the brows stay visible
  const lids = closed => EYES.map(([x, y, w, h], i) => { const id = 'e' + i + closed, low = y + h * (closed ? .72 : .5);
    return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${closed ? h : h * .5}"/></clipPath><g clip-path="url(#${id})">${fibre(0, 0, W, H)}</g>` + line(i ? `M${x + 1.4} ${low + .9}L${x + w - 1.8} ${low - .9}` : `M${x + 2} ${low - .9}L${x + w - 2} ${low + .9}`, EDGE, 1.5); }).join('');
  kit.part('blink1', 0, 0, 50, 43, lids(0));
  kit.part('blink2', 0, 0, 50, 43, lids(1));
  // The coconut (also the projectile); its middle is the middle of the image.
  const nut = ell(25, 25, 20.4, 19.4);
  kit.part('coconut', 0, 0, 50, 50, ink(nut, '#633d00', fibre(4, 4.6, 42, 41) + pores(25, 16.5, 1.05), { w: 1.6, color: EDGE }));
  await kit.renderParts();

  // ---- animation: the coconut leaves on frame 12 of anim_shooting, a new one grows from frame 28 on
  const IDLE = 31, SHOOT = 38, RELEASE = 12, GROW = 28, UP = -3;    // UP: the coconut is taller than the melon's body
  const { track, body: lean } = melonMotion(), move = M.move(0, UP);
  const body = (a, f) => chain(lean(a, f), M.move(16, 26));
  const raised = name => { const t = track(name); return (a, f) => chain(move, t(a, f)); };
  const basket = raised('Cabbagepult_basket'), stalk = raised('Melonpult_stalk');
  const grown = (a, f) => a !== 'anim_shooting' || f <= RELEASE ? 1 : f < GROW ? 0 : keys([[GROW, .15], [SHOOT - 4, 1.06], [SHOOT - 1, 1]], f);
  const coconut = (a, f) => { const m = basket(a, f), g = grown(a, f) || 1; return chain(M.move(...apply(m, 30, 17)), M.about(0, 0, { r: Math.atan2(m[1], m[0]) * 180 / Math.PI }), M.move(0, -11), M.about(0, 12, { sx: g, sy: g }), M.move(-25, -25)); };
  const show = (part, m) => (a, f) => a === 'anim_blink' ? null : { part, m: m(a, f) };
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 3]], [
    ['CoconutPult_backleaf_right', show('frontleaf_righttip', track('frontleaf_right_tip'))],
    ['CoconutPult_backleaf_left', show('frontleaf_lefttip', track('frontleaf_tip_left'))],
    ['CoconutPult_basket', show('basket', basket)],
    ['CoconutPult_coconut', (a, f) => a === 'anim_blink' || !grown(a, f) ? null : { part: 'coconut', m: coconut(a, f) }],
    ['CoconutPult_basket_front', show('basket_front', basket)],
    ['CoconutPult_stalk', show('stalk', stalk)],
    ['CoconutPult_rim', show('rim', body)],
    ['anim_face', show('face', body)],
    ['CoconutPult_blink', (a, f) => a === 'anim_blink' ? { part: f === 1 ? 'blink2' : 'blink1', m: body('anim_idle', 0) } : null],
    ['CoconutPult_frontleaf', show('frontleaf', track('frontleaf', true))],
    ['CoconutPult_frontleaf_right', show('frontleaf_righttip', track('frontleaf_right_tip', true))],
    ['CoconutPult_frontleaf_left', show('frontleaf_lefttip', track('frontleaf_tip_left', true))],
  ]);
  const out = coconut('anim_shooting', RELEASE), [x, y] = apply(out, 25, 25);
  console.log(`release: the middle of the coconut is at (${x.toFixed(1)}, ${y.toFixed(1)}), turned by ${Math.atan2(out[1], out[0]).toFixed(2)}`);

  // ---- the coconut breaking open; its origin is the centre of the hit
  const fx = new Kit('CoconutBurst');
  const star = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = i % 2 ? 22 : [44, 36, 41][i % 3]; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }).join('L');
  fx.part('star', 0, 0, 100, 100, soft(`M${star}Z`, '#fff2c0', 3, .9) + `<path d="M${star}Z" fill="#ffffff" opacity=".95"/>`);
  const thin = { w: 1.5, color: EDGE }, bare = { w: 0 };
  const shell = (d, y, inside) => ink(d, '#633d00', fibre(2, 1, 36, 30) + inside, thin) + ink(ell(20, y, 16, 6.6), '#f7f6ee', '', thin) + ink(ell(20, y + .2, 11.6, 4.2), lin([[0, '#c3cdca'], [1, '#e9eeea']]), '', bare);
  fx.part('half_a', 0, 0, 40, 32, shell('M4 11C3 23 10 29.6 20 29.6C30 29.6 37 23 36 11Z', 11, ''));
  fx.part('half_b', 0, 0, 40, 32, shell('M4 21C3 9 10 2.4 20 2.4C30 2.4 37 9 36 21Z', 21, pores(20, 9.4, .9)));
  fx.part('milk', 0, 0, 20, 26, ink('M10 2.4C11.4 9 17 12.4 17 17.6C17 21.6 14 24 10 24C6 24 3 21.6 3 17.6C3 12.4 8.6 9 10 2.4Z', '#f4f8f8', '', { w: 1.3, color: '#6f7f8c' }));
  fx.part('chip', 0, 0, 18, 14, ink('M2.4 9L6 2.6L15 4L13 11.6Z', '#633d00', line('M3 9.6L13 11.4', DARK, 2) + line('M5.4 5L7 3.4L14.4 4.6', '#f7f6ee', 2.2), { w: 1.3, color: EDGE }));
  await fx.renderParts();
  const N = 20, size = { star: [50, 50], half_a: [20, 16], half_b: [20, 16], milk: [10, 13], chip: [9, 7] };
  const place = (part, x, y, s, r, al = 1) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy: s, r }), M.move(-size[part][0], -size[part][1])), a: Math.max(0, Math.min(1, al)) });
  const fly = (part, vx, vy, spin, s, r0 = 0) => (a, f) => { const t = f / 24 + .06, x = vx * t, y = vy * t + 420 * t * t; return place(part, x, y, s * keys([[0, .9], [2, 1]], f), r0 + spin * f, keys([[0, 1], [12, 1], [19, 0]], f)); };
  const Q = rnd(733), drops = Array.from({ length: 9 }, (_, i) => { const g = -Math.PI * (.06 + .88 * (i + Q() * .6) / 9), v = 110 + Q() * 90; return [Math.cos(g) * v, Math.sin(g) * v, .5 + Q() * .5]; });
  fx.write(24, [['anim_idle', N]], [
    ['CoconutBurst_star', (a, f) => f < 5 ? place('star', 0, 0, keys([[0, .55], [1, .95], [4, 1.1]], f), f * 9, keys([[0, 1], [2, .9], [4, 0]], f)) : null],
    ...drops.map(([vx, vy, s], i) => [`CoconutBurst_milk${i}`, (a, f) => { const t = f / 24 + .03, o = fly('milk', vx, vy, 0, s)(a, f); o.m = chain(M.move(vx * t, vy * t + 420 * t * t), M.about(0, 0, { sx: s, sy: s, r: Math.atan2(vy + 840 * t, vx) * 57.3 - 90 }), M.move(-10, -13)); return o; }]),
    ...[[-120, -70, 21, .8], [130, -120, -26, .9], [60, -170, 30, .7], [-70, -160, -24, .75]].map(([vx, vy, sp, s], i) => [`CoconutBurst_chip${i}`, fly('chip', vx, vy, sp, s, i * 80)]),
    ['CoconutBurst_half_a', fly('half_a', -120, -95, -9, .95, 78)],
    ['CoconutBurst_half_b', fly('half_b', 120, -125, 9, .95, 98)],
  ]);
  console.log('built CoconutPult and CoconutBurst');
})().catch(e => { console.error(e); process.exit(1); });
