// Renders HTML/SVG to transparent PNGs with headless Edge, and reads/writes PNG pixels.
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { spawn, spawnSync } = require('child_process');
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Edge does not always exit after a screenshot, so wait for a complete file and close it ourselves.
async function screenshot(html, width, height, out, seconds = 40) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pvz-render-')), page = path.join(dir, 'page.html'), shot = path.join(dir, 'shot.png');
  fs.writeFileSync(page, html);
  const edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--allow-file-access-from-files', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--default-background-color=00000000', `--user-data-dir=${dir}/profile`, `--window-size=${width},${height}`,
    `--screenshot=${shot}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
  try {
    for (const end = Date.now() + seconds * 1000; ; await sleep(150)) {
      if (Date.now() > end) throw new Error(`Edge wrote no image in ${seconds}s`);
      if (!fs.existsSync(shot)) continue;
      const b = fs.readFileSync(shot);
      if (b.length > 12 && b.toString('latin1', b.length - 8, b.length - 4) === 'IEND') { if (out) fs.writeFileSync(out, b); return decode(b); }
    }
  } finally {
    spawnSync('taskkill', ['/PID', String(edge.pid), '/T', '/F'], { stdio: 'ignore' });
    await sleep(200);
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch (e) { /* the profile may still be locked; it is in the temp folder */ }
  }
}
function decode(b) {
  let p = 8, w, h, type, depth, palette, alpha = Buffer.alloc(0); const idat = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.slice(p + 8, p + 8 + n); p += n + 12;
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; if (depth !== 8 || ![2, 3, 6].includes(type) || d[12]) throw new Error('unsupported PNG'); }
    else if (t === 'PLTE') palette = d; else if (t === 'tRNS') alpha = d;
    else if (t === 'IDAT') idat.push(d);
  }
  const s = zlib.inflateSync(Buffer.concat(idat)), c = type === 6 ? 4 : type === 3 ? 1 : 3, row = w * c, px = Buffer.alloc(w * h * 4), cur = Buffer.alloc(row), prev = Buffer.alloc(row);
  for (let y = 0, q = 0; y < h; y++) {
    const f = s[q++];
    for (let x = 0; x < row; x++) {
      const a = x >= c ? cur[x - c] : 0, u = prev[x], e = x >= c ? prev[x - c] : 0; let v = s[q++];
      if (f === 1) v += a; else if (f === 2) v += u; else if (f === 3) v += (a + u) >> 1;
      else if (f === 4) { const k = a + u - e, pa = Math.abs(k - a), pb = Math.abs(k - u), pc = Math.abs(k - e); v += pa <= pb && pa <= pc ? a : pb <= pc ? u : e; }
      cur[x] = v;
    }
    if (type === 3) for (let x = 0; x < w; x++) { const n = cur[x], o = (y * w + x) * 4; palette.copy(px, o, n * 3, n * 3 + 3); px[o + 3] = n < alpha.length ? alpha[n] : 255; }
    else for (let x = 0; x < w; x++) { for (let k = 0; k < 3; k++) px[(y * w + x) * 4 + k] = cur[x * c + k]; px[(y * w + x) * 4 + 3] = c === 4 ? cur[x * c + 3] : 255; }
    cur.copy(prev);
  }
  return { w, h, px };
}
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function encode({ w, h, px }) {
  const chunk = (t, d) => { const b = Buffer.alloc(d.length + 12); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8);
    let c = 0xFFFFFFFF; for (let i = 4; i < d.length + 8; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); b.writeUInt32BE((c ^ 0xFFFFFFFF) >>> 0, d.length + 8); return b; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  const s = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) px.copy(s, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(s, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function crop({ w, px }, x, y, cw, ch) { const o = Buffer.alloc(cw * ch * 4); for (let j = 0; j < ch; j++) px.copy(o, j * cw * 4, ((y + j) * w + x) * 4, ((y + j) * w + x + cw) * 4); return { w: cw, h: ch, px: o }; }
module.exports = { screenshot, decode, encode, crop };
