// Builds the Flash Zombie and the blur it leaves behind when it dashes.
//   node art/FlashZombie/build-sprinter.js
// An undead track runner: singlet with a start number, shorts, sweatband and running shoes. It moves like the Football Zombie, whose animation
// is read from Zombie_football.reanim.compiled. The helmet and the pads are left out, arms and legs become bare skin, and the torso, the upper
// arms and the sweatband are new. Every part is drawn in the pixel space of the football image it replaces.
// The blur is made from the silhouette of the dashing zombie, smeared to the right.
const fs = require('fs');
const { Kit, M, ease, lin, ink, soft, line, ell, load, range, draw, screenshot, IMG, DEF } = require('../tools/plantkit');
const { decode, encode, crop } = require('../tools/render');
const reanim = require('../tools/reanim');

// ---- colours: brightness 0..1 to a painted colour
const ramp = stops => v => {
  v = Math.max(0, Math.min(1, v)) * (stops.length - 1); const i = Math.min(Math.floor(v), stops.length - 2), u = v - i;
  return [0, 1, 2].map(k => stops[i][k] + (stops[i + 1][k] - stops[i][k]) * u); };
const SKIN = ramp([[16, 20, 12], [68, 80, 54], [108, 125, 86], [146, 162, 122], [192, 206, 168]]);
const NAVY = ramp([[8, 10, 22], [24, 30, 62], [40, 52, 102], [66, 84, 146], [130, 150, 204]]);
const ORANGE = ramp([[26, 12, 4], [136, 58, 6], [222, 106, 14], [250, 150, 44], [255, 214, 146]]);
const WHITE = ramp([[24, 24, 26], [110, 108, 112], [178, 176, 176], [224, 222, 216], [252, 250, 244]]);

const kit = new Kit('FlashZombie');
// A football image in new colours: `to` gives the colour for (brightness, saturation, x, y), with x and y from 0 to 1.
const recolour = (id, file, to) => {
  const image = decode(fs.readFileSync(`${IMG}${file}.png`)), px = image.px;
  for (let i = 0; i < px.length; i += 4) {
    const hi = Math.max(px[i], px[i + 1], px[i + 2]) / 255, lo = Math.min(px[i], px[i + 1], px[i + 2]) / 255, c = to(hi, hi ? (hi - lo) / hi : 0, (i / 4 % image.w) / image.w, Math.floor(i / 4 / image.w) / image.h);
    for (let k = 0; k < 3; k++) px[i + k] = Math.round(c[k]);
  }
  fs.writeFileSync(kit.file(id), encode(image));
  kit.use(id, `FlashZombie_${id}`);
};
const keep = (hi, sat) => SKIN(hi * 1.15);
// Red gloves become bare hands, their white cuffs wristbands.
const hand = (hi, sat) => sat > .35 || hi < .3 ? SKIN(hi * .82) : ORANGE(hi * .7);
const boot = hi => ORANGE(hi < .1 ? hi : hi * 1.9 + .06);
// `down` runs from the hip to the knee, or from the knee to the ankle.
const thigh = (gain, down) => (hi, sat, x, y) => down(x, y) < .5 ? NAVY(hi * gain) : down(x, y) < .57 ? WHITE(hi * gain) : SKIN(hi * gain);
const shin = gain => (hi, sat, x, y) => y < .5 ? SKIN(hi * gain) : y > .62 && y < .74 ? ORANGE(hi * gain) : WHITE(hi * gain);
const FB = 'Zombie_football_', FBL = 'zombie_football_';
recolour('arm_far_lower', `${FB}leftarm_lower`, keep);
recolour('hand_far', `${FB}leftarm_hand`, hand);
recolour('hand_far_eat', `${FB}leftarm_eatinghand`, hand);
recolour('arm_near_lower', `${FBL}rightarm_lower`, keep);
recolour('hand_near', `${FBL}rightarm_hand`, hand);
recolour('hand_near_eat', `${FB}outerarm_eatinghand`, hand);
recolour('hips', `${FB}lowerbody`, hi => NAVY(hi * .72));
for (const [side, name] of [['far', 'leftleg'], ['near', 'rightleg']]) {
  recolour(`thigh_${side}`, `${FB}${name}_upper`, side === 'far' ? thigh(.66, (x, y) => (1 - x + y) / 2) : thigh(.78, (x, y) => y));
  recolour(`shin_${side}`, `${FB}${name}_lower`, shin(side === 'far' ? .85 : 1));
  recolour(`boot_${side}`, `${FB}${name}_foot`, boot);
}
kit.use('head', 'Zombie_football_head');
kit.use('jaw', 'Zombie_jaw');

// ---- torso
const INK = '#0f1410';
const skin = lin([[0, '#93a37d'], [1, '#5d6b4c']]);
const torso = 'M50 36C44 43 43 51 48 60C52 67 53 74 52 84C64 88 81 87 94 80C91 72 92 66 93 58C94 47 90 39 81 34C70 28 57 29 50 36Z';
kit.part('torso', 36, 22, 68, 70, ink(torso, lin([[0, '#3fc0b2'], [.45, '#1f9488'], [1, '#0f5c58']], 0, 0, .9, 1),
  soft('M100 30C88 44 90 66 84 90L104 90Z', '#06302f', 4, .8) + soft('M50 38C46 46 47 54 52 62L58 60C54 52 54 44 58 38Z', '#a5efe2', 2.5, .7) +
  // A white stripe down the side, and bare skin at the neck and through a tear.
  `<path d="M84 33C89 46 85 60 88 84L93 82C90 66 92 52 89 38Z" fill="#e9ece2" opacity=".9"/><defs>${skin.def}</defs><path d="M48 38C54 46 68 46 76 31L60 26Z" fill="${skin.ref}" stroke="${INK}" stroke-width="1.400"/>` +
  `<path d="M75 84L77 77L80 80L83 74L85 80L89 81L87 88Z" fill="${skin.ref}" stroke="${INK}" stroke-width="1.200" stroke-linejoin="round"/>`) +
  // The start number, pinned on askew.
  `<g transform="rotate(-7 64 62)"><path d="M52 51L77 51.500L76.500 69L72 72.500L52 72Z" fill="#f4f1e4" stroke="${INK}" stroke-width="1.500" stroke-linejoin="round"/><path d="M76.500 69L72 72.500L71.500 68.500Z" fill="#c9c4b0" stroke="${INK}" stroke-width="1"/>
  <path d="M57.500 57L60.500 55V68M57.500 68.200H63.500M66.500 56.500C70.500 53.500 74 58 69.500 61C75 62 72.500 70 66 67" fill="none" stroke="#1d2550" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="54.500" cy="53.500" r="1" fill="#6b6b6b"/><circle cx="74.500" cy="54" r="1" fill="#6b6b6b"/></g>`);

// ---- upper arms, from the shoulder at the top to the elbow. The far one is hidden behind the torso at the shoulder; when the lower arm
// is lost, the second image takes its place, so both have the same box.
const bare = (d, light) => ink(d, lin([[0, '#a3b38b'], [.55, '#7f9068'], [1, '#56643f']], 0, 0, 1, 0), light, { w: 1.8, color: INK });
kit.part('arm_far_upper', -8, -16, 32, 40, bare('M4 -11C9 -13 14 -10 13 -4L10 9C9 15 6 18 2 16C-2 14 -1 10 0 6Z', ''));
kit.part('arm_far_upper2', -8, -16, 32, 40, ink('M2 7L0 14C-3 14 -4 18 -1 19C0 22 4 22 4.500 19C8 19 8 15 6 14L7 8Z', '#f2ead6', '', { w: 1.5, color: INK }) +
  bare('M4 -11C9 -13 14 -10 13 -4L10.500 7L8 5L6 10L3.500 6L0 8.500Z', ''));
kit.part('arm_near_upper', -10, -14, 34, 38, bare('M-2 -3C-2 -9 13 -10 14 -2C14.500 4 13 9 11 14C9 19 1 18 .5 13C.2 8 -1.500 3 -2 -3Z', soft('M1 -5C4 -8 9 -7 10 -3L4 3Z', '#c9d6b2', 1.4, .8)));

// ---- sweatband, tied at the back of the head, and what is left of the hair
const band = 'M2 25C3 17 9 11 18 8C30 4 44 6 52.500 15L53.500 24C45 14 31 12 20 16C12 19 6 22 2 25Z';
const bandArt = line('M22 3C20 -4 15 -8 9 -9M27 1C27 -6 25 -11 20 -15M32 1C34 -5 34 -10 31 -15M37 3C41 -2 42 -6 41 -11', INK, 2.6) +
  ink('M51 17C60 11 68 17 79 10L80 17C70 23 61 19 53 22Z', lin([[0, '#f08a24'], [1, '#b85a0c']]), '', { w: 1.5, color: INK }) +
  ink('M51 19C59 20 64 28 74 27L71 33C62 33 57 27 51 24Z', lin([[0, '#f9a13c'], [1, '#c4640f']]), '', { w: 1.5, color: INK }) +
  ink(band, lin([[0, '#ffb04e'], [.6, '#f0861f'], [1, '#b85a0c']]), line('M1 22C10 12 34 6 55 20', '#fbf6e6', 2.6), { w: 1.6, color: INK }) +
  ink(ell(52.5, 19.5, 3.6, 4.4), '#f0861f', '', { w: 1.5, color: INK });
kit.part('band', -4, -20, 90, 58, bandArt);
// What flies off when the zombie loses its head.
const image = (file, x, y, w, h, turn = 0) => `<image href="file:///${IMG}${file}.png" x="${x}" y="${y}" width="${w}" height="${h}" transform="rotate(${turn} ${x} ${y})"/>`;
kit.part('losthead', -8, -20, 94, 84, image('Zombie_football_head', 0, 0, 53, 52) + image('Zombie_jaw', 13, 43, 32, 15, -3) + bandArt);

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
    ['anim_hair', part('anim_head1', 'band')],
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
