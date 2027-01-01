// Builds the Flash Zombie and the blur it leaves behind when it dashes.
//   node art/FlashZombie/build.js
// It moves like the Football Zombie, whose animation is read from Zombie_football.reanim.compiled. The helmet and the pads are left out, the
// clothes are recoloured, and the torso and the mask are new. Every part is drawn in the pixel space of the football image it replaces.
// The blur is made from the silhouette of the dashing zombie, smeared to the right.
const fs = require('fs');
const { Kit, M, ease, lin, ink, soft, load, range, draw, screenshot, IMG, DEF } = require('../tools/plantkit');
const { decode, encode, crop } = require('../tools/render');
const reanim = require('../tools/reanim');

// ---- colours: brightness 0..1 to a painted red or yellow
const ramp = stops => v => {
  v = Math.max(0, Math.min(1, v)) * (stops.length - 1); const i = Math.min(Math.floor(v), stops.length - 2), u = v - i;
  return [0, 1, 2].map(k => stops[i][k] + (stops[i + 1][k] - stops[i][k]) * u); };
const RED = ramp([[18, 5, 6], [104, 10, 14], [186, 20, 24], [230, 50, 40], [255, 142, 116]]);
const YELLOW = ramp([[24, 16, 4], [140, 80, 0], [226, 150, 8], [255, 208, 44], [255, 244, 172]]);

const kit = new Kit('FlashZombie');
// A football image in new colours: `to` gives the colour for (brightness, saturation).
const recolour = (id, file, to) => {
  const image = decode(fs.readFileSync(`${IMG}${file}.png`)), px = image.px;
  for (let i = 0; i < px.length; i += 4) {
    const hi = Math.max(px[i], px[i + 1], px[i + 2]) / 255, lo = Math.min(px[i], px[i + 1], px[i + 2]) / 255, c = to(hi, hi ? (hi - lo) / hi : 0);
    for (let k = 0; k < 3; k++) px[i + k] = Math.round(c[k]);
  }
  fs.writeFileSync(kit.file(id), encode(image));
  kit.use(id, `FlashZombie_${id}`);
};
const cloth = gain => hi => RED(hi * gain);
const glove = (hi, sat) => sat > .35 || hi < .3 ? YELLOW(hi * .86) : RED(hi * .7);
const boot = hi => YELLOW(hi < .1 ? hi : hi * 1.9 + .06);
const FB = 'Zombie_football_', FBL = 'zombie_football_';
recolour('arm_far_lower', `${FB}leftarm_lower`, cloth(1.25));
recolour('hand_far', `${FB}leftarm_hand`, glove);
recolour('hand_far_eat', `${FB}leftarm_eatinghand`, glove);
recolour('arm_near_lower', `${FBL}rightarm_lower`, cloth(1.25));
recolour('hand_near', `${FBL}rightarm_hand`, glove);
recolour('hand_near_eat', `${FB}outerarm_eatinghand`, glove);
recolour('hips', `${FB}lowerbody`, cloth(.72));
for (const [side, name] of [['far', 'leftleg'], ['near', 'rightleg']]) {
  recolour(`thigh_${side}`, `${FB}${name}_upper`, cloth(side === 'far' ? .62 : .74));
  recolour(`shin_${side}`, `${FB}${name}_lower`, cloth(.8));
  recolour(`boot_${side}`, `${FB}${name}_foot`, boot);
}
kit.use('head', 'Zombie_football_head');
kit.use('jaw', 'Zombie_jaw');

// ---- torso
const INK = '#170606';
const bolt = (x, y, s, r = 0, w = 1.6) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M5 -16L-8 3L-1 3L-6 17L9 -4L1.500 -4Z" fill="#ffd62e" stroke="${INK}" stroke-width="${w / s}" stroke-linejoin="round"/><path d="M3.500 -12L-5 1.500L0 1.500" fill="none" stroke="#fff6bf" stroke-width="1.500"/></g>`;
const skin = lin([[0, '#93a37d'], [1, '#5d6b4c']]);
const torso = 'M50 36C44 43 43 51 48 60C52 67 53 74 52 84C64 88 81 87 94 80C91 72 92 66 93 58C94 47 90 39 81 34C70 28 57 29 50 36Z';
kit.part('torso', 36, 22, 68, 70, ink(torso, lin([[0, '#f0453a'], [.45, '#cf1b1f'], [1, '#8d0d12']], 0, 0, .9, 1),
  soft('M100 30C88 44 90 66 84 90L104 90Z', '#4b0508', 4, .8) + soft('M50 38C46 46 47 54 52 62L58 60C54 52 54 44 58 38Z', '#ff9a80', 2.5, .75) +
  soft('M46 62C54 68 66 70 78 66L76 72C64 76 54 74 48 70Z', '#5e060a', 2, .55) +
  `<path d="M50 77C64 82 82 81 98 73L99 82C82 90 64 91 50 86Z" fill="#ffc91f" stroke="${INK}" stroke-width="1.600"/>` +
  `<defs>${skin.def}</defs><path d="M73 69L77 62L80.500 65.500L84 59L86.500 65L91 66L86 70.500L84.500 74L80 70.500L77 73Z" fill="${skin.ref}" stroke="${INK}" stroke-width="1.300" stroke-linejoin="round"/>` + bolt(62, 54, .98, 8)));

// ---- upper arms, from the shoulder at the top to the elbow. The far one is hidden behind the torso at the shoulder; when the lower arm
// is lost, the second image takes its place, so both have the same box.
const sleeve = (d, light) => ink(d, lin([[0, '#ef463b'], [.55, '#c8191d'], [1, '#8d0d12']], 0, 0, 1, 0), light, { w: 1.8, color: INK });
kit.part('arm_far_upper', -8, -16, 32, 40, sleeve('M4 -11C9 -13 14 -10 13 -4L10 9C9 15 6 18 2 16C-2 14 -1 10 0 6Z', ''));
kit.part('arm_far_upper2', -8, -16, 32, 40, ink('M2 7L0 14C-3 14 -4 18 -1 19C0 22 4 22 4.500 19C8 19 8 15 6 14L7 8Z', '#f2ead6', '', { w: 1.5, color: INK }) +
  sleeve('M4 -11C9 -13 14 -10 13 -4L10.500 7L8 5L6 10L3.500 6L0 8.500Z', ''));
kit.part('arm_near_upper', -10, -14, 34, 38, sleeve('M-2 -3C-2 -9 13 -10 14 -2C14.500 4 13 9 11 14C9 19 1 18 .5 13C.2 8 -1.500 3 -2 -3Z', soft('M1 -5C4 -8 9 -7 10 -3L4 3Z', '#ff9a80', 1.4, .8)));

// ---- mask: it leaves the eyes, the nose and the mouth free, and sits on the head
const mask = 'M1 25C2 12 12 1 28 0C43 -1 53 11 53 26C53 37 49 46 41 52L36 51C40 45 39 40 34 38C29 39 25 37 23 32L16 27L13 31C10 36 4 36 1 33Z' +
  'M8.500 21.500C5 21.500 2.500 24.500 2.500 28C2.500 31.500 5 34 8.500 34C12 34 14.500 31.500 14.500 28C14.500 24.500 12 21.500 8.500 21.500Z' +
  'M34 15.500C28.500 15.500 24.500 19.800 24.500 25C24.500 30.500 28.500 34.500 34 34.500C39.500 34.500 43.500 30.500 43.500 25C43.500 19.800 39.500 15.500 34 15.500Z';
const maskFill = lin([[0, '#ee4338'], [.5, '#cc191d'], [1, '#850b10']], .1, 0, .8, 1);
const maskArt = `<defs>${maskFill.def}<clipPath id="mk"><path clip-rule="evenodd" d="${mask}"/></clipPath></defs>
  <g transform="translate(47 17) rotate(48)"><path d="M-6 6L-5 -7L1 -3L2 -24L9 -2L4 -4L6 8Z" fill="#ffd62e" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/><path d="M-3 -2L2.500 0L3.500 -16" fill="none" stroke="#fff6bf" stroke-width="1.400"/></g>
  <path d="${mask}" fill="${maskFill.ref}" fill-rule="evenodd"/><g clip-path="url(#mk)">${soft('M10 8C18 2 30 1 38 4C30 6 18 9 11 17Z', '#ffab94', 1.8, .85)}${soft('M58 14C52 30 48 42 36 56L60 56Z', '#4b0508', 3.5, .8)}</g>
  <path d="${mask}" fill="none" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/>`;
kit.part('mask', -6, -18, 78, 76, maskArt);
// What flies off when the zombie loses its head.
const image = (file, x, y, w, h, turn = 0) => `<image href="file:///${IMG}${file}.png" x="${x}" y="${y}" width="${w}" height="${h}" transform="rotate(${turn} ${x} ${y})"/>`;
kit.part('losthead', -8, -20, 80, 84, image('Zombie_football_head', 0, 0, 53, 52) + image('Zombie_jaw', 13, 43, 32, 15, -3) + maskArt);

// ---- motion
const football = load('Zombie_football'), deg = Math.PI / 180;
const frame = (track, anim, f) => { const t = football.tracks.find(t => t.name.toLowerCase() === track); const o = t.t[range(football, anim)[0] + f];
  return o.f < 0 ? null : { i: o.i, m: [Math.cos(o.kx * deg) * o.sx, Math.sin(o.kx * deg) * o.sx, -Math.sin(o.ky * deg) * o.sy, Math.cos(o.ky * deg) * o.sy, o.x, o.y] }; };
const DASH = 12, walkFrame = f => Math.floor(f * range(football, 'anim_walk')[1] / DASH), runHeight = f => frame('zombie_football_lowerbody', 'anim_walk', f).m[5];
const RUN_HEIGHT = 66, BOUNCE = .8, frames = a => a === 'anim_flash' ? DASH : range(football, a)[1];
// Without the pads the arms start closer to the neck.
const FAR = [20, 0], NEAR = [-10, 0];
const part = (track, id, { shift = [0, 0], eat = null, lean = 1, arm = 0 } = {}) => (anim, f) => {
  const dash = anim === 'anim_flash', o = dash ? frame(track, 'anim_walk', walkFrame(f)) : frame(track, anim, f);
  if (!o) return null;
  let m = M.mul(M.move(...shift), o.m);
  // Dashing: the body leans into the run, and it bounces much less, so that it stays in front of its blur.
  if (dash) m = M.mul(M.about(66, 96, { r: -13 * lean, dy: BOUNCE * (RUN_HEIGHT - runHeight(walkFrame(f))) }), m);
  return { part: eat && /EATING/.test(o.i) ? eat : id, m };
};
// ---- the blur
// The silhouette of the dashing zombie, smeared to the right in streaks of yellow and red. The game drops one of these every few pixels, so
// that they overlap to one long blur, and each of them fades on its own: the oldest part, at the far end, first.
async function buildTrail() {
  const X = -40, Y = -50, W = 300, H = 230, pose = await screenshot(`<body style="margin:0">${draw('FlashZombie', 'anim_flash', 4, -X, -Y)}`, Math.max(W, 500), Math.max(H, 500), null);
  const out = { w: W, h: H, px: Buffer.alloc(W * H * 4) }, noise = (y, k) => .5 + .22 * Math.sin(y * .19 + k) + .16 * Math.sin(y * .47 + k * 2.3) + .12 * Math.sin(y * 1.13 + k * 5.1);
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) {
    const length = 26 + 70 * noise(y, 1.7) ** 2, heat = noise(y, 4.1); let v = 0;
    for (let x = 0; x < W; x++) {
      const alpha = pose.px[(y * pose.w + x) * 4 + 3] / 255; v = Math.max(alpha, v - 1 / length);
      if (v <= .02) continue;
      // Yellow where it is dense, red towards the end of a streak.
      const t = ease((heat - .3) * 2.2) * (.35 + .65 * v), a = ease(v), i = (y * W + x) * 4;
      out.px[i] = 236 + 19 * t; out.px[i + 1] = 34 + 176 * t; out.px[i + 2] = 20 + 24 * t; out.px[i + 3] = Math.round(255 * a);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  x0 -= 1; y0 -= 1; x1 += 2; y1 += 2;
  const trail = new Kit('FlashTrail'), N = 20, BEHIND = 12;
  fs.writeFileSync(trail.file('smear'), encode(crop(out, x0, y0, x1 - x0, y1 - y0)));
  trail.use('smear', 'FlashTrail_smear', X + x0 + BEHIND, Y + y0);
  trail.write(50, [['anim_idle', N]], [['smear', (a, f) => ({ part: 'smear', a: .5 * (1 - ease(f / (N - 1))) })]]);
}

(async () => {
  await kit.renderParts();
  const anims = ['anim_idle', 'anim_walk', 'anim_eat', 'anim_death', 'anim_flash'].map(a => [a, frames(a)]);
  const F = 'zombie_football_';
  const r = kit.write(football.fps, anims, [
    ['flash_farleg_foot', part(`${F}leftleg_foot`, 'boot_far', { lean: .35 })],
    ['flash_farleg_lower', part(`${F}leftleg_lower`, 'shin_far', { lean: .35 })],
    ['flash_farleg_upper', part(`${F}leftleg_upper`, 'thigh_far', { lean: .35 })],
    ['flash_hips', part(`${F}lowerbody`, 'hips', { lean: .6 })],
    ['flash_nearleg_lower', part(`${F}rightleg_lower`, 'shin_near', { lean: .35 })],
    ['flash_nearleg_foot', part(`${F}rightleg_foot`, 'boot_near', { lean: .35 })],
    ['flash_nearleg_upper', part(`${F}rightleg_upper`, 'thigh_near', { lean: .35 })],
    ['flash_fararm_upper', part(`${F}leftarm_upper`, 'arm_far_upper', { shift: FAR })],
    ['flash_fararm_lower', part(`${F}leftarm_lower`, 'arm_far_lower', { shift: FAR })],
    ['flash_body', part(`${F}upperbody`, 'torso')],
    ['anim_head1', part('anim_head1', 'head')],
    ['anim_head2', part('anim_head2', 'jaw')],
    ['anim_hair', part('anim_head1', 'mask')],
    ['flash_fararm_hand', part(`${F}leftarm_hand`, 'hand_far', { shift: FAR, eat: 'hand_far_eat' })],
    ['flash_neararm_upper', part(`${F}rightarm_upper`, 'arm_near_upper', { shift: NEAR })],
    ['flash_neararm_lower', part(`${F}rightarm_lower`, 'arm_near_lower', { shift: NEAR })],
    ['flash_neararm_hand', part(`${F}rightarm_hand`, 'hand_near', { shift: NEAR, eat: 'hand_near_eat' })],
  ]);
  // How far a step carries the zombie, for the walk only.
  const ground = football.tracks.find(t => t.name === '_ground').t, start = range(football, 'anim_walk')[0];
  r.tracks.splice(anims.length, 0, { name: '_ground', t: anims.flatMap(([a, n]) => Array.from({ length: n }, (_, f) => a === 'anim_walk' ? { f: 0, x: ground[start + f].x } : { f: -1 })) });
  // The game blends angles without looking for the shorter way round.
  for (const t of r.tracks) for (let i = 1; i < t.t.length; i++) for (const k of ['kx', 'ky']) if (t.t[i][k] !== undefined && t.t[i - 1][k] !== undefined) while (Math.abs(t.t[i][k] - t.t[i - 1][k]) > 180) t.t[i][k] += t.t[i][k] < t.t[i - 1][k] ? 360 : -360;
  reanim.writeXml(r, `${DEF}FlashZombie.reanim`); reanim.writeCompiled(reanim.readXml(`${DEF}FlashZombie.reanim`), `${DEF}FlashZombie.reanim.compiled`);
  await buildTrail();
})();
