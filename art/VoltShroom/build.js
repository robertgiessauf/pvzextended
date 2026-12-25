// Volt-shroom: draws the sprites and builds VoltShroom.reanim plus its lightning (VoltBolt) and hit sparks (VoltSpark).
// Run: node art/VoltShroom/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Lightning from (x0, y0) to (x1, y1) by midpoint displacement: large kinks first, then finer ones.
function jag(x0, y0, x1, y1, amp, seed, levels = 4) {
  const R = rnd(seed); R(); let p = [[x0, y0], [x1, y1]];
  for (let l = 0; l < levels; l++, amp *= .56) p = p.flatMap((v, i) => { if (!i) return [v]; const u = p[i - 1], dx = v[0] - u[0], dy = v[1] - u[1], len = Math.hypot(dx, dy) || 1, o = amp * (R() < .5 ? -1 : 1) * (.45 + R() * .55), t = .38 + R() * .24; return [[u[0] + dx * t - dy / len * o, u[1] + dy * t + dx / len * o], v]; });
  return p;
}
const poly = p => 'M' + p.map(v => v.map(c => c.toFixed(1)).join(' ')).join('L');
const stroke = (d, color, w, blur = 0, op = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"${blur ? ` style="filter:blur(${blur}px)"` : ''}/>`;
const zap = (list, k = 1) => list.map(d => stroke(d, '#4a5cff', 9 * k, 3 * k, .85)).join('') + list.map(d => stroke(d, '#ffe03a', 5 * k, .5)).join('') + list.map(d => stroke(d, '#ffffff', 2.2 * k)).join('');

(async () => {
  const kit = new Kit('VoltShroom');
  // ---- stem with the face
  const stem = 'M22 42C23.5 52 19 61 17.5 69.5C16 77.5 26 79 40 79C54 79 64 77.5 62.5 69.5C61 61 56.5 52 58 42Z';
  kit.part('stem', 8, 36, 64, 48, ink(stem, lin([[0, '#93a5d6'], [.3, '#dfe8ff'], [.62, '#cfdaf9'], [1, '#8697cb']], 0, 0, 1, 0), soft('M56 40C54 54 60 64 60 80L74 80L70 40Z', '#4f5e9f', 3.4, .7) + soft('M16 40L64 40L64 51C52 47 28 47 16 51Z', '#2c3870', 2.4, .85) + soft(ell(28, 66, 4.5, 8), '#ffffff', 2.4, .85)
    + soft('M14 74C28 80 52 80 66 74L66 86L14 86Z', '#5c6bab', 2, .75) + line('M21.5 67C21 70 21 72 21.8 74', '#7f90c4', 1.1, .8) + line('M57 65C58 68.5 58.4 71 58 74', '#6171ac', 1.1, .8) + line('M53.5 72.5C54 74 54 75 53.6 76.4', '#6171ac', 1, .8), { w: 2.3 }));
  const eye = (x, r, px) => ink(ell(x, 58.8, r, r * 1.12), rad([[0, '#ffffff'], [.72, '#f8faff'], [1, '#bcc5e4']], .4, .42, .7), `<ellipse cx="${x + px}" cy="60" rx="${r * .5}" ry="${r * .58}" fill="#0f1330"/><circle cx="${x + px + 1.1}" cy="58.5" r="1.15" fill="#fff"/><circle cx="${x + px - 1}" cy="61.6" r=".55" fill="#ffe640"/>`, { w: 1.8 });
  kit.part('eyes', 18, 44, 44, 26, eye(31.8, 6.2, 1.3) + eye(48, 6.8, .7) + line('M24 51L37 55.6', '#171d44', 2.8) + line('M56.4 50.2L42.6 55.6', '#171d44', 2.8));
  const shut = x => line(`M${x - 5.4} 59.5C${x - 2.2} 63.4 ${x + 2.2} 63.4 ${x + 5.4} 59.5`, '#171d44', 2.1);
  kit.part('eyes_shut', 18, 44, 44, 26, shut(32) + shut(48));
  // A grin whose teeth meet in a zigzag, like the band on the cap.
  kit.part('grin', 26, 64, 32, 14, ink('M31 69.4C36 71.2 45 71.2 51.5 68.2C52.2 72.4 47.5 75.4 41.4 75.4C35.4 75.4 31.2 73 31 69.4Z', '#fbfcff', line('M31 72L34.4 71.2L36.8 74L39.6 71.4L42.2 74.2L45.2 71.2L47.6 73.4L52 70.6', '#171d44', 1.1), { w: 1.6 }));
  kit.part('mouth_sleep', 26, 64, 32, 14, ink(ell(41, 71, 2.3, 2.7), '#3c4274', '', { w: 1.5 }));

  // ---- cap: midnight blue with a lightning band that follows its curve. The lit band is a separate layer so that it can brighten.
  const cap = 'M3 44C1.5 25 17 10.5 40 10.5C63 10.5 78.5 25 77 44C76.6 51.5 71 54.2 64.5 51.6C61 50.2 58.5 48.4 54 49.4C49.5 50.4 46 47.4 40 47.4C34 47.4 30.5 50.4 26 49.4C21.5 48.4 19 50.2 15.5 51.6C9 54.2 3.4 51.5 3 44Z';
  const zig = [[4, 38], [15.5, 25.5], [21, 36], [33.5, 20], [40, 33], [52, 19.5], [58, 33.5], [68.5, 24.5], [76.5, 37]];
  // Each stroke of the band is a wedge: thick at the lower corners, pointed at the upper ones.
  const wedge = (g, up, low) => 'M' + zig.map(([x, y], i) => `${x} ${(y - (i % 2 ? up : low) - g).toFixed(1)}`).join('L') + 'L' + zig.map(([x, y], i) => `${x} ${(y + (i % 2 ? up * 1.7 : low) + g).toFixed(1)}`).reverse().join('L') + 'Z';
  const fill = (d, c, blur = 0, op = 1) => `<path d="${d}" fill="${c}" opacity="${op}" stroke="${c}" stroke-width=".8" stroke-linejoin="round"${blur ? ` style="filter:blur(${blur}px)"` : ''}/>`;
  const spots = [[24, 17, 4.2, 2.1, -32], [44, 13.6, 3.4, 1.4, 6], [62.5, 19, 3.2, 1.9, 38], [70.5, 43.5, 3, 2.3, 50], [28.5, 42.5, 4.2, 2.3, -6], [10.5, 45, 2.6, 2.2, -30], [48, 42, 3, 1.9, 6], [59, 44.6, 2.2, 1.5, 12]].map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="#7b93f2" opacity=".6"/><ellipse cx="${x - .6}" cy="${y - .5}" rx="${a * .6}" ry="${b * .5}" transform="rotate(${r} ${x} ${y})" fill="#a9bcff" opacity=".55"/>`).join('');
  kit.part('cap', -4, 4, 88, 56, ink(cap, rad([[0, '#6a83ee'], [.32, '#3f52bd'], [.68, '#252f86'], [1, '#121747']], .36, .2, .84), soft('M72 18C80 34 78 48 66 54L86 62L86 18Z', '#0a0d33', 4.5, .85) + soft('M2 43C16 52 26 45 40 44.5C54 45 64 52 78 43L82 62L-2 62Z', '#0a0d33', 2.6, .75) + spots
    + soft('M10 30C14 20 24 14.5 36 13.6C27 17.5 19 23 13 33Z', '#d3deff', 1.6, .9) + fill(wedge(1.7, .4, 2.6), '#0d1138') + fill(wedge(0, .4, 2.6), '#e39c14') + fill(wedge(-.9, -.1, 2.4), '#ffcf3a'), { w: 2.4 }));
  kit.part('cap_lit', -10, -2, 100, 68, `<defs><clipPath id="capclip"><path d="${cap}"/></clipPath></defs><g clip-path="url(#capclip)">` + fill(wedge(5, .4, 2.6), '#6f8cff', 4, .85) + fill(wedge(1.6, .4, 2.6), '#ffe640', 1.7, .95) + fill(wedge(.1, .4, 2.6), '#fff48c') + fill(wedge(-1, -.2, 2.2), '#ffffff', .4) + '</g>');
  // ---- antenna knob where the lightning starts
  kit.part('knob', 26, -8, 28, 26, ink('M35.5 14.5C36.6 10.5 37.2 9 37.5 6L42.5 6C42.8 9 43.4 10.5 44.5 14.5Z', lin([[0, '#7e92ee'], [1, '#2b3890']], 0, 0, 1, 0), line('M37 10.8L43 10.8', '#171d44', 1.1), { w: 1.9 }) + ink(ell(40, 2.6, 6.6, 6.3), rad([[0, '#fffde0'], [.42, '#ffdd42'], [1, '#d6860a']], .38, .32, .75), soft(ell(37.6, .1, 2.1, 1.4), '#fff', .5, 1), { w: 2 }));
  const halo = rad([[0, '#ffffff', 1], [.22, '#fff7a8', .95], [.5, '#ffe44a', .45], [.75, '#7f90ff', .22], [1, '#5a6cff', 0]]);
  kit.part('halo', 0, 0, 80, 80, `<defs>${halo.def}</defs><circle cx="40" cy="40" r="39" fill="${halo.ref}"/>`);
  // ---- little arcs that crackle around the knob; they are drawn behind it
  const arc = list => zap(list.map(v => poly(jag(...v))), .5);
  kit.part('arc_a', 2, -30, 76, 60, arc([[40, 2, 63, -7, 5, 11, 3], [54, -3, 60, 6, 2.5, 29, 2], [40, 2, 22, 9, 4.5, 23, 3]]));
  kit.part('arc_b', 2, -30, 76, 60, arc([[40, 2, 22, -12, 5, 37, 3], [29, -7, 20, -2, 2.5, 41, 2], [40, 2, 62, 8, 4.5, 53, 3]]));
  kit.part('arc_c', 2, -30, 76, 60, arc([[40, 2, 46, -20, 5, 67, 3], [43, -10, 54, -14, 2.5, 5, 2], [40, 2, 17, -1, 4.5, 71, 3]]));
  await kit.renderParts();

  // ---- animation. The lightning leaves on frame 12 of anim_shooting.
  const IDLE = 24, SHOOT = 22, SLEEP = 24;
  const pose = (a, f) => {
    if (a === 'anim_shooting') return { sx: keys([[0, 1], [8, 1.08], [10, 1.08], [12, .92], [15, 1.03], [19, 1]], f), sy: keys([[0, 1], [8, .88], [10, .87], [12, 1.13], [15, .96], [19, 1]], f), tilt: keys([[0, 0], [9, -5], [12, 6], [16, -2], [20, 0]], f), capY: keys([[0, 0], [9, 2], [12, -4], [16, 1], [19, 0]], f), r: 0,
      lit: keys([[0, .25], [9, 1], [14, 1], [21, .25]], f), halo: keys([[0, .35], [9, .75], [11, .9], [12, 1], [16, .45], [21, .35]], f), size: keys([[0, .3], [9, .62], [11, .5], [12, 1.35], [14, .9], [18, .35], [21, .3]], f) };
    if (a === 'anim_sleep') { const s = wave(f, SLEEP - 1); return { sx: 1.03 - .02 * s, sy: .93 + .03 * s, tilt: 7 + 1.2 * s, capY: 5.5 - .8 * s, r: 0, lit: 0, halo: 0, size: .3 }; }
    const s = wave(f, IDLE - 1); return { sx: 1 - .014 * s, sy: 1 + .024 * s, tilt: 1.8 * wave(f, IDLE - 1, .2), capY: -.6 * s, r: .8 * wave(f, IDLE - 1, .1), lit: .3 + .22 * wave(f, IDLE - 1, .4), halo: .5 + .15 * wave(f, IDLE - 1, .4), size: .32 + .05 * wave(f, IDLE - 1, .4) };
  };
  const body = p => M.about(40, 78, { sx: p.sx, sy: p.sy, r: p.r }), head = p => chain(body(p), M.about(40, 50, { r: p.tilt, dy: p.capY }));
  const lay = (part, m, alpha, cond = () => true) => (a, f) => { if (a === 'anim_blink' || !cond(a, f)) return null; const p = pose(a, f); return { part, m: m(p), a: alpha ? alpha(p) : 1 }; };
  // Which arc shows on which frame; arcs last a single frame so that they flicker.
  const arcs = { anim_idle: { 5: 'arc_a', 6: 'arc_b', 15: 'arc_b', 16: 'arc_c', 17: 'arc_a' }, anim_shooting: { 2: 'arc_a', 4: 'arc_b', 5: 'arc_c', 6: 'arc_a', 7: 'arc_b', 8: 'arc_c', 9: 'arc_a', 10: 'arc_c', 11: 'arc_b', 12: 'arc_c', 13: 'arc_a', 14: 'arc_b', 16: 'arc_a' } };
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', SHOOT], ['anim_sleep', SLEEP], ['anim_blink', 4]], [
    ['anim_face', lay('stem', body)],
    ['anim_eyes', lay('eyes', body, null, a => a !== 'anim_sleep')],
    ['VoltShroom_eyes_shut', lay('eyes_shut', body, null, a => a === 'anim_sleep')],
    ['VoltShroom_grin', lay('grin', body, null, a => a !== 'anim_sleep')],
    ['VoltShroom_mouth_sleep', lay('mouth_sleep', body, null, a => a === 'anim_sleep')],
    ['VoltShroom_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['VoltShroom_halo', lay('halo', p => chain(head(p), M.move(40, 2.6), M.about(0, 0, { sx: p.size, sy: p.size }), M.move(-40, -40)), p => p.halo, a => a !== 'anim_sleep')],
    ['VoltShroom_arc', (a, f) => arcs[a] && arcs[a][f] ? { part: arcs[a][f], m: head(pose(a, f)) } : null],
    ['VoltShroom_knob', lay('knob', head)],
    ['VoltShroom_cap', lay('cap', head)],
    ['VoltShroom_cap_lit', lay('cap_lit', head, p => p.lit, a => a !== 'anim_sleep')],
    // A second, small glow in front makes the knob itself white-hot at the moment of discharge.
    ['VoltShroom_flash', (a, f) => a === 'anim_shooting' && f >= 9 && f <= 15 ? { part: 'halo', m: chain(head(pose(a, f)), M.move(40, 2.6), M.about(0, 0, { sx: keys([[9, .25], [12, .62], [15, .3]], f), sy: keys([[9, .25], [12, .62], [15, .3]], f) }), M.move(-40, -40)), a: keys([[9, .3], [11, .8], [12, 1], [15, 0]], f) } : null],
  ]);

  // ---- one piece of lightning, 120 px long from (0, 0) to (120, 0). The game chains and turns the pieces.
  const bolt = new Kit('VoltBolt');
  [101, 257, 389].forEach((seed, i) => { const p = jag(16, 32, 136, 32, 13, seed), twigs = [[5, 1], [10, -1]].map(([k, up], j) => { const q = p[k + i], side = up * (i % 2 ? -1 : 1); return jag(q[0], q[1], q[0] + 20 + j * 6, Math.max(6, Math.min(58, q[1] + side * (14 - j * 3))), 4, seed + 9 + j, 3); }).map(poly);
    bolt.part('abc'[i], 0, 0, 152, 64, zap(twigs, .42) + zap([poly(p)], .78)); });
  await bolt.renderParts();
  bolt.write(24, [['anim_idle', 9]], [['VoltBolt_bolt', (a, f) => ({ part: 'abcabcabc'[f], m: M.move(-16, -32), a: keys([[0, 1], [4, 1], [8, 0]], f) })]]);

  // ---- sparks on a struck zombie, centred on the hit.
  const spark = new Kit('VoltSpark');
  spark.part('halo', 0, 0, 80, 80, `<defs>${halo.def}</defs><circle cx="40" cy="40" r="39" fill="${halo.ref}"/>`);
  const rays = (n, r0, r1, seed) => { const R = rnd(seed); return zap(Array.from({ length: n }, (_, i) => { const a = (i + R() * .5) / n * 6.283, l = r1 * (.65 + R() * .35); return poly(jag(50 + Math.cos(a) * r0, 50 + Math.sin(a) * r0, 50 + Math.cos(a) * l, 50 + Math.sin(a) * l, 6, Math.round(seed + i * 13), 3)); }), .62); };
  spark.part('a', 0, 0, 100, 100, rays(6, 5, 42, 211)); spark.part('b', 0, 0, 100, 100, rays(7, 8, 44, 577)); spark.part('c', 0, 0, 100, 100, rays(5, 16, 45, 911));
  const star = 'M9 .5Q10 8 17.5 9Q10 10 9 17.5Q8 10 .5 9Q8 8 9 .5Z';
  spark.part('star', -3, -3, 24, 24, soft(star, '#ffe03a', 1.6, 1) + `<path d="${star}" fill="#fffde0"/>`);
  await spark.renderParts();
  const around = (part, c, s, r, al, x = 0, y = 0) => ({ part, m: chain(M.move(x, y), M.about(0, 0, { sx: s, sy: s, r }), M.move(-c, -c)), a: Math.max(0, Math.min(1, al)) });
  spark.write(24, [['anim_idle', 12]], [
    ['VoltSpark_halo', (a, f) => f < 7 ? around('halo', 40, keys([[0, .7], [1, 1.15], [6, .6]], f), 0, keys([[0, .9], [2, .8], [6, 0]], f)) : null],
    ['VoltSpark_rays', (a, f) => f < 10 ? around('abcabcabca'[f], 50, keys([[0, .55], [2, .9], [9, .75]], f), f * 47, keys([[0, 1], [5, 1], [9, .2]], f)) : null],
    ...[[-150, 34], [-95, 40], [-40, 36], [25, 30], [160, 28]].map(([ang, d], i) => [`VoltSpark_star${i}`, (a, f) => { const t = f / 11, e = 1 - Math.pow(1 - t, 2), g = ang / 57.3; return around('star', 9, (.9 - .5 * t) * (i % 2 ? .75 : 1), f * 14, 1.3 - t * 1.3, Math.cos(g) * d * e, Math.sin(g) * d * e + 14 * t * t); }]),
  ]);
  console.log('built VoltShroom, VoltBolt and VoltSpark');
})().catch(e => { console.error(e); process.exit(1); });
