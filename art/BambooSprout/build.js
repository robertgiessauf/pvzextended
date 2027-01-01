// Bamboo Sprout: one thin cane with a face that holds an even thinner shoot as a spear. Draws the sprites and builds BambooSprout.reanim.
// Run: node art/BambooSprout/build.js
const { Kit, M, chain, keys, wave, lin, rad, ink, soft, line, ell } = require('../tools/plantkit');
const GREEN = '#16300f', BROWN = '#33200d';

(async () => {
  const kit = new Kit('BambooSprout');
  // Light from the left, so round stalks get their shading across.
  const cane = [[0, '#a5d65c'], [.3, '#dcf59a'], [.62, '#94cc4c'], [1, '#4f8f2c']], shoot = [[0, '#d9f08c'], [.5, '#a9d152'], [1, '#5f9a2e']], cut = [[0, '#fffbe0'], [1, '#e3d79a']], husk = [[0, '#e2bd77'], [.55, '#bd8a45'], [1, '#7c4e22']];
  const veins = ds => ds.map(d => line(d, '#6b411b', 1.1, .5)).join('');

  // ---- the cane, with two joints below the face
  const joint = y => line(`M32 ${y}C36 ${y + 2} 44 ${y + 2} 48 ${y}`, '#2f661d', 1.6, .9) + line(`M33 ${y + 2.3}C37 ${y + 4.1} 43 ${y + 4.1} 47 ${y + 2.3}`, '#eefbb8', 1.1, .75);
  kit.part('body', 26, 14, 28, 68, ink('M33.6 78C34 73 33.8 68 32.7 64.4C34 60 33.8 54 32.5 49.4C33.9 42 33.9 30 33.3 19L46.7 19C46.1 30 46.1 42 47.5 49.4C46.2 54 46 60 47.3 64.4C46.2 68 46 73 46.4 78Z', lin(cane, 0, 0, 1, 0),
    joint(48.6) + joint(63.6) + soft('M45 16L54 16L54 82L44.4 82Z', '#2c5a18', 1.5, .4) + soft('M28 17L52 17L52 23L28 23Z', '#3f7a22', 1.8, .55), { w: 2.1, color: GREEN }));
  // The tip of the shoot, still wrapped in its sheaths.
  kit.part('tip', 28, -2, 25, 30, ink('M32.8 24.2C33.2 15 36.8 7 42.4 .8C45.4 7.6 47.3 16 47.3 24.2C42.4 26.4 37.6 26.4 32.8 24.2Z', lin([[0, '#a9d152'], [.3, '#cdb163'], [1, '#93632d']]), veins(['M41.8 5C38.6 11 37.4 18 37 26', 'M42.4 5C43 12 43 19 42.8 26']) + line('M47 14C43 17 40 21 39 26.6', '#6b411b', 1.5, .7) + soft('M43.4 2C50 10 51 20 50 28L44.6 28C46 20 45.4 10 43.4 2Z', '#4a2a0c', 1.5, .5), { w: 2, color: BROWN }));
  // A narrow bamboo leaf; origin: its stem, pointing right.
  kit.part('leaf', -3, -6, 30, 12, ink('M0 0C5 -4.4 14 -4.6 24.4 .6C15 4 6 4 0 0Z', lin([[0, '#a6dc62'], [1, '#3f8a2f']]), line('M1 0C9 -.8 16 -.4 23 .6', '#2f6a22', 1, .7), { w: 1.6, color: GREEN }));
  kit.part('husk', 24, 61, 32, 21, ink('M29.6 78C26.8 74 27 69 29.4 65C34 68.4 38 72.4 39.6 78.4C36 79.6 32.6 79.4 29.6 78Z', lin(husk), veins(['M30.6 68C31.8 72 34 75.4 36.6 78']), { w: 1.9, color: BROWN })
    + ink('M50.4 78C53.2 74 53 69 50.6 65C46 68.4 42 72.4 40.4 78.4C44 79.6 47.4 79.4 50.4 78Z', lin(husk), veins(['M49.4 68C48.2 72 46 75.4 43.4 78']) + soft('M54 66C53 73 50 78 43 80L57 82Z', '#4a2a0c', 1.6, .5), { w: 1.9, color: BROWN })
    + ink('M34.6 78.4C35 74.6 37.2 72 40 70.2C42.8 72 45 74.6 45.4 78.4C42 79.6 38 79.6 34.6 78.4Z', lin(husk), veins(['M40 72.6L40 79']), { w: 1.8, color: BROWN }));

  // ---- arms, hand and spear. An arm has two pieces of LIMB each, pointing right from the joint.
  const LIMB = 11;
  kit.part('arm', -4, -4, LIMB + 8, 8, line(`M0 0L${LIMB} 0`, GREEN, 5.4) + line(`M0 0L${LIMB} 0`, '#8cc648', 2.9) + line(`M0 -.6L${LIMB} -.6`, '#c9ec7c', 1, .9));
  kit.part('hand', -6, -6, 12, 12, ink(ell(0, 0, 4.3, 4), rad([[0, '#e2f7a4'], [1, '#8cc648']], .4, .35, .7), line('M-.6 -2.4L3.4 -2.2M-.8 .2L3.8 .3M-.4 2.6L3 2.6', '#3f7a22', .9, .8), { w: 1.6, color: GREEN }));
  // The spear: origin where the hand holds it, pointing up.
  const TIP = 54, BUTT = 22, ring = y => line(`M-2.6 ${y}C-1 ${y + 1} 1 ${y + 1} 2.6 ${y}`, '#3b6d1f', 1.2, .9);
  kit.part('spear', -9, -TIP - 3, 18, TIP + BUTT + 6, ink('M1.6 -27C4 -30.6 6.2 -31.8 7.2 -35.4C3.6 -34.6 1.4 -31.6 1 -28Z', lin([[0, '#a6dc62'], [1, '#3f8a2f']]), '', { w: 1.2, color: GREEN })
    + ink(`M-2.2 ${BUTT}L-2 ${-TIP + 13}L2 ${-TIP + 11}L2.2 ${BUTT}Z`, lin(shoot, 0, 0, 1, 0), [12, -4, -26].map(ring).join(''), { w: 1.4, color: GREEN })
    + ink(`M-2.2 ${-TIP + 14}C-2 ${-TIP + 8} 0 ${-TIP + 3} 2.4 ${-TIP}C3 ${-TIP + 4} 2.8 ${-TIP + 9} 2.2 ${-TIP + 12}C.8 ${-TIP + 14.6} -.8 ${-TIP + 15} -2.2 ${-TIP + 14}Z`, lin(cut, 0, 0, 1, 0), '', { w: 1.4, color: GREEN }));
  // One of the sharpened shoots that come out of the ground while it ducks; origin: its foot, pointing up.
  kit.part('stake', -5, -38, 10, 41, ink('M-2.7 0L-2.6 -25C-1.8 -29 -.2 -32.6 1.6 -35.4C2.4 -32 2.6 -28 2.6 -24L2.7 0Z', lin(cane, 0, 0, 1, 0), line('M-3 -11C-1 -10 1 -10 3 -11', '#2f661d', 1.3, .9), { w: 1.6, color: GREEN })
    + ink('M-2.4 -24.4C-1.6 -28.6 -.2 -32 1.6 -34.8C1.8 -31 .8 -27 -2.4 -24.4Z', lin(cut), '', { w: 1, color: GREEN }));

  // ---- the face
  const eyes = [[35.6, 32.6, 5.1, 6], [46, 32.4, 4.8, 5.7]];
  kit.part('eyes', 27, 24, 28, 18, eyes.map(([x, y, rx, ry]) => ink(ell(x, y, rx, ry), rad([[0, '#ffffff'], [.75, '#fffef6'], [1, '#dcdcb4']], .45, .42, .7), '', { w: 1.7, color: GREEN })).join(''));
  kit.part('pupil', -4, -5, 8, 10, `<ellipse cx="0" cy="0" rx="2.3" ry="2.8" fill="#14200a"/><circle cx=".8" cy="-1.1" r=".85" fill="#fff"/>`);
  kit.part('eyes_shut', 27, 24, 28, 18, eyes.map(([x, y, rx, ry]) => ink(ell(x, y, rx, ry), lin([[0, '#d9f294'], [1, '#9ccc50']]), line(`M${x - rx} ${y + 1}C${x - 2.6} ${y + 3.8} ${x + 2.6} ${y + 3.8} ${x + rx} ${y + 1}`, GREEN, 1.6), { w: 1.7, color: GREEN })).join(''));
  kit.part('brows', 27, 21, 28, 10, line('M30.4 24.6C33 24 36 24.8 38.6 26.8', '#2f5a17', 2.5) + line('M51.4 24.2C48.8 23.8 46 24.6 43.6 26.6', '#2f5a17', 2.5));
  kit.part('smile', 34, 39, 14, 8, line('M37.6 41.8C39.6 44.4 43.2 44.4 45.4 41.4', GREEN, 1.9));
  kit.part('shout', 35, 37, 13, 12, ink(ell(41.4, 42.8, 3.1, 3), '#5a1d17', soft(ell(41.4, 45, 2.2, 1.2), '#e8776a', .5, 1), { w: 1.6, color: GREEN }));
  await kit.renderParts();

  // ---- animation. The spear is all the way out on frame 10 of the two pokes; the spikes are out on frame 6 of anim_attack.
  // d: how far it has ducked, 0 to 1. s: how far the stakes are out. r: lean in degrees. spear: x, y of the hand that leads, its angle (90 is right) and how far
  // it has slid through that hand. R, L: a hand's place along the spear (a number), or a point on the tile.
  const POKE = 24, HIT = 10, DUCK = 7, ATTACK = 16, RISE = 10, IDLE = 30, REST = .8, HIP = [32, 62];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), path = (list, f) => list[0][1].map((_, i) => keys(list.map(([k, v]) => [k, v[i]]), f));
  const STAND = [59, 56, 6, 0], LAID = [58, 74, 88, -33];
  const pose = (a, f) => {
    const base = { d: 0, s: 0, sx: 1, sy: 1, r: 0, spear: STAND, R: 0, L: 0, hip: 1, turn: 0, look: [0, 0], mouth: 'smile', brow: 0 };
    if (a.startsWith('anim_shooting')) {
      const side = a === 'anim_shooting' ? 1 : -1, at = (x, y, r, s) => [40 + side * (x - 40), y, side * r, s];
      const grip = keys([[0, 0], [5, 1], [15, 1], [POKE - 1, 0]], f), rear = 10 * grip;
      return { ...base, r: side * keys([[0, 0], [7, -7], [8, -7], [HIT, 15], [12, 14], [18, -1], [POKE - 1, 0]], f), sy: keys([[0, 1], [7, .95], [HIT, 1.03], [18, 1]], f),
        spear: path([[0, STAND], [6, at(42, 57, 88, 0)], [8, at(39, 57, 90, 0)], [HIT, at(75, 56, 90, 11)], [12, at(74.4, 56, 90, 11)], [17, at(50, 57, 74, 2)], [POKE - 1, STAND]], f),
        R: side > 0 ? 0 : rear, L: side > 0 ? rear : 0, hip: 1 - grip, turn: side * keys([[0, 0], [4, 1], [16, 1], [POKE - 1, 0]], f), mouth: f >= HIT - 1 && f < 17 ? 'shout' : 'smile', brow: keys([[0, 0], [7, 1.4], [15, 1.1], [POKE - 1, 0]], f) };
    }
    // The spear turns first and slides through the hand later, so that it never dips into the ground.
    const lay = d => { const t = Math.max(0, Math.min(1, d)), turned = Math.min(1, 1.4 * t); return [...mix(STAND.slice(0, 2), LAID.slice(0, 2), t), STAND[2] + (LAID[2] - STAND[2]) * turned, LAID[3] * t ** 3]; };
    const down = (d, s, rest = {}) => ({ ...base, d, s, spear: lay(d), R: 0, L: 32 * Math.max(0, Math.min(1, d)), hip: Math.max(0, 1 - 2 * d), brow: 1.2, ...rest });
    if (a === 'anim_duck') return down(keys([[0, 0], [4, 1.08], [DUCK - 1, 1]], f), keys([[2, 0], [5, REST * 1.25], [DUCK - 1, REST]], f), { brow: keys([[0, 0], [4, 1.2]], f) });
    if (a === 'anim_ducked') return down(1 + .04 * wave(f, IDLE), REST + .02 * wave(f, IDLE, .2), { turn: keys([[0, .4], [7, .4], [9, -1], [17, -1], [19, .4], [IDLE - 1, .4]], f) });
    if (a === 'anim_attack') return down(keys([[0, 1], [4, 1.1], [6, .86], [10, .95], [ATTACK - 1, 1]], f), keys([[0, REST], [4, .4], [6, 1.36], [9, 1.26], [ATTACK - 1, REST]], f), { mouth: 'shout', spear: LAID, L: 32 });
    if (a === 'anim_rise') return down(keys([[0, 1], [6, -.06], [RISE - 1, 0]], f), keys([[0, REST], [4, 0]], f), { brow: keys([[0, 1.2], [RISE - 1, 0]], f) });
    const w = wave(f, IDLE);
    return { ...base, sy: 1 - .014 * w, r: 1.3 * wave(f, IDLE, .25), spear: [59 + .4 * w, 56 + .5 * w, 6 + 1.2 * wave(f, IDLE, .1), 0], turn: keys([[0, .35], [10, .35], [12, -1], [19, -1], [21, .35], [IDLE - 1, .35]], f) };
  };
  const put = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const body = p => M.about(40, 77, { sx: p.sx * (1 + .2 * p.d), sy: p.sy * (1 - .55 * p.d), r: p.r });
  // The face keeps its shape: it slides down with the cane, and shifts a little towards where it looks.
  const face = (p, x = 0, y = 0) => { const at = put(body(p), 40.6, 34); return chain(M.move(at[0], at[1] + 1.5 * p.d), M.about(0, 0, { r: p.r, sy: 1 - .08 * p.d }), M.move(-40.6 + x + 1.1 * p.turn, -34 + y)); };
  const spear = p => chain(M.move(p.spear[0], p.spear[1]), M.about(0, 0, { r: p.spear[2] }), M.move(0, -p.spear[3]));
  const shoulder = (p, side) => put(body(p), 40 + side * 5.8, 53);
  const hand = (p, side) => { const on = put(spear(p), 0, (side > 0 ? p.R : p.L) + p.spear[3]); return side > 0 ? on : mix(on, [HIP[0], HIP[1] + 9 * Math.max(0, p.d)], p.hip); };
  const elbow = (p, side) => { const [sx, sy] = shoulder(p, side), [hx, hy] = hand(p, side), dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1, h = Math.sqrt(Math.max(0, LIMB * LIMB - d * d / 4));
    // Elbows point down and away from the cane.
    return [1, -1].map(q => [sx + dx / 2 - q * dy / d * h, sy + dy / 2 + q * dx / d * h]).sort((a, b) => (b[1] + side * b[0]) - (a[1] + side * a[0]))[0]; };
  const limb = (a, b) => chain(M.move(a[0], a[1]), M.about(0, 0, { r: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }), M.about(0, 0, { sx: Math.max(.2, Math.hypot(b[0] - a[0], b[1] - a[1]) / LIMB) }));
  const lay = (part, m, cond = () => true) => (a, f) => { if (a === 'anim_blink') return null; const p = pose(a, f); return cond(p) ? { part, m: m(p) } : null; };
  const stake = (x, y, r, size) => lay('stake', p => chain(M.move(x, y), M.about(0, 0, { r, sx: size, sy: size * p.s })), p => p.s > .15);
  const leaf = (x, y, r, size) => lay('leaf', p => { const [px, py] = put(body(p), x, y), out = Math.abs(r) > 90 ? -1 : 1; return chain(M.move(px, py), M.about(0, 0, { r: r + p.r * .4 + out * 14 * Math.max(0, p.d), sx: size, sy: size * out })); });
  kit.write(12, [['anim_idle', IDLE], ['anim_shooting', POKE], ['anim_shooting_back', POKE], ['anim_duck', DUCK], ['anim_ducked', IDLE], ['anim_attack', ATTACK], ['anim_rise', RISE], ['anim_blink', 4]], [
    ['BambooSprout_stake0', stake(20, 75, -26, .95)],
    ['BambooSprout_stake1', stake(61, 75, 26, .95)],
    ['BambooSprout_stake2', stake(28, 74, -10, 1.12)],
    ['BambooSprout_stake3', stake(53, 74, 10, 1.12)],
    ['BambooSprout_leaf0', leaf(34.6, 21, 204, 1)],
    ['BambooSprout_leaf1', leaf(45.4, 21, -34, .85)],
    ['BambooSprout_leaf2', leaf(34, 65, 212, .8)],
    ['BambooSprout_tip', lay('tip', body)],
    ['anim_face', lay('body', body)],
    ['anim_eyes', lay('eyes', p => face(p))],
    ['anim_eyes_pupil0', lay('pupil', p => chain(face(p, 1.7 * p.turn), M.move(35.9, 33)))],
    ['anim_eyes_pupil1', lay('pupil', p => chain(face(p, 1.7 * p.turn), M.move(45.9, 32.8)))],
    ['BambooSprout_blink', a => a === 'anim_blink' ? { part: 'eyes_shut' } : null],
    ['BambooSprout_brows', lay('brows', p => face(p, 0, p.brow))],
    ['BambooSprout_smile', lay('smile', p => face(p), p => p.mouth === 'smile')],
    ['BambooSprout_shout', lay('shout', p => face(p), p => p.mouth === 'shout')],
    ['BambooSprout_stake4', stake(12, 76, -44, .75)],
    ['BambooSprout_stake5', stake(69, 76, 44, .75)],
    ['BambooSprout_husk', lay('husk', p => M.about(40, 78, { sx: 1 + .12 * p.d, sy: 1 - .1 * p.d }))],
    ...[-1, 1].flatMap(side => [
      [`BambooSprout_upperarm${side}`, lay('arm', p => limb(shoulder(p, side), elbow(p, side)))],
      [`BambooSprout_forearm${side}`, lay('arm', p => limb(elbow(p, side), hand(p, side)))]]),
    ['BambooSprout_spear', lay('spear', spear)],
    ...[-1, 1].map(side => [`BambooSprout_hand${side}`, lay('hand', p => chain(M.move(...hand(p, side)), M.about(0, 0, { r: p.spear[2] - 6, sx: side })))]),
  ]);
  console.log('built BambooSprout');
})().catch(e => { console.error(e); process.exit(1); });
