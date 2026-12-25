// Reads and writes PvZ reanimations: the .reanim XML and the .reanim.compiled file the game loads.
// Usage: node reanim.js decompile <in.compiled> <out.reanim> | compile <in.reanim> <out.compiled>
const fs = require('fs'), zlib = require('zlib');
const COOKIE = 0xDEADFED4, SCHEMA = 0xB393B4C0, UNSET = -10000;
const FIELDS = ['x', 'y', 'kx', 'ky', 'sx', 'sy', 'f', 'a'], STRINGS = ['i', 'font', 'text'];

// In memory: { fps, tracks: [{ name, t: [{ x, y, kx, ky, sx, sy, f, a, i, font, text }] }] }; unset fields are left out.
function readCompiled(file) {
  const raw = fs.readFileSync(file);
  if (raw.readUInt32LE(0) !== COOKIE) throw new Error('not a compiled definition: ' + file);
  const d = zlib.inflateSync(raw.slice(8));
  if (d.readUInt32LE(0) !== SCHEMA) throw new Error('not a reanimation: ' + file);
  let p = 4;
  const i32 = () => { p += 4; return d.readInt32LE(p - 4); }, f32 = () => { p += 4; return d.readFloatLE(p - 4); };
  const str = () => { const n = i32(); p += n; return d.toString('latin1', p - n, p); };
  i32(); const count = i32(), fps = f32(); i32(); i32();
  const counts = []; for (let k = 0; k < count; k++) { i32(); i32(); counts.push(i32()); }
  const tracks = counts.map(n => {
    const name = str(), t = []; if (n) i32();
    for (let k = 0; k < n; k++) {
      const o = {}; for (const f of FIELDS) { const v = f32(); if (v !== UNSET) o[f] = v; }
      p += 12; t.push(o);
    }
    for (const o of t) for (const s of STRINGS) { const v = str(); if (v) o[s] = v; }
    return { name, t };
  });
  if (p !== d.length) throw new Error('trailing data in ' + file);
  return { fps, tracks };
}
function writeCompiled(r, file) {
  const n = r.tracks[0].t.length;
  for (const t of r.tracks) if (t.t.length !== n) throw new Error(`track ${t.name} has ${t.t.length} frames, expected ${n}`);
  const parts = [], u32 = v => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0); parts.push(b); };
  const f32 = v => { const b = Buffer.alloc(4); b.writeFloatLE(v); parts.push(b); };
  const str = s => { u32(s.length); parts.push(Buffer.from(s, 'latin1')); };
  u32(SCHEMA); u32(0); u32(r.tracks.length); f32(r.fps); u32(0); u32(12);
  for (const t of r.tracks) { u32(0); u32(0); u32(t.t.length); }
  for (const t of r.tracks) {
    str(t.name); u32(44);
    for (const o of t.t) { for (const f of FIELDS) f32(o[f] === undefined ? UNSET : o[f]); u32(0); u32(0); u32(0); }
    for (const o of t.t) for (const s of STRINGS) str(o[s] || '');
  }
  const d = Buffer.concat(parts), h = Buffer.alloc(8);
  h.writeUInt32LE(COOKIE, 0); h.writeUInt32LE(d.length, 4);
  fs.writeFileSync(file, Buffer.concat([h, zlib.deflateSync(d)]));
}
function readXml(file) {
  const s = fs.readFileSync(file, 'utf8'), tag = (x, n) => { const m = x.match(new RegExp(`<${n}>([^<]*)</${n}>`)); return m && m[1]; };
  return { fps: +(tag(s, 'fps') || 12), tracks: [...s.matchAll(/<track>([\s\S]*?)<\/track>/g)].map(m => ({
    name: tag(m[1], 'name'), t: [...m[1].matchAll(/<t>([\s\S]*?)<\/t>/g)].map(f => {
      const o = {}; for (const k of FIELDS) { const v = tag(f[1], k); if (v !== null) o[k] = +v; }
      for (const k of STRINGS) { const v = tag(f[1], k); if (v) o[k] = v; } return o; }) })) };
}
function writeXml(r, file) {
  const num = v => String(+v.toFixed(3));
  fs.writeFileSync(file, `<fps>${num(r.fps)}</fps>\n` + r.tracks.map(t => `<track>\n<name>${t.name}</name>\n` + t.t.map(o =>
    '<t>' + FIELDS.filter(f => o[f] !== undefined).map(f => `<${f}>${num(o[f])}</${f}>`).join('') +
    STRINGS.filter(s => o[s]).map(s => `<${s}>${o[s]}</${s}>`).join('') + '</t>\n').join('') + '</track>\n').join(''));
}
module.exports = { readCompiled, writeCompiled, readXml, writeXml };
if (require.main === module) {
  const [, , cmd, a, b] = process.argv;
  if (cmd === 'decompile') writeXml(readCompiled(a), b);
  else if (cmd === 'compile') writeCompiled(readXml(a), b);
  else { console.error('decompile <in> <out> | compile <in> <out>'); process.exit(1); }
}
