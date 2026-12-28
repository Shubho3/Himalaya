// scripts/extract-content.mjs
// Usage: node scripts/extract-content.mjs path/to/himalaya-preview.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const inputPath = process.argv[2];
if (!inputPath) {
  console.error("Usage: node scripts/extract-content.mjs <path/to/himalaya-preview.html>");
  process.exit(1);
}

const html = readFileSync(inputPath, "utf8");

// Extract embedded Anek WOFF2 fonts
mkdirSync("src/fonts", { recursive: true });
const fontRegex = /@font-face\{font-family:(AnekD?);src:url\(data:font\/woff2;base64,([^)]+)\)/g;
let fm;
let fontCount = 0;
while ((fm = fontRegex.exec(html)) !== null) {
  const fileName = fm[1] === "AnekD" ? "anek-devanagari-800.woff2" : "anek-latin-variable.woff2";
  const buf = Buffer.from(fm[2], "base64");
  writeFileSync(path.join("src/fonts", fileName), buf);
  console.log(`Wrote src/fonts/${fileName} (${buf.length} bytes)`);
  fontCount++;
}

// Extract content JSON and embedded base64 photos
const match = html.match(/<script type="application\/json" id="content">([\s\S]*?)<\/script>/);
if (!match?.[1]) {
  console.error("Could not find <script type=\"application/json\" id=\"content\"> in HTML.");
  process.exit(1);
}

mkdirSync("public/images/site", { recursive: true });
let n = 0;
const seen = new Map();
const content = JSON.parse(match[1], (_key, v) => {
  const m = typeof v === "string" && v.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!m) return v;
  if (!seen.has(v)) {
    const file = `/images/site/photo-${++n}.${m[1]}`;
    const buf = Buffer.from(m[2], "base64");
    writeFileSync("public" + file, buf);
    seen.set(v, file);
    console.log(`Wrote public${file} (${buf.length} bytes)`);
  }
  return seen.get(v);
});

mkdirSync("src/content", { recursive: true });
writeFileSync("src/content/default.json", JSON.stringify(content, null, 2) + "\n", "utf8");
console.log(`Wrote src/content/default.json with ${fontCount} fonts and ${n} photos.`);
