// Synthesizes the Volt-shroom's zap: a sharp snap, then a crackling buzz that dies away.
// Run: node art/VoltShroom/sound.js
const fs = require('fs'), path = require('path');
const RATE = 44100, N = Math.round(RATE * .42), out = new Float64Array(N);
let seed = 20261; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
let low = 0, band = 0, gate = 0, phase = 0, ph2 = 0;
for (let i = 0; i < N; i++) {
  const t = i / RATE, noise = rnd();
  low += .22 * (noise - low); const hiss = noise - low;                       // bright noise
  if (Math.abs(rnd()) < (90 + 520 * Math.exp(-t * 9)) / RATE) gate = .55 + .45 * Math.abs(rnd()); // random sparks, dense at first
  gate *= Math.exp(-1 / (RATE * .0022));
  phase += (118 + 260 * Math.exp(-t * 26) + 9 * rnd()) / RATE; phase %= 1;    // mains-like buzz with a falling start
  ph2 += (2300 * Math.exp(-t * 17) + 420) / RATE; ph2 %= 1;                   // quick downward chirp
  const buzz = Math.tanh(3.2 * (2 * phase - 1)) * (.45 + .55 * gate), chirp = Math.sin(6.2832 * ph2) * Math.exp(-t * 30);
  const snap = hiss * Math.exp(-t * 190) * 1.5;
  band += .45 * (buzz - band);
  out[i] = Math.tanh(1.3 * (snap + hiss * gate * Math.exp(-t * 7) * 1.05 + band * .42 * Math.exp(-t * 11) + chirp * .38)) * Math.min(1, i / 40) * Math.min(1, (N - i) / 1500);
}
const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0), level = +process.argv[2] || .28, data = Buffer.alloc(44 + N * 2);
data.write('RIFF', 0); data.writeUInt32LE(36 + N * 2, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22);
data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(N * 2, 40);
out.forEach((v, i) => data.writeInt16LE(Math.round(v / peak * level * 32767), 44 + i * 2));
fs.writeFileSync(path.join(__dirname, '../../Debug/sounds/volt_zap.wav'), data);
console.log(`wrote Debug/sounds/volt_zap.wav, ${(N / RATE).toFixed(2)} s`);
