// Builds a reanimation from SVG layers that are all drawn in one shared coordinate space (the 80x80 lawn tile, y down).
//   const kit = new Kit('VoltShroom'); kit.part('body', x, y, w, h, svg) ... ; await kit.renderParts(); kit.write(fps, anims, tracks)
const fs = require('fs'), path = require('path');
const { screenshot, crop, encode, decode } = require('./render');
const reanim = require('./reanim');
const ROOT = path.join(__dirname, '../..').replace(/\\/g, '/'), IMG = ROOT + '/Debug/reanim/', DEF = ROOT + '/Debug/compiled/reanim/';

// ---- 2D matrices as [a, b, c, d, e, f], the same layout as SVG/CSS matrix()
const M = {
  id: () => [1, 0, 0, 1, 0, 0],
  mul: (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]],
  move: (x, y) => [1, 0, 0, 1, x, y],
  // Rotate by r degrees clockwise, scale by sx/sy and lean by k (sideways shift per unit of height), all around (px, py), then move by (dx, dy).
  about: (px, py, { r = 0, sx = 1, sy = 1, k = 0, dx = 0, dy = 0 } = {}) => {
    const c = Math.cos(r * Math.PI / 180), s = Math.sin(r * Math.PI / 180);
    return [M.move(px + dx, py + dy), [c, s, -s, c, 0, 0], [1, 0, -k, 1, 0, 0], [sx, 0, 0, sy, 0, 0], M.move(-px, -py)].reduce(M.mul);
  },
};
const chain = (...ms) => ms.reduce(M.mul);
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// Smooth interpolation through [frame, value] keys.
const keys = (list, f) => { if (f <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (f <= list[i][0]) { const [a, u] = list[i - 1], [b, v] = list[i]; return u + (v - u) * ease((f - a) / (b - a)); } return list[list.length - 1][1]; };
const wave = (f, n, phase = 0, cycles = 1) => Math.sin(2 * Math.PI * (f / n * cycles + phase));

// ---- drawing helpers
const INK = '#141c10';
let uid = 0;
const lin = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => { const id = 'g' + ++uid; return { ref: `url(#${id})`, def: `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>` }; };
const rad = (stops, cx = .5, cy = .5, r = .5) => { const id = 'g' + ++uid; return { ref: `url(#${id})`, def: `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>` }; };
// An outlined, painted shape: `d` is filled, `inside` is clipped to it (use soft() for painted shadows and lights), then inked.
const ink = (d, fill, inside = '', { w = 2.2, color = INK } = {}) => { const id = 'c' + ++uid, g = typeof fill === 'string' ? { ref: fill, def: '' } : fill;
  return `<defs>${g.def}<clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${g.ref}"/><g clip-path="url(#${id})">${inside}</g>` + (w ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : ''); };
const soft = (d, color, blur, opacity = 1) => { const id = 'b' + ++uid; return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${blur}"/></filter><path d="${d}" fill="${color}" opacity="${opacity}" filter="url(#${id})"/>`; };
const line = (d, color = INK, w = 1.6, opacity = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ell = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;

class Kit {
  constructor(name) { this.name = name; this.parts = {}; }
  part(id, x, y, w, h, svg) { this.parts[id] = { x, y, w, h, svg }; }
  // An image that already exists in Debug/reanim, with its top-left corner at (x, y) of the part.
  use(id, file, x = 0, y = 0) { this.parts[id] = { x, y, file }; }
  image(id) { const p = this.parts[id]; return p.file ? `IMAGE_REANIM_${p.file}`.toUpperCase() : `IMAGE_REANIM_${this.name}_${id}`.toUpperCase(); }
  file(id) { return `${IMG}${this.name}_${id}.png`; }
  // All parts are drawn on one page and cut apart, so a plant needs a single browser start.
  async renderParts() {
    const drawn = Object.entries(this.parts).filter(([, p]) => !p.file);
    let x = 0, y = 0, rowH = 0; const W = 1000, at = {};
    for (const [id, p] of drawn) { if (x + p.w > W) { x = 0; y += rowH + 4; rowH = 0; } at[id] = [x, y]; x += p.w + 4; rowH = Math.max(rowH, p.h); }
    const H = y + rowH, body = drawn.map(([id, p]) => `<svg style="position:absolute;left:${at[id][0]}px;top:${at[id][1]}px" width="${p.w}" height="${p.h}" viewBox="${p.x} ${p.y} ${p.w} ${p.h}">${p.svg}</svg>`).join('');
    const sheet = await screenshot(`<body style="margin:0">${body}`, W, Math.max(H, 500), null);
    for (const [id, p] of drawn) {
      const c = crop(sheet, ...at[id], p.w, p.h); let touch = 0, seen = 0;
      for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) { const a = c.px[(j * c.w + i) * 4 + 3]; if (a) seen++; if (a > 12 && (!i || !j || i === c.w - 1 || j === c.h - 1)) touch++; }
      if (!seen) throw new Error(`${id} is empty`);
      if (touch) console.log(`warning: ${this.name}_${id} touches its edge (${touch} px)`);
      fs.writeFileSync(this.file(id), encode(c));
    }
  }
  // anims: [[name, frames]], played back to back. tracks: [[track name, (anim, f, n) => null | { m, a, part }]].
  write(fps, anims, tracks, part = {}) {
    const out = [], r3 = v => Math.round(v * 1000) / 1000;
    for (const [name] of anims) out.push({ name, t: anims.flatMap(([a, n]) => Array.from({ length: n }, () => ({ f: a === name ? 0 : -1 }))) });
    for (const [name, fn] of tracks) out.push({ name, t: anims.flatMap(([a, n]) => Array.from({ length: n }, (_, f) => {
      const o = fn(a, f, n); if (!o) return { f: -1 };
      const p = this.parts[o.part], m = M.mul(o.m || M.id(), M.move(p.x, p.y)), deg = 180 / Math.PI;
      return { x: r3(m[4]), y: r3(m[5]), kx: r3(Math.atan2(m[1], m[0]) * deg), ky: r3(Math.atan2(-m[2], m[3]) * deg), sx: r3(Math.hypot(m[0], m[1])), sy: r3(Math.hypot(m[2], m[3])), f: 0, a: r3(o.a === undefined ? 1 : o.a), i: this.image(o.part) };
    })) });
    const r = { fps, tracks: out };
    reanim.writeXml(r, `${DEF}${this.name}.reanim`); reanim.writeCompiled(reanim.readXml(`${DEF}${this.name}.reanim`), `${DEF}${this.name}.reanim.compiled`);
    return r;
  }
}

// ---- preview: draws a compiled reanimation the way Reanimation::DrawTrack does
const files = {}; for (const d of ['Debug/reanim/', 'Debug/particles/', 'Debug/images/']) for (const f of fs.readdirSync(`${ROOT}/${d}`)) files[(d.includes('reanim') ? 'IMAGE_REANIM_' : 'IMAGE_') + f.replace(/\.\w+$/, '').toUpperCase()] = `${ROOT}/${d}${f}`;
const loaded = {};
function load(name) { if (!loaded[name]) { const r = reanim.readCompiled(`${DEF}${name}.reanim.compiled`); for (const t of r.tracks) { const p = { x: 0, y: 0, kx: 0, ky: 0, sx: 1, sy: 1, f: 0, a: 1, i: '' }; t.t = t.t.map(o => ({ ...Object.assign(p, o) })); } loaded[name] = r; } return loaded[name]; }
function range(r, anim) { const t = r.tracks.find(t => t.name === anim); if (!t) return [0, r.tracks[0].t.length]; const a = t.t.findIndex(o => o.f >= 0); let b = a; while (b < t.t.length && t.t[b].f >= 0) b++; return [a, b - a]; }
// Frame `f` of `anim`, as HTML at (x, y). `m` is an extra matrix, `hide` a track-name filter.
function draw(name, anim, f, x, y, { m = M.id(), hide = () => false, only = null } = {}) {
  const r = load(name), [start, n] = range(r, anim), i0 = start + Math.min(Math.floor(f), n - 1), i1 = Math.min(i0 + 1, start + n - 1), u = f - Math.floor(f), mix = (a, b) => a + (b - a) * u;
  return r.tracks.map(t => { const a = t.t[i0], b = t.t[i1]; if (a.f < 0 || !a.i || hide(t.name) || (only && !only(t.name)) || (b.f < 0 && u > 0)) return '';
    const kx = mix(a.kx, b.kx) * Math.PI / 180, ky = mix(a.ky, b.ky) * Math.PI / 180, sx = mix(a.sx, b.sx), sy = mix(a.sy, b.sy);
    const q = chain(M.move(x, y), m, [Math.cos(kx) * sx, Math.sin(kx) * sx, -Math.sin(ky) * sy, Math.cos(ky) * sy, mix(a.x, b.x), mix(a.y, b.y)]);
    if (!files[a.i]) { const p = `${IMG}${a.i.slice(13)}.png`; if (fs.existsSync(p)) files[a.i] = p; else throw new Error('missing image ' + a.i); }
    return `<img src="file:///${files[a.i]}" style="position:absolute;left:0;top:0;transform-origin:0 0;transform:matrix(${q.map(v => v.toFixed(4)).join(',')});opacity:${mix(a.a, b.a).toFixed(3)}">`; }).join('');
}
const scene = (w, h, zoom, inner, bg = '#4f8a2b') => `<body style="margin:0;background:${bg}"><div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform:scale(${zoom});transform-origin:0 0">${inner}</div>`;
module.exports = { Kit, M, chain, ease, keys, wave, INK, lin, rad, ink, soft, line, ell, load, range, draw, scene, screenshot, ROOT, IMG, DEF };
