// Healing Aloe: draws the sprites and builds HealingAloe.reanim plus the sparkle effect shown on healed plants.
// Run: node art/HealingAloe/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');

// A thick aloe leaf from (bx, by) to the tip (tx, ty), bowed sideways by `bow`, with small teeth on both edges.
function leaf(bx, by, tx, ty, width, bow, shade = 0, round = false) {
  const len = Math.hypot(tx - bx, ty - by), nx = -(ty - by) / len, ny = (tx - bx) / len, cx = (bx + tx) / 2 + nx * bow, cy = (by + ty) / 2 + ny * bow;
  const at = t => { const u = 1 - t, x = u * u * bx + 2 * u * t * cx + t * t * tx, y = u * u * by + 2 * u * t * cy + t * t * ty;
    const dx = 2 * u * (cx - bx) + 2 * t * (tx - cx), dy = 2 * u * (cy - by) + 2 * t * (ty - cy), l = Math.hypot(dx, dy); return { x, y, nx: -dy / l, ny: dx / l, dx: dx / l, dy: dy / l }; };
  const half = t => width * (0.72 + 0.5 * Math.sin(Math.min(1, t * 1.5) * Math.PI * .62)) * Math.pow(1 - t, .62) * .82 * (round ? Math.sqrt(Math.min(1, (t + .004) / .16)) : 1);
  const N = 40, sideOf = (s, k = 1, extra = 0) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N, p = at(t); let w = half(t) * k;
    if (extra) { const q = (t * 7.5 + (s > 0 ? .15 : .6)) % 1; if (t > .12 && t < .93 && q < .26) w += extra * (1 - Math.abs(q - .1) / .16) * (q < .1 ? 1 : 1); }
    return [p.x + p.nx * w * s, p.y + p.ny * w * s]; });
  const path = (a, b) => 'M' + a.concat(b.reverse()).map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z';
  const d = path(sideOf(-1, 1, 1.5), sideOf(1, 1, 1.5));
  const dark = path(sideOf(1, .12), sideOf(1, 1.3)), light = path(sideOf(-1, .25), sideOf(-1, .8)), pit = path(sideOf(-1, .1), sideOf(1, .3));
  const spots = [[.22, -.35], [.36, .3], [.47, -.4], [.6, .18], [.71, -.25]].map(([t, s]) => { const p = at(t), w = half(t); return `<ellipse cx="${p.x + p.nx * w * s}" cy="${p.y + p.ny * w * s}" rx="1.5" ry=".75" transform="rotate(${Math.atan2(p.dy, p.dx) * 57.3} ${p.x + p.nx * w * s} ${p.y + p.ny * w * s})" fill="#fbffe0" opacity=".85"/>`; }).join('');
  const rightIsDark = nx * 1 + ny * .6 > 0, tone = [['#d8f795', '#8fd860', '#3f9a4a'], ['#c3ee84', '#74c653', '#2f8544']][shade];
  return ink(d, lin([[0, tone[0]], [.6, tone[1]], [1, tone[2]]], .5, 0, .5, 1),
    soft(rightIsDark ? dark : light, '#1f7a45', 1.7, .7) + soft(rightIsDark ? light : dark, '#f6ffc4', 1.3, .9) + soft(pit, '#3a9a4c', 1, .3) + spots, { w: 1.9 });
}

(async () => {
  const kit = new Kit('HealingAloe');
  const glow = rad([[0, '#ffffe0', 1], [.4, '#f3ffb0', .75], [.72, '#d2ff9a', .28], [1, '#c4ff9a', 0]]);
  kit.part('glow', -14, -14, 108, 108, `<defs>${glow.def}</defs><circle cx="40" cy="40" r="53" fill="${glow.ref}"/>`);
  kit.part('leaf_back', 24, -2, 32, 68, leaf(40, 62, 41, 2, 11, -2, 1));
  kit.part('leaf_back_left', 4, 4, 44, 66, leaf(37, 62, 14, 11, 10.5, -4));
  kit.part('leaf_back_right', 34, 4, 44, 66, leaf(43, 62, 67, 11, 10.5, 4));
  kit.part('leaf_side_left', -8, 22, 50, 56, leaf(33, 67, -1, 33, 10, -7));
  kit.part('leaf_side_right', 40, 22, 50, 56, leaf(48, 67, 82, 33, 10, 7));
  kit.part('leaf_front_left', -4, 54, 56, 28, leaf(46, 74, 1, 63, 6.2, -5, 0, true));
  kit.part('leaf_front_right', 28, 54, 56, 28, leaf(34, 74.5, 80, 63, 6.2, 5, 0, true));

  // The plump heart of the rosette carries the face.
  const heart = 'M40 34C46 38 59 47 59.5 60C60 71 51 76.5 40 76.5C29 76.5 20 71 20.5 60C21 47 34 38 40 34Z';
  const cheeks = soft(ell(27.5, 60, 3.6, 2.2), '#ff9f7a', 1.2, .6) + soft(ell(52.5, 60, 3.6, 2.2), '#ff9f7a', 1.2, .6);
  kit.part('body', 16, 30, 48, 50, ink(heart, rad([[0, '#e6fbb4'], [.55, '#b2e383'], [1, '#6db45c']], .42, .42, .68),
    soft('M62 40C61 60 60 70 40 72C28 73 22 70 16 62L16 84L66 84Z', '#2f8a4c', 3.4, .6) + soft('M34 41C27 47 24 53 24.5 58C28 52 32 46 37 41Z', '#fbffe2', 1.4, .9)
    + line('M40 37C39.5 41 39.5 43 40 46', '#5da355', 1.3, .7) + cheeks) + line('M35 61.6C37.6 64.8 42.4 64.8 45 61.6', '#1d3517', 1.7));
  // Sleepy eyes: dark ovals under heavy lids; the closed version is used for blinking and for the healing pulse.
  const eye = x => ink(ell(x, 54, 3.3, 4.3), '#141c10', `<circle cx="${x + 1}" cy="54" r="1.1" fill="#fff"/><rect x="${x - 5}" y="45" width="10" height="7.2" fill="#b5e487"/>`, { w: 0 }) + line(`M${x - 4.4} 52.7C${x - 2} 51.6 ${x + 2} 51.6 ${x + 4.4} 52.7`, '#1d3517', 1.7);
  const shut = x => line(`M${x - 4} 53.8C${x - 1.8} 56.6 ${x + 1.8} 56.6 ${x + 4} 53.8`, '#1d3517', 1.8);
  kit.part('eyes', 26, 46, 28, 16, eye(33) + eye(47));
  kit.part('eyes_shut', 26, 46, 28, 16, shut(33) + shut(47));

  // Healing effect sprites.
  const plus = (c, r, w) => `M${c - w} ${c - r}H${c + w}V${c - w}H${c + r}V${c + w}H${c + w}V${c + r}H${c - w}V${c + w}H${c - r}V${c - w}H${c - w}Z`;
  kit.part('plus', 0, 0, 22, 22, soft(plus(11, 7, 3), '#f4ffb8', 1.8, 1) + ink(plus(11, 6.8, 2.6), lin([[0, '#f4ffd0'], [.5, '#a9f25c'], [1, '#4fcf4a']]), '', { w: 1.6, color: '#14612c' }));
  const star = (c, r, q) => `M${c} ${c - r}Q${c + q} ${c - q} ${c + r} ${c}Q${c + q} ${c + q} ${c} ${c + r}Q${c - q} ${c + q} ${c - r} ${c}Q${c - q} ${c - q} ${c} ${c - r}Z`;
  kit.part('star', 0, 0, 22, 22, soft(star(11, 8, 1.6), '#eaff8f', 1.5, 1) + `<path d="${star(11, 7.5, 1.1)}" fill="#fbffe6"/>`);
  const ring = rad([[0, '#f4ffc0', .1], [.55, '#f0ffb4', .25], [.8, '#fbffd8', 1], [.9, '#d6ff8f', .6], [1, '#c4ff8f', 0]]);
  kit.part('ring', 0, 0, 84, 84, `<defs>${ring.def}</defs><circle cx="42" cy="42" r="41" fill="${ring.ref}"/>`);
  await kit.renderParts();

  // ---- plant animation. "anim_shooting" is the healing pulse: gather, then unfold with a flash on frame 11.
  const IDLE = 24, HEAL = 26;
  const pose = (a, f) => {
    if (a === 'anim_shooting') return {
      open: keys([[0, 0], [7, -15], [9, -15], [12, 12], [16, 5], [20, -2], [25, 0]], f), lift: keys([[0, 0], [8, 4.5], [12, -5], [17, 1], [21, 0]], f),
      sx: keys([[0, 1], [8, 1.08], [12, .95], [17, 1.02], [22, 1]], f), sy: keys([[0, 1], [8, .88], [12, 1.09], [17, .98], [22, 1]], f), glow: keys([[0, .3], [8, .55], [11, 1], [14, .95], [25, .3]], f), size: keys([[0, .92], [8, .7], [13, 1.25], [25, .92]], f), sway: 0 };
    const s = wave(f, IDLE - 1); return { open: 1.2 * s, lift: 0, sx: 1 - .012 * s, sy: 1 + .022 * s, glow: .3 + .08 * s, size: .92 + .03 * s, sway: 1 };
  };
  const whole = p => M.about(40, 76, { sx: p.sx, sy: p.sy });
  // `fold` is how strongly a leaf follows the opening; negative on the left side.
  const leafTrack = (part, px, py, fold, phase) => [`HealingAloe_${part}`, (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f);
    return { part, m: chain(whole(p), M.about(px, py, { r: p.open * fold + p.sway * 1.8 * wave(f, IDLE - 1, phase), dy: p.lift * .4, sy: 1 + (p.sy - 1) * .8 })) }; }];
  const face = p => chain(whole(p), M.about(40, 76, { dy: p.lift * .25 }));
  const plain = (part, m, cond = () => true) => (a, f) => a !== 'anim_blink' && cond(a, f) ? { part, m: m(pose(a, f)) } : null;
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', HEAL], ['anim_blink', 4]], [
    ['HealingAloe_glow', (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return { part: 'glow', m: M.about(40, 46, { sx: p.size, sy: p.size }), a: p.glow }; }],
    leafTrack('leaf_back', 40, 64, .15, .5), leafTrack('leaf_back_left', 37, 64, -1, .1), leafTrack('leaf_back_right', 43, 64, 1, .35),
    leafTrack('leaf_side_left', 33, 68, -1.1, .2), leafTrack('leaf_side_right', 48, 68, 1.1, .6),
    ['anim_face', plain('body', face)],
    ['anim_eyes', plain('eyes', face, (a, f) => a === 'anim_idle' || f < 3 || f > 20)],
    ['HealingAloe_eyes_shut', plain('eyes_shut', face, (a, f) => a === 'anim_shooting' && f >= 3 && f <= 20)],
    ['HealingAloe_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    leafTrack('leaf_front_left', 33, 74, -.5, .7), leafTrack('leaf_front_right', 48, 74, .5, .9),
  ]);

  // ---- sparkles that rise from a healed plant (tile coordinates).
  const fx = new Kit('HealingSparkle'); fx.parts = kit.parts; fx.image = id => kit.image(id);
  const N = 22, bits = [['plus', 22, 58, 0, 34, 1], ['star', 56, 62, 1, 40, .9], ['plus', 58, 44, 4, 30, .8], ['star', 30, 38, 3, 26, .8], ['plus', 41, 66, 6, 44, 1.1], ['star', 16, 46, 7, 28, .7], ['star', 66, 56, 8, 32, .7], ['plus', 34, 48, 9, 28, .7]];
  const HOLD = 12;
  fx.write(24, [['anim_idle', N]], [
    ['HealingSparkle_ring', (a, f) => f < 13 ? { part: 'ring', m: chain(M.move(40, 62), [1, 0, 0, .45, 0, 0], M.about(0, 0, { sx: .35 + f * .062, sy: .35 + f * .062 }), M.move(-42, -42)), a: keys([[0, .3], [3, .9], [12, 0]], f) } : null],
    ...bits.map(([part, x, y, start, rise, size], i) => [`HealingSparkle_${i}`, (a, f) => { const t = f - start; if (t < 0 || t > HOLD) return null; const c = part === 'plus' ? 11 : 11, s = size * keys([[0, .2], [3, 1.15], [6, 1], [HOLD, .55]], t);
      return { part, m: chain(M.move(x + 2.5 * Math.sin(t * .5 + i), y - rise * (1 - Math.pow(1 - t / HOLD, 1.6))), M.about(0, 0, { sx: s, sy: s, r: part === 'star' ? t * 9 : 0 }), M.move(-c, -c)), a: keys([[0, .2], [2, 1], [7, 1], [HOLD, 0]], t) }; }]),
  ]);
  console.log('built HealingAloe and HealingSparkle');
})().catch(e => { console.error(e); process.exit(1); });
