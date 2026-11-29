// Reads the pixel size of a PNG, JPEG, GIF, WebP or AVIF file from its header, so every <img> gets
// width and height attributes (no layout shift) without an image library.
import { readFileSync } from 'node:fs';

export function imageSize(file) {
  const b = readFileSync(file);
  const ascii = (start, end) => b.toString('ascii', start, end);

  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) {                          // PNG
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (ascii(0, 3) === 'GIF') {                                                       // GIF
    return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  }
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {                           // WebP
    const chunk = ascii(12, 16);
    if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) };
    }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {                                              // JPEG
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const marker = b[i + 1];
      if (marker === 0xff) { i += 1; continue; }
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) { i += 2; continue; }
      const isFrame = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
      if (isFrame) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  if (ascii(4, 8) === 'ftyp') {                                                      // AVIF / HEIF
    const at = b.indexOf('ispe');
    if (at > 0) return { width: b.readUInt32BE(at + 8), height: b.readUInt32BE(at + 12) };
  }
  return null;
}
