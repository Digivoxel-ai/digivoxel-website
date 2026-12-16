// Build-time image helper: reads intrinsic dimensions from the actual asset
// and prefers an existing WebP derivative while keeping the original as
// fallback. Never invents dimensions or a file that does not exist.
const fs = require("fs");
const path = require("path");
const { escapeHtml: e } = require("./html");

const SITE = path.join(__dirname, "..", "..", "site");
const local = (url) => path.join(SITE, String(url).replace(/^\//, ""));

function pngSize(buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

function jpegSize(buffer) {
  let i = 2;
  while (i < buffer.length - 9) {
    if (buffer[i] !== 0xff) { i += 1; continue; }
    const marker = buffer[i + 1];
    const length = buffer.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buffer.readUInt16BE(i + 5), width: buffer.readUInt16BE(i + 7) };
    }
    i += 2 + length;
  }
  return null;
}

function webpSize(buffer) {
  if (buffer.toString("ascii", 12, 16) === "VP8X") {
    return { width: 1 + buffer.readUIntLE(24, 3), height: 1 + buffer.readUIntLE(27, 3) };
  }
  if (buffer.toString("ascii", 12, 16) === "VP8 ") {
    return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
  }
  if (buffer.toString("ascii", 12, 16) === "VP8L") {
    const b = buffer.readUInt32LE(21);
    return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function imageSize(url) {
  const file = local(url);
  if (!fs.existsSync(file)) throw new Error(`imageSize: missing asset ${url}`);
  const buffer = fs.readFileSync(file);
  if (buffer[0] === 0x89 && buffer[1] === 0x50) return pngSize(buffer);
  if (buffer[0] === 0xff && buffer[1] === 0xd8) return jpegSize(buffer);
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return webpSize(buffer);
  return null;
}

function webpFor(url) {
  const candidate = String(url).replace(/\.(jpe?g|png)$/i, ".webp");
  if (candidate === url) return "";
  return fs.existsSync(local(candidate)) ? candidate : "";
}

function img({ src, alt = "", className = "", loading = "lazy", decoding = "async", sizes = "", srcset = "", fetchpriority = "", width, height }) {
  const size = width && height ? { width, height } : imageSize(src);
  const attributes = [
    `src="${e(src)}"`,
    `alt="${e(alt)}"`,
    size ? `width="${size.width}" height="${size.height}"` : "",
    className ? `class="${e(className)}"` : "",
    loading ? `loading="${e(loading)}"` : "",
    decoding ? `decoding="${e(decoding)}"` : "",
    sizes ? `sizes="${e(sizes)}"` : "",
    srcset ? `srcset="${e(srcset)}"` : "",
    fetchpriority ? `fetchpriority="${e(fetchpriority)}"` : "",
  ].filter(Boolean).join(" ");
  const image = `<img ${attributes}>`;
  const webp = webpFor(src);
  if (!webp) return image;
  return `<picture class="media-picture"><source type="image/webp" srcset="${e(webp)}">${image}</picture>`;
}

module.exports = { img, imageSize, webpFor };
