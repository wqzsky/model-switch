const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
}

const crcTable = makeCrcTable();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const lengthBuffer = Buffer.alloc(4);
  lengthBuffer.writeUInt32BE(data.length, 0);

  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);

  return Buffer.concat([lengthBuffer, typeBuffer, data, crcBuffer]);
}

function createRgbaPng(size, rgba) {
  const signature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
  ]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const row = Buffer.alloc(size * 4, 0);
  for (let x = 0; x < size; x += 1) {
    row[x * 4] = rgba[0];
    row[x * 4 + 1] = rgba[1];
    row[x * 4 + 2] = rgba[2];
    row[x * 4 + 3] = rgba[3];
  }

  const raw = Buffer.alloc((size * 4 + 1) * size, 0);
  for (let y = 0; y < size; y += 1) {
    const offset = y * (size * 4 + 1);
    raw[offset] = 0;
    row.copy(raw, offset + 1);
  }

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const outputSizes = [32, 128, 256];
const outputDir = __dirname;
const placeholderColor = [0, 217, 255, 255];

for (const size of outputSizes) {
  const fileName = size === 256 ? '128x128@2x.png' : `${size}x${size}.png`;
  const filePath = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, createRgbaPng(size, placeholderColor));
  console.log(`Created ${fileName} (${size}x${size}, RGBA)`);
}

console.log('\n这些是开发期占位图标，请后续替换为正式应用图标。');
console.log('参考：src-tauri/icons/README.md');
