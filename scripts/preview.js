// Génère apercu.png : une ligne par planète, un stade par colonne. Aucune dépendance.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const code = html.slice(html.indexOf('function noise'), html.indexOf('/* Minuteur */'));
const {draw, BIOMES} = new Function('GOAL', code + ';return {draw, BIOMES}')(300);
const W = 6 * 64, H = BIOMES.length * 64, raw = Buffer.alloc(H * (W * 4 + 1));
BIOMES.forEach((_, type) => {
  for (let st = 0; st < 6; st++) {
    let px;
    draw({getContext: () => ({
      createImageData: () => ({data: new Uint8ClampedArray(64 * 64 * 4)}),
      putImageData: i => { px = i.data; }})}, type, st * 50, 12345, 0, 0.4);
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const i = (y * 64 + x) * 4, o = (type * 64 + y) * (W * 4 + 1) + 1 + (st * 64 + x) * 4;
      const bg = [26, 30, 64, 255];
      for (let c = 0; c < 4; c++) raw[o + c] = px[i + 3] ? px[i + c] : bg[c];
    }
  }
});
const table = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => (b.reduce((c, v) => table[(c ^ v) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type), data]), len = Buffer.alloc(4), sum = Buffer.alloc(4);
  len.writeUInt32BE(data.length); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};
const head = Buffer.alloc(13);
head.writeUInt32BE(W, 0); head.writeUInt32BE(H, 4); head[8] = 8; head[9] = 6;
fs.writeFileSync(path.join(root, 'apercu.png'), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head),
  chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('apercu.png :', BIOMES.length, 'planètes');
