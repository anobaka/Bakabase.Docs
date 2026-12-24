"use strict";

// Zero-dependency ISO/IEC 18004 QR code encoder (Byte mode, EC level M, versions 1..12)
// producing compact single-path SVG data for static website and changelog builds.

// [totalCodewords, ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw]
const VERSION_SPECS_M = {
  1: [26, 10, 1, 16, 0, 0],
  2: [44, 16, 1, 28, 0, 0],
  3: [70, 26, 1, 44, 0, 0],
  4: [100, 18, 2, 32, 0, 0],
  5: [134, 24, 2, 43, 0, 0],
  6: [172, 16, 4, 27, 0, 0],
  7: [196, 18, 4, 31, 0, 0],
  8: [242, 22, 2, 38, 2, 39],
  9: [292, 22, 3, 36, 2, 37],
  10: [346, 26, 4, 43, 1, 44],
  11: [404, 30, 1, 50, 4, 51],
  12: [466, 22, 6, 36, 2, 37],
};

const ALIGNMENT_COORDS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
  11: [6, 30, 54],
  12: [6, 32, 58],
};

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
}

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const root = GF_EXP[i];
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGenerator(ecLen);
  const rem = new Array(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.shift();
    rem.push(0);
    if (factor !== 0) {
      for (let i = 0; i < ecLen; i++) rem[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return rem;
}

function selectVersion(byteLen) {
  for (let v = 1; v <= 12; v++) {
    const [, , g1b, g1d, g2b, g2d] = VERSION_SPECS_M[v];
    const dataCw = g1b * g1d + g2b * g2d;
    const countBits = v <= 9 ? 8 : 16;
    if (4 + countBits + byteLen * 8 <= dataCw * 8) return v;
  }
  throw new Error(`Payload too large for QR versions 1..12 (EC M): ${byteLen} bytes`);
}

function encodeDataCodewords(payload, version) {
  const [, , g1b, g1d, g2b, g2d] = VERSION_SPECS_M[version];
  const dataCw = g1b * g1d + g2b * g2d;
  const capacityBits = dataCw * 8;
  const bits = [];
  const pushBits = (value, width) => {
    for (let shift = width - 1; shift >= 0; shift--) bits.push((value >> shift) & 1);
  };

  pushBits(0b0100, 4);
  pushBits(payload.length, version <= 9 ? 8 : 16);
  for (const b of payload) pushBits(b, 8);

  const terminator = Math.min(4, capacityBits - bits.length);
  for (let i = 0; i < terminator; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }
  const pad = [0xec, 0x11];
  let idx = 0;
  while (codewords.length < dataCw) {
    codewords.push(pad[idx]);
    idx ^= 1;
  }
  return codewords;
}

function interleaveBlocks(dataCw, version) {
  const [, ecLen, g1b, g1d, g2b, g2d] = VERSION_SPECS_M[version];
  const dataBlocks = [];
  const ecBlocks = [];
  let pos = 0;
  for (const [count, size] of [
    [g1b, g1d],
    [g2b, g2d],
  ]) {
    for (let i = 0; i < count; i++) {
      const block = dataCw.slice(pos, pos + size);
      pos += size;
      dataBlocks.push(block);
      ecBlocks.push(rsRemainder(block, ecLen));
    }
  }
  const result = [];
  const maxData = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    for (const block of dataBlocks) if (i < block.length) result.push(block[i]);
  }
  for (let i = 0; i < ecLen; i++) {
    for (const block of ecBlocks) result.push(block[i]);
  }
  return result;
}

function bchFormatBits(mask) {
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit--) {
    if (rem & (1 << bit)) rem ^= 0x537 << (bit - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function bchVersionBits(version) {
  let rem = version << 12;
  for (let bit = 17; bit >= 12; bit--) {
    if (rem & (1 << bit)) rem ^= 0x1f25 << (bit - 12);
  }
  return (version << 12) | rem;
}

function buildBaseMatrix(version) {
  const size = version * 4 + 17;
  const matrix = Array.from({ length: size }, () => new Uint8Array(size));
  const fn = Array.from({ length: size }, () => new Uint8Array(size));

  const setFn = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      matrix[r][c] = val;
      fn[r][c] = 1;
    }
  };

  const placeFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) setFn(r, c, 0);
        else if (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
          setFn(r, c, 1);
        else setFn(r, c, 0);
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    setFn(6, i, bit);
    setFn(i, 6, bit);
  }

  const coords = ALIGNMENT_COORDS[version];
  for (let ri = 0; ri < coords.length; ri++) {
    for (let ci = 0; ci < coords.length; ci++) {
      if (
        (ri === 0 && ci === 0) ||
        (ri === 0 && ci === coords.length - 1) ||
        (ri === coords.length - 1 && ci === 0)
      )
        continue;
      const r0 = coords[ri];
      const c0 = coords[ci];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const val = Math.max(Math.abs(dr), Math.abs(dc)) === 1 ? 0 : 1;
          setFn(r0 + dr, c0 + dc, val);
        }
      }
    }
  }

  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setFn(8, i, 0);
      setFn(i, 8, 0);
    }
  }
  for (let i = 0; i < 8; i++) {
    setFn(8, size - 1 - i, 0);
    setFn(size - 1 - i, 8, 0);
  }
  setFn(4 * version + 9, 8, 1);

  if (version >= 7) {
    const vbits = bchVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vbits >> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      setFn(a, b, bit);
      setFn(b, a, bit);
    }
  }

  return { matrix, fn };
}

function placeCodewords(matrix, fn, codewords) {
  const size = matrix.length;
  const bits = [];
  for (const cw of codewords) {
    for (let shift = 7; shift >= 0; shift--) bits.push((cw >> shift) & 1);
  }
  let bitIdx = 0;
  let col = size - 1;
  let upward = true;
  while (col > 0) {
    if (col === 6) col--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (const dc of [0, -1]) {
        const c = col + dc;
        if (!fn[r][c]) {
          matrix[r][c] = bitIdx < bits.length ? bits[bitIdx] : 0;
          bitIdx++;
        }
      }
    }
    col -= 2;
    upward = !upward;
  }
}

function maskCondition(mask, r, c) {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function writeFormatInfo(matrix, mask) {
  const size = matrix.length;
  const fbits = bchFormatBits(mask);
  const topLeftR = [8, 8, 8, 8, 8, 8, 8, 8, 7, 5, 4, 3, 2, 1, 0];
  const topLeftC = [0, 1, 2, 3, 4, 5, 7, 8, 8, 8, 8, 8, 8, 8, 8];
  for (let i = 0; i < 15; i++) {
    const bit = (fbits >> (14 - i)) & 1;
    matrix[topLeftR[i]][topLeftC[i]] = bit;
    if (i < 7) matrix[size - 1 - i][8] = bit;
    else matrix[8][size - 15 + i] = bit;
  }
}

function penalty(matrix) {
  const size = matrix.length;
  let score = 0;

  for (let r = 0; r < size; r++) {
    let color = matrix[r][0];
    let len = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === color) len++;
      else {
        if (len >= 5) score += len - 2;
        color = matrix[r][c];
        len = 1;
      }
    }
    if (len >= 5) score += len - 2;
  }
  for (let c = 0; c < size; c++) {
    let color = matrix[0][c];
    let len = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === color) len++;
      else {
        if (len >= 5) score += len - 2;
        color = matrix[r][c];
        len = 1;
      }
    }
    if (len >= 5) score += len - 2;
  }

  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = matrix[r][c];
      if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) score += 3;
    }
  }

  const matchesFinderLike = (get, start) => {
    const a =
      get(start) === 1 &&
      get(start + 1) === 0 &&
      get(start + 2) === 1 &&
      get(start + 3) === 1 &&
      get(start + 4) === 1 &&
      get(start + 5) === 0 &&
      get(start + 6) === 1 &&
      get(start + 7) === 0 &&
      get(start + 8) === 0 &&
      get(start + 9) === 0 &&
      get(start + 10) === 0;
    const b =
      get(start) === 0 &&
      get(start + 1) === 0 &&
      get(start + 2) === 0 &&
      get(start + 3) === 0 &&
      get(start + 4) === 1 &&
      get(start + 5) === 0 &&
      get(start + 6) === 1 &&
      get(start + 7) === 1 &&
      get(start + 8) === 1 &&
      get(start + 9) === 0 &&
      get(start + 10) === 1;
    return a || b;
  };
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - 11; c++) {
      if (matchesFinderLike((i) => matrix[r][i], c)) score += 40;
    }
  }
  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - 11; r++) {
      if (matchesFinderLike((i) => matrix[i][c], r)) score += 40;
    }
  }

  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) dark += matrix[r][c];
  }
  const total = size * size;
  score += Math.floor(Math.abs(dark * 20 - total * 10) / total) * 10;
  return score;
}

function encodeQr(text) {
  const payload = Buffer.from(text, "utf8");
  const version = selectVersion(payload.length);
  const dataCw = encodeDataCodewords(payload, version);
  const stream = interleaveBlocks(dataCw, version);
  const { matrix: base, fn } = buildBaseMatrix(version);
  placeCodewords(base, fn, stream);

  const size = base.length;
  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row) => Uint8Array.from(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!fn[r][c] && maskCondition(mask, r, c)) candidate[r][c] ^= 1;
      }
    }
    writeFormatInfo(candidate, mask);
    const s = penalty(candidate);
    if (s < bestScore) {
      bestScore = s;
      best = candidate;
    }
  }
  return best;
}

function qrPathData(text, border = 4) {
  const matrix = encodeQr(text);
  const n = matrix.length;
  const parts = [];
  for (let r = 0; r < n; r++) {
    let c = 0;
    while (c < n) {
      if (!matrix[r][c]) {
        c++;
        continue;
      }
      const start = c;
      while (c < n && matrix[r][c]) c++;
      const w = c - start;
      parts.push(`M${start + border} ${r + border}h${w}v1h-${w}z`);
    }
  }
  return { size: n + border * 2, path: parts.join("") };
}

function renderQrSvg(qr, { label = "QR code", px = 136 } = {}) {
  const safeLabel = String(label)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
  return `<svg class="qr-svg" viewBox="0 0 ${qr.size} ${qr.size}" width="${px}" height="${px}" role="img" aria-label="${safeLabel}" shape-rendering="crispEdges"><rect width="${qr.size}" height="${qr.size}" fill="#fff"/><path d="${qr.path}" fill="#111"/></svg>`;
}

module.exports = { encodeQr, qrPathData, renderQrSvg };
