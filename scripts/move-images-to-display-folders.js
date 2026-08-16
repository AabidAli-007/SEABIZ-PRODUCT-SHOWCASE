/* eslint-disable */
// Move existing product images into folders matching displayCategory, update products.generated.json and products.ts
const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const prodJsonPath = path.join(repo, 'src', 'data', 'products.generated.json');
if (!fs.existsSync(prodJsonPath)) { console.error('products.generated.json missing'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(prodJsonPath, 'utf8'));
const publicDir = path.join(repo, 'public');
const prodDir = path.join(publicDir, 'products');
if (!fs.existsSync(prodDir)) fs.mkdirSync(prodDir, { recursive: true });
const backupDir = path.join(prodDir, '_backups_move');
if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
let moved = 0;
for (const p of products) {
  if (!p.image) continue;
  const currentRel = p.image.replace(/^\//, '');
  const currentFull = path.join(publicDir, currentRel);
  if (!fs.existsSync(currentFull)) continue;
  const ext = path.extname(currentFull) || '.jpg';
  const displayCat = (p.displayCategory || p.category || 'OTHER').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const destDir = path.join(prodDir, displayCat);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  const destPath = path.join(destDir, p.slug + ext);
  const relDest = `/products/${displayCat}/${p.slug}${ext}`;
  if (path.resolve(destPath) === path.resolve(currentFull)) continue;
  // backup current
  const ts = Date.now();
  const base = path.basename(currentFull);
  const bkp = path.join(backupDir, `${p.slug}__${ts}__${base}`);
  fs.copyFileSync(currentFull, bkp);
  // copy to destPath
  fs.copyFileSync(currentFull, destPath);
  // do not delete original to be safe
  p.image = relDest;
  moved++;
}
if (moved > 0) {
  fs.copyFileSync(prodJsonPath, prodJsonPath + '.pre-move.bak');
  fs.writeFileSync(prodJsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Moved and updated', moved, 'images; backup at', prodJsonPath + '.pre-move.bak');
  // regenerate ts
  const tsPath = path.join(repo, 'src', 'data', 'products.ts');
  const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n  sourceCategory?: string;\n  sourceImage?: string;\n  displayCategory?: string;\n}\n\n`;
  const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs(): string[] { return products.map((p) => p.slug); }\nexport function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }\nexport default products;\n';
  fs.writeFileSync(tsPath, tsExport, 'utf8');
  console.log('Wrote', tsPath);
} else console.log('No images moved');
