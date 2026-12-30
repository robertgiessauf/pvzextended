// Builds the head of the Torchwood-head zombie: the Torchwood plant's animation with a stump that has no roots.
//   node art/TorchwoodHead/build.js
// The stump is drawn in the pixel space of Torchwood_body.png, so the face, fire and sparks of the plant still fit.
const fs = require('fs');
const { Kit, soft, line, IMG, DEF } = require('../tools/plantkit');
const reanim = require('../tools/reanim');

const W = 96, H = 71, kit = new Kit('TorchwoodHead');
const original = `<image width="${W}" height="${H}" href="data:image/png;base64,${fs.readFileSync(IMG + 'Torchwood_body.png').toString('base64')}"/>`;
// Above y = 42 the original outline is kept; below it the trunk narrows a little and ends in broken wood.
const lower = 'M22 40C21.5 46 23 52 26 57L30 58.5L33 62L39 61.5L44 64L50 62.5L56 63.5L61 60.5L66 60L69 56C73 52 75 47 74.5 40';
kit.part('body', 0, 0, W, H,
  `<defs><clipPath id="trunk"><path d="M0 0H96V40H0Z"/><path d="${lower}Z"/></clipPath><clipPath id="lower"><path d="${lower}Z"/></clipPath></defs>` +
  `<g clip-path="url(#trunk)">${original}</g><g clip-path="url(#lower)">` +
  // Paint bark over the two front roots.
  soft('M18 51C26 48 32 50 34 57L36 68L14 68Z M44 68C45 56 48 49 53 45.5C58 42.5 64 43 68 46L80 44L80 68Z', '#54300a', 1.2) +
  soft('M63 45L80 40L80 68L62 68C66 60 65 52 63 45Z', '#3a2012', 2.5, .9) +
  soft('M20 58C34 62 60 62 76 53L80 72L16 72Z', '#2a160a', 2, .7) + soft('M26 46C29 45 32 49 33 56C30 55 27 52 26 46Z', '#8a5210', 1.4, .7) +
  soft('M48 50C51 47 54 47 55 50C54 54 52 57 50 58C48 56 47 53 48 50Z', '#7a480e', 1.6, .6) +
  line('M57 46C56 51 57 55 55 61', '#2c1708', 1.3, .85) + line('M58.3 47C57.6 51 58 54 57 58', '#9a5c12', .9, .6) +
  line('M66 45C67 49 65 53 65 58', '#241206', 1.2, .8) + line('M46 53C47 56 46 58 46 62', '#2c1708', 1.1, .7) + line('M31 51C32 54 32 57 34 60', '#2c1708', 1.1, .7) +
  '</g>' + line(lower.replace('M22 40', 'M22 41').replace('74.5 40', '74.5 43'), '#1a0d06', 1.6));

(async () => {
  await kit.renderParts();
  const r = reanim.readCompiled(`${DEF}Torchwood.reanim.compiled`);
  for (const track of r.tracks) for (const t of track.t) if (t.i === 'IMAGE_REANIM_TORCHWOOD_BODY') t.i = kit.image('body');
  reanim.writeXml(r, `${DEF}TorchwoodHead.reanim`);
  reanim.writeCompiled(reanim.readXml(`${DEF}TorchwoodHead.reanim`), `${DEF}TorchwoodHead.reanim.compiled`);
})();
