/* A ZIP file without compression, made of texts: zipOf([["folder/name.md", "text"]]). The planner hands out the skill file with it,
   and build.mjs writes the same file for the website. The date inside is always the same, so the same text gives the same file. */
const zipOf = files => {
  const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = -1; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const record = l => { const b = new Uint8Array(l.reduce((s, [n]) => s + n, 0)), v = new DataView(b.buffer); let p = 0; for (const [n, x] of l) { if (n === 2) v.setUint16(p, x, true); else v.setUint32(p, x, true); p += n; } return b; };
  const text = new TextEncoder(), DAY = (2027 - 1980) << 9 | 1 << 5 | 1, out = [], list = []; let at = 0, size = 0;
  for (const [name, body] of files) {
    const n = text.encode(name), b = text.encode(body), same = [[2, 0x0800], [2, 0], [2, 0], [2, DAY], [4, crc(b)], [4, b.length], [4, b.length], [2, n.length], [2, 0]]; // UTF-8 names, not compressed
    const head = record([[4, 0x04034b50], [2, 20], ...same]), entry = record([[4, 0x02014b50], [2, 0x0314], [2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0o100644 * 65536], [4, at]]);
    out.push(head, n, b); list.push(entry, n); at += head.length + n.length + b.length; size += entry.length + n.length;
  }
  const all = [...out, ...list, record([[4, 0x06054b50], [2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, at], [2, 0]])], zip = new Uint8Array(all.reduce((s, b) => s + b.length, 0)); let p = 0;
  for (const b of all) { zip.set(b, p); p += b.length; } return zip;
};
