// Coconut-pult: draws the sprites and builds CoconutPult.reanim plus CoconutBurst (the shell breaking on a zombie).
// Run: node art/CoconutPult/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const { arm, at, leaf } = require('../tools/pult');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const FIBRE = '#3a2210';

(async () => {
  const kit = new Kit('CoconutPult');
  // ---- the trunk: a pot-bellied palm stump with ragged bark rings
  const trunk = 'M28.4 38.6C19 43.6 11.4 54 11.4 64.6C11.4 75.8 23.6 80 41 80C58.4 80 70.6 75.8 70.6 64.6C70.6 54 63 43.6 53.6 38.6C48.6 36 33.4 36 28.4 38.6Z';
  const ring = (y, x0, x1, dip) => { const n = Math.round((x1 - x0) / 4.4), p = []; for (let i = 0; i <= n; i++) { const t = i / n, yy = y + Math.sin(t * Math.PI) * dip; p.push(`${(x0 + (x1 - x0) * t).toFixed(1)} ${(yy + (i % 2 ? 2.8 : 0)).toFixed(1)}`); } return 'M' + p.join('L'); };
  const bark = (y, x0, x1, dip) => line(ring(y + 1.7, x0, x1, dip), '#5d3517', 2.4, .6) + line(ring(y, x0, x1, dip), '#f3d2a0', 1.2, .85);
  kit.part('trunk', 6, 30, 70, 54, ink(trunk, lin([[0, '#a26c38'], [.28, '#dfb176'], [.6, '#bd8549'], [1, '#6f431c']], 0, 0, 1, 0),
    bark(41.6, 24, 58, 3.4) + bark(50.6, 13, 24.5, 1.6) + bark(50, 57.6, 69, 1.6) + bark(59.4, 8, 20.4, 1.4) + bark(59.2, 61.4, 74, 1.4) + bark(68, 8, 21, 1.4) + bark(68, 61, 74, 1.4) + bark(75.4, 14, 68, 2.4)
    + soft('M60 38C60 50 70 58 66 82L84 82L84 38Z', '#4c2a10', 4, .5) + soft('M12 76C28 81 54 81 70 76L70 88L10 88Z', '#4c2a10', 2.6, .5) + soft(ell(23.6, 58, 4, 8), '#fff0cf', 3, .55), { w: 2.3 }));
  // Leaves that lie on the ground around the trunk.
  const low = lin([[0, '#3f9434'], [.6, '#6fc044'], [1, '#b8e76c']], 0, 1, 0, 0);
  kit.part('base', -2, 58, 86, 30, [[-70, 30, 5, 32], [70, 30, -5, 50], [-102, 19, 3, 32], [102, 19, -3, 50]].map(([turn, len, bow, x]) => { const l = leaf(len, 6.4, { bow, turn, x, y: 77.6, teeth: 0 }); return ink(l.path, low, line(l.rib, '#e4ffb0', 1.2, .9), { w: 2 }); }).join(''));
  const eye = (x, y, r, px) => ink(ell(x, y, r, r * 1.08), rad([[0, '#ffffff'], [.72, '#fffdf4'], [1, '#d8cdb8']], .4, .38, .7), `<circle cx="${x + px}" cy="${y + .7}" r="${r * .48}" fill="#1a0e05"/><circle cx="${x + px + 1.1}" cy="${y - .6}" r="1.2" fill="#fff"/>`, { w: 1.8 });
  const brow = (a, b, c, d) => line(`M${a} ${b}L${c} ${d}`, FIBRE, 3);
  kit.part('eyes', 20, 42, 42, 24, eye(33, 56, 6, 1.2) + eye(49, 55.6, 6.6, .9) + brow(26, 47.4, 37, 50.4) + brow(44.4, 50, 56.4, 45.8));
  const lid = (x, y, r) => ink(ell(x, y, r, r * 1.08), lin([[0, '#d9ab70'], [1, '#b17a42']]), line(`M${x - r} ${y + 1.6}C${x - 2} ${y + 4.2} ${x + 2} ${y + 4.2} ${x + r} ${y + 1.6}`, FIBRE, 1.9), { w: 1.8 });
  kit.part('eyes_shut', 20, 42, 42, 24, lid(33, 56, 6) + lid(49, 55.6, 6.6) + brow(26, 48.4, 37, 50.8) + brow(44.4, 50.6, 56.4, 47));
  kit.part('smile', 28, 62, 30, 14, line('M33 67.5C37.5 72.4 46 72.4 52.6 66', FIBRE, 2.2) + line('M50.8 64.6C52.4 64.8 53.6 65.8 54 67.2', FIBRE, 1.7));
  // Teeth clenched while it pulls the coconut back.
  kit.part('strain', 28, 60, 30, 16, ink('M32.6 66.4C36 64.6 48 64.2 53 65.4C54.8 69 52.6 72.8 48.6 73C44 73.2 40 73.4 36.4 73C32.6 72.4 31 69.4 32.6 66.4Z', '#fffdf2', line('M31 69.2L55 68.6', FIBRE, 1.2) + ['37', '41', '45', '49'].map(x => line(`M${x} 63L${x} 75`, FIBRE, 1.1)).join(''), { w: 1.8 }));
  // ---- the arm: short palm rings that flare towards the top
  kit.part('ring', -12, -13, 24, 19, ink('M-6.6 2.6L-8.6 -6.4C-8.8 -8 -7.6 -8.8 -6 -9.2C-2 -10 2 -10 6 -9.2C7.6 -8.8 8.8 -8 8.6 -6.4L6.6 2.6C3 4.4 -3 4.4 -6.6 2.6Z', lin([[0, '#a8743f'], [.32, '#e0b378'], [.65, '#bd8549'], [1, '#75481f']], 0, 0, 1, 0), soft('M-9 -1C-3 2 3 2 9 -1L9 6L-9 6Z', '#4c2a10', 1.2, .6) + line('M-6.6 -7.2C-2 -8.2 2 -8.2 6.4 -7.2', '#f6dcae', 1.3, .8), { w: 2 }));
  // ---- palm fronds: a fan behind the coconut and a nest in front of it. Origin: the tip of the arm, opening upwards.
  const green = lin([[0, '#5fae35'], [.55, '#86cf48'], [1, '#c5ee78']], 0, 1, 0, 0), deep = lin([[0, '#2f7a2c'], [.6, '#4e9f38'], [1, '#86c94c']], 0, 1, 0, 0);
  const frond = (o, fill, light) => { const l = leaf(o.len, o.w, o); return ink(l.path, fill, soft(l.path.replace('M', 'M'), '#1f5a22', 3, 0) + line(l.rib, light, 1.4, .9), { w: 1.9 }); };
  kit.part('fan', -56, -54, 112, 80, [[-88, 47, -20], [88, 47, 20], [-54, 48, -17], [54, 48, 17], [-20, 33, -4], [20, 33, 4]].map(([turn, len, bow]) => frond({ len, w: 8, bow, teeth: 5, turn, y: 0, fat: .5 }, deep, '#b6e276')).join(''));
  kit.part('nest', -46, -26, 92, 60, [[-112, 34, -13], [112, 34, 13], [-74, 32, -12], [74, 32, 12], [-34, 17, 3], [34, 17, -3]].map(([turn, len, bow]) => frond({ len, w: 7, bow, teeth: Math.abs(turn) > 40 ? 4 : 0, turn, y: 2, fat: .5 }, green, '#eaffb0')).join('') + ink(ell(0, 2, 6.4, 5), lin([[0, '#a6dc5c'], [1, '#4e9f38']]), '', { w: 1.8 }));
  // ---- the coconut (also the projectile)
  const R = rnd(97), hair = Array.from({ length: 34 }, () => { const a = R() * 6.283, d = Math.sqrt(R()) * 13, x = 20 + Math.cos(a) * d, y = 20 + Math.sin(a) * d, b = Math.atan2(y - 12, x - 20) + (R() - .5) * .7, l = 3 + R() * 3.4; return line(`M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(b) * l).toFixed(1)} ${(Math.sin(b) * l).toFixed(1)}`, R() < .5 ? '#c08a55' : '#4a2810', .9 + R() * .5, .75); }).join('');
  const tuft = line('M18 5.4L16 1.8M21 5L21.4 1.4M24 5.6L26.6 2.6', FIBRE, 1.7);
  const dot = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .85}" fill="#26130a"/><ellipse cx="${x - .4}" cy="${y + r * .6}" rx="${r * .7}" ry=".7" fill="#c79460" opacity=".7"/>`;
  const nut = tuft + ink('M20 4.8C29.6 4.4 36 11.6 35.6 20.6C35.2 29.8 28.8 35.6 19.6 35.4C10.4 35.2 4.6 29 4.6 20C4.6 11 11 5 20 4.8Z', rad([[0, '#c48d56'], [.45, '#96602f'], [1, '#54300f']], .36, .3, .78), hair + soft('M33 10C38 22 32 34 18 36L38 40L40 8Z', '#2c1607', 3, .6) + soft(ell(13.4, 12.4, 4.6, 3.2), '#ffe2b4', 2, .75) + dot(18, 12.6, 1.9) + dot(24.6, 12.4, 1.9) + dot(21.4, 17.2, 2.1), { w: 2.2 });
  kit.part('coconut', 0, 0, 50, 50, `<g transform="translate(1 1.6) scale(1.2)">${nut}</g>`);
  await kit.renderParts();

  // ---- animation. The coconut leaves on frame 14 of anim_shooting, played at 24 fps.
  const IDLE = 24, SHOOT = 34, RELEASE = 14, SEGMENTS = 6;
  const pose = (a, f) => {
    if (a === 'anim_shooting') { const shake = f >= 6 && f <= 11 ? (f % 2 ? 1 : -1) : 0; return {
      lean: keys([[0, -30], [9, -44], [11, -46], [14, 8], [16, 34], [20, 8], [25, -38], [30, -28], [33, -30]], f) + shake * .8, bend: keys([[0, -76], [9, -82], [11, -84], [14, -30], [16, 26], [20, 4], [25, -84], [30, -72], [33, -76]], f),
      open: keys([[0, 102], [11, 98], [14, 82], [16, 66], [21, 64], [27, 104], [33, 102]], f), sx: keys([[0, 1], [9, 1.07], [11, 1.08], [14, .93], [17, 1.04], [21, 1]], f), sy: keys([[0, 1], [9, .92], [11, .91], [14, 1.08], [17, .96], [21, 1]], f),
      k: keys([[0, 0], [10, -.12], [11, -.13], [14, .1], [17, .06], [23, 0]], f), dx: shake * .5, item: f < RELEASE ? 1 : keys([[22, 0], [28, 1.08], [31, .97], [33, 1]], f), strain: f >= 4 && f < 15 }; }
    const s = wave(f, IDLE - 1), l = wave(f, IDLE - 1, -.15); return { lean: -30 + 1.8 * l, bend: -76 + 3 * wave(f, IDLE - 1, -.25), open: 102 + 1.5 * l, sx: 1 - .012 * s, sy: 1 + .02 * s, k: .012 * l, dx: 0, item: 1, strain: false };
  };
  const body = p => chain(M.move(p.dx, 0), M.about(40, 79, { sx: p.sx, sy: p.sy, k: p.k }));
  const rig = p => { const m = body(p), x = m[0] * 41 + m[2] * 42 + m[4], y = m[1] * 41 + m[3] * 42 + m[5]; return arm(x, y, p.lean, p.bend, SEGMENTS, 6.9); };
  const nest = p => { const { tip } = rig(p); return at(tip.x, tip.y, tip.a + p.open); };
  const held = p => chain(nest(p), M.move(0, -18), M.about(0, 0, { sx: p.item, sy: p.item }), M.move(-25, -25));
  const lay = (part, m, cond = () => true) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p) } : null; };
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_blink', 4]], [
    ['CoconutPult_fan', lay('fan', nest)],
    ...Array.from({ length: SEGMENTS }, (_, i) => [`CoconutPult_ring${i}`, lay('ring', p => { const s = rig(p).segments[i]; return at(s.x, s.y, s.a, 1.12 - i * .07, 1); })]),
    ['CoconutPult_coconut', lay('coconut', held, p => p.item > .05)],
    ['CoconutPult_nest', lay('nest', nest)],
    ['anim_face', lay('trunk', body)],
    ['CoconutPult_base', lay('base', () => M.id())],
    ['anim_eyes', lay('eyes', body)],
    ['CoconutPult_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['CoconutPult_smile', lay('smile', body, p => !p.strain)],
    ['CoconutPult_strain', lay('strain', body, p => p.strain)],
  ]);
  const out = chain(held(pose('anim_shooting', RELEASE - .01)), M.move(25, 25)); console.log(`release: the centre of the coconut is at (${out[4].toFixed(1)}, ${out[5].toFixed(1)})`);

  // ---- the coconut breaking open; its origin is the centre of the hit
  const fx = new Kit('CoconutBurst');
  const star = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = i % 2 ? 22 : [44, 36, 41][i % 3]; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }).join('L');
  fx.part('star', 0, 0, 100, 100, soft(`M${star}Z`, '#fff2c0', 3, .9) + `<path d="M${star}Z" fill="#ffffff" opacity=".95"/>`);
  const shell = (d, rim, eyes) => ink(d, lin([[0, '#b57d47'], [1, '#57310f']]), eyes, { w: 2 }) + ink(rim, lin([[0, '#ffffff'], [1, '#e6e9ea']]), '', { w: 1.8 });
  fx.part('half_a', 0, 0, 40, 32, shell('M4 11C3 23 10 29.6 20 29.6C30 29.6 37 23 36 11Z', ell(20, 11, 16, 6.6), line('M9 22l3 3M15 24l2 3M24 24l-1 3M30 21l-2 4', '#d09a62', 1.1, .8)) + ink(ell(20, 11.4, 11.6, 4.2), lin([[0, '#b9c8cf'], [1, '#f3f7f8']]), '', { w: 0 }));
  fx.part('half_b', 0, 0, 40, 32, shell('M4 21C3 9 10 2.4 20 2.4C30 2.4 37 9 36 21Z', ell(20, 21, 16, 6.6), dot(16, 9, 1.8) + dot(22.4, 8.4, 1.8) + dot(20, 12.6, 1.9)) + ink(ell(20, 20.6, 11.6, 4.2), lin([[0, '#b9c8cf'], [1, '#f3f7f8']]), '', { w: 0 }));
  fx.part('milk', 0, 0, 20, 26, ink('M10 2.4C11.4 9 17 12.4 17 17.6C17 21.6 14 24 10 24C6 24 3 21.6 3 17.6C3 12.4 8.6 9 10 2.4Z', lin([[0, '#ffffff'], [1, '#dfeaf0']]), soft(ell(7.4, 16, 1.6, 3), '#ffffff', .6, 1), { w: 1.7, color: '#6f7f8c' }));
  fx.part('chip', 0, 0, 18, 14, ink('M2.4 9L6 2.6L15 4L13 11.6Z', '#8a5527', line('M4.6 8.6L7 4.4L13 5.4', '#ffffff', 2), { w: 1.6 }));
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
