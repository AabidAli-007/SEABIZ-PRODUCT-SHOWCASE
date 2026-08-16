/* eslint-disable */
// Patch local products.generated.json with remote info from scripts/catalogue-audit-report.json
// Adds sourceCategory and sourceImage to each product where available

const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const prodJsonPath = path.join(repo, 'src', 'data', 'products.generated.json');
const auditPath = path.join(repo, 'scripts', 'catalogue-audit-report.json');
if (!fs.existsSync(prodJsonPath)) { console.error('products.generated.json not found'); process.exit(2); }
if (!fs.existsSync(auditPath)) { console.error('catalogue-audit-report.json not found'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(prodJsonPath, 'utf8'));
const audit = JSON.parse(fs.readFileSync(auditPath, 'utf8'));
const map = {};
for (const e of audit.entries || []) map[e.slug] = e;
let changed = 0;
for (const p of products) {
  const e = map[p.slug];
  if (!e) continue;
  if (e.remoteCategory && e.remoteCategory !== '') {
    if (p.sourceCategory !== e.remoteCategory) {
      p.sourceCategory = e.remoteCategory;
      changed++;
    }
  }
  if (e.remoteImage && e.remoteImage !== '') {
    if (p.sourceImage !== e.remoteImage) {
      p.sourceImage = e.remoteImage;
      changed++;
    }
  }
}
if (changed > 0) {
  const backup = prodJsonPath + '.bak';
  fs.copyFileSync(prodJsonPath, backup);
  fs.writeFileSync(prodJsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Patched', prodJsonPath, 'changed fields:', changed, 'backup at', backup);
} else {
  console.log('No changes required');
}

// regenerate products.ts similar to importer
const tsPath = path.join(repo, 'src', 'data', 'products.ts');
const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n  sourceCategory?: string;\n  sourceImage?: string;\n}\n\n`;
const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs() { return products.map(p => p.slug); }\nexport function getProductBySlug(slug){ return products.find(p => p.slug === slug); }\nexport default products;\n';
fs.writeFileSync(tsPath, tsExport, 'utf8');
console.log('Wrote', tsPath);
