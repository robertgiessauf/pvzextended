// Builds the Ghost Wizard zombie: a purple recolour of the plain zombie's clothes, a hood, and the staff animation.
//   node art/GhostWizard/build.js
// The clothes and hood replace images of the "Zombie" animation (see Zombie::SetupReanimLayers), so they are drawn in the pixel space of
// the image they replace: Zombie_body and the sleeves, and Zombie_bucket1 for the hood.
// The staff is its own animation, attached to the "Zombie_flaghand" track and drawn in the zombie's coordinates.
const fs = require('fs');
const { Kit, M, wave, lin, rad, ink, soft, line, ell, IMG } = require('../tools/plantkit');
const { decode, encode } = require('../tools/render');

// ---- clothes: brown cloth turns purple, the shirt and tie turn dark
for (const id of ['body', 'outerarm_upper', 'outerarm_upper2', 'outerarm_lower', 'innerarm_screendoor']) {
  const image = decode(fs.readFileSync(`${IMG}Zombie_${id}.png`)), px = image.px;
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], g = px[i + 1], b = px[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), sat = hi ? (hi - lo) / hi : 0;
    if (sat > .3 && r >= g && g >= b - 6 && hi > 24) { px[i] = Math.min(255, hi * .86); px[i + 1] = hi * .42; px[i + 2] = Math.min(255, hi * 1.3); }
    else if (id === 'body' && hi > 40) { px[i] = hi * .32; px[i + 1] = hi * .24; px[i + 2] = hi * .42; }
  }
  fs.writeFileSync(`${IMG}GhostWizard_${id}.png`, encode(image));
}

const kit = new Kit('GhostWizard');

// ---- hood: the zombie's head fills about (7, 21) to (60, 69) here and looks left
const hood = 'M5 45C3 31 11 16 27 11C39 7 53 2 71 6C67 10 66 13 67 18C73 29 74 45 70 57C67 67 60 75 49 79C52 69 51 60 47 52C43 40 33 33 20 34C13 35 8 39 5 45Z';
kit.part('hood', 0, 0, 80, 84,
  ink(hood, lin([[0, '#7d44b0'], [.55, '#54297f'], [1, '#371a58']], 0, 0, .6, 1),
    soft('M50 80C60 70 58 50 48 40C40 31 26 28 8 40L4 50L30 40L46 60Z', '#1c0b33', 3, .85) +
    soft('M14 27C24 16 40 12 58 11C46 17 30 20 16 31Z', '#c08af0', 2.4, .8) +
    soft('M76 20C74 40 74 60 56 78L80 80Z', '#1c0b33', 3, .6)) +
  line('M54 14C61 24 64 38 61 52', '#2a1246', 1.5, .7) + line('M44 15C52 23 56 33 56 42', '#2a1246', 1.3, .5) +
  line('M6 43C12 35 24 32 34 36C44 41 50 52 50 66', '#d8b04a', 1.7, .95));

// ---- staff: the hand holds it at about (0, 55)
const wood = 'M-4 -6C-1 -4 0 2 -1 10C-3 22 3 30 1 42C-1 56 3 66 2 78C2 88 5 96 4 104L-1 104C-2 94 -3 86 -3 77C-3 66 -6 56 -4 42C-3 32 -7 22 -6 10C-6 3 -7 -1 -9 -4Z';
const claw = 'M-6 2C-14 1 -20 -6 -19 -17C-15 -10 -12 -7 -7 -6C-5 -5 -2 -5 0 -6C5 -8 8 -12 10 -19C13 -8 8 1 0 3Z';
kit.part('staff', -26, -26, 44, 136,
  ink(wood, lin([[0, '#8a6a4a'], [1, '#3d2a1c']], 0, 0, 1, 0), line('M-3 14C-2 28 0 34 -1 46M-1 60C0 72 1 84 1 98', '#24170e', 1, .7), { w: 2 }) +
  ink(claw, lin([[0, '#a08058'], [1, '#4a3322']]), '', { w: 2 }));
kit.part('orb', -18, -30, 26, 26, ink(ell(-5, -17, 8.5), rad([[0, '#f4ffe0'], [.35, '#9dff6a'], [1, '#1f8a3a']], .38, .32, .75),
  soft(ell(-8, -20, 2.6, 2), '#ffffff', .8, .95), { w: 1.8, color: '#0d3a1c' }));
kit.part('glow', -37, -49, 64, 64, `${(g => `<defs>${g.def}</defs><path d="${ell(-5, -17, 30)}" fill="${g.ref}"/>`)(rad([[0, '#a6ff70', .75], [.45, '#63e84a', .3], [1, '#3fd040', 0]]))}`);
kit.use('hand', 'Zombie_flaghand');

(async () => {
  await kit.renderParts();
  const N = 24, tilt = M.about(0, 55, { r: -8 });
  // The hand again, on top of the staff, exactly where the zombie's own hand is in the first frame of its animation.
  const hand = [Math.cos(-32 * Math.PI / 180) * .799, Math.sin(-32 * Math.PI / 180) * .799, -Math.sin(-32 * Math.PI / 180) * .799, Math.cos(-32 * Math.PI / 180) * .799, -9.2, 50.1];
  kit.write(12, [['anim_idle', N]], [
    ['staff', () => ({ part: 'staff', m: tilt })],
    ['orb', () => ({ part: 'orb', m: tilt })],
    ['glow', (a, f) => ({ part: 'glow', a: .7 + .3 * wave(f, N), m: M.mul(tilt, M.about(-5, -17, { sx: 1 + .1 * wave(f, N), sy: 1 + .1 * wave(f, N) })) })],
    ['hand', () => ({ part: 'hand', m: hand })],
  ]);
})();
