/* eslint-disable */
// Validate that every product's image file exists under public/
// Usage: node scripts/validate-products.js

const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const dataJson = path.join(repo, 'src', 'data', 'products.generated.json');
const dataTs = path.join(repo, 'src', 'data', 'products.ts');

let products = null;
if (fs.existsSync(dataJson)) {
  products = JSON.parse(fs.readFileSync(dataJson, 'utf8'));
} else if (fs.existsSync(dataTs)) {
  // attempt to extract JSON from products.ts
  const txt = fs.readFileSync(dataTs, 'utf8');
  const m = txt.match(/export const products: Product\[\] = (\[([\s\S]*)\]);/m);
  if (m) {
    products = JSON.parse(m[1]);
  }
}

if (!products) {
  console.error('No product source found (products.generated.json or extractable products.ts)');
  process.exit(2);
}

const publicDir = path.join(repo, 'public');
let missing = [];
let total = products.length;

for (const p of products) {
  if (!p.image) continue;
  const imgPath = p.image.replace(/^\//, '');
  const full = path.join(publicDir, imgPath);
  if (!fs.existsSync(full)) {
    missing.push({ slug: p.slug, image: p.image, sourceUrl: p.sourceUrl || '' });
  }
}

console.log('Products total:', total);
console.log('Missing images:', missing.length);
if (missing.length > 0) console.table(missing.slice(0, 200));

if (missing.length > 0) process.exit(1);
process.exit(0);
