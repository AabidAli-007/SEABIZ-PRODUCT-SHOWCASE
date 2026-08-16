/* eslint-disable */
// Simple automated QA checks: sample products per displayCategory
const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const productsPath = path.join(repo, 'src', 'data', 'products.generated.json');
if (!fs.existsSync(productsPath)) { console.error('products.generated.json missing'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(productsPath,'utf8'));
const publicDir = path.join(repo, 'public');

const categories = [...new Set(products.map(p => (p.displayCategory || p.category || 'OTHER')))].sort();
const report = { totalProducts: products.length, categories: categories.length, samples: [] };

for (const cat of categories) {
  const list = products.filter(p => ((p.displayCategory || p.category) || '') === cat).slice(0,5);
  const items = [];
  for (const p of list) {
    const imgPath = (p.image || '').replace(/^\//,'');
    const full = imgPath ? path.join(publicDir, imgPath) : null;
    const exists = full ? fs.existsSync(full) : false;
    const size = exists ? fs.statSync(full).size : 0;
    items.push({ slug: p.slug, name: p.name, displayCategory: p.displayCategory || p.category, image: p.image, exists, size, sourceUrl: p.sourceUrl || '' });
  }
  report.samples.push({ category: cat, count: products.filter(p=>((p.displayCategory||p.category)||'')===cat).length, items });
}

const out = path.join(repo, 'scripts', 'qa-sample-report.json');
fs.writeFileSync(out, JSON.stringify(report, null, 2), 'utf8');
console.log('Wrote QA sample report to', out);
