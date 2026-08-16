/* eslint-disable */
// Normalize product categories and move images into canonical folders
// Usage: node scripts/normalize-products.js

const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const dataJson = path.join(repo, 'src', 'data', 'products.generated.json');
const dataTs = path.join(repo, 'src', 'data', 'products.ts');
const publicDir = path.join(repo, 'public', 'products');

if (!fs.existsSync(dataJson)) {
  console.error('products.generated.json not found. Run importer first.');
  process.exit(1);
}

const products = JSON.parse(fs.readFileSync(dataJson, 'utf8'));

// canonical mapping
const categoryMap = [
  { name: 'BEVERAGES', folder: 'beverages', keywords: ['coffee', 'tea', 'nescaf', 'milo', 'nesquik', 'nesqu', 'tang', 'drink', 'powder', 'health drink', 'instant drink'] },
  { name: 'DAIRY PRODUCTS', folder: 'dairy', keywords: ['milk', 'nido', 'ghee', 'lassi', 'milk powder', 'amul', 'nido'] },
  { name: 'SWEETS & CHOCOLATE', folder: 'chocolate', keywords: ['chocolate', 'dairy milk', 'cadbury', 'mars', 'snickers', 'toblerone', 'twix', 'quality street', 'kitkat', 'bounty', 'nutella'] },
  { name: 'SNACKS & BISCUITS', folder: 'biscuits', keywords: ['biscuit', 'biscuits', 'parle', 'britannia', 'papad', 'namkeen', 'bhujia', 'snack', 'cracker'] },
  { name: 'GROCERY ITEMS', folder: 'grocery', keywords: ['rice', 'noodle', 'maggi', 'ready-mix', 'gits', 'safa', 'honey', 'oil', 'pickle'] },
  { name: 'MASALA & SPICES', folder: 'masala', keywords: ['masala', 'everest', 'mdh', 'shan', 'spice', 'chili', 'chilli', 'turmeric', 'pepper'] },
  { name: 'PERSONAL CARE', folder: 'personal-care', keywords: ['deodorant', 'shampoo', 'toothpaste', 'listerine', 'nivea', 'dove', 'colgate', 'rexona', 'gillete', 'vaseline'] },
  { name: 'PICKLES & PASTES', folder: 'pickles', keywords: ['pickle', 'paste', 'priya', 'ginger'] },
  { name: 'OTHER PRODUCTS', folder: 'other', keywords: [] },
];

function classifyProduct(p) {
  const text = (p.name + ' ' + (p.brand || '') + ' ' + (p.category || '') + ' ' + JSON.stringify(p.specifications || {})).toLowerCase();
  for (const cat of categoryMap) {
    for (const kw of cat.keywords) {
      if (!kw) continue;
      if (text.includes(kw)) return cat;
    }
  }
  // fallback heuristics
  if (text.match(/chocolate|cadbury|mars|snickers|kitkat|toblerone|quality street|nutella/)) return categoryMap.find(c=>c.folder==='chocolate');
  if (text.match(/milk|nido|lassi|ghee/)) return categoryMap.find(c=>c.folder==='dairy');
  if (text.match(/tea|coffee|nescafe|milo|nesquik|tang/)) return categoryMap.find(c=>c.folder==='beverages');
  if (text.match(/masala|mdh|everest|shan/)) return categoryMap.find(c=>c.folder==='masala');
  if (text.match(/biscuit|parle|britannia|papad|namkeen/)) return categoryMap.find(c=>c.folder==='biscuits');
  if (text.match(/toothpaste|deodorant|shampoo|nivea|dove|colgate/)) return categoryMap.find(c=>c.folder==='personal-care');
  if (text.match(/rice|noodle|maggi|gits|safa/)) return categoryMap.find(c=>c.folder==='grocery');
  if (text.match(/pickle|paste|priya/)) return categoryMap.find(c=>c.folder==='pickles');
  return categoryMap.find(c=>c.folder==='other');
}

let moved = 0;
let updatedCount = 0;

for (const p of products) {
  const cat = classifyProduct(p);
  if (!cat) continue;

  // update product.category to canonical name
  const canonical = cat.name;
  if (p.category !== canonical) {
    p.category = canonical;
    updatedCount++;
  }

  // if product has image, move image file to canonical folder
  if (p.image && p.image.startsWith('/products/')) {
    const rel = p.image.replace(/^\//, '');
    const srcPath = path.join(repo, 'public', rel);
    if (fs.existsSync(srcPath)) {
      const filename = path.basename(srcPath);
      const destDir = path.join(publicDir, cat.folder);
      if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
      const destPath = path.join(destDir, filename);
      // if not same path, move
      if (path.normalize(srcPath) !== path.normalize(destPath)) {
        try {
          fs.renameSync(srcPath, destPath);
          p.image = `/products/${cat.folder}/${filename}`;
          moved++;
        } catch (e) {
          // if rename fails (cross-device), copy and unlink
          try {
            fs.copyFileSync(srcPath, destPath);
            fs.unlinkSync(srcPath);
            p.image = `/products/${cat.folder}/${filename}`;
            moved++;
          } catch (err) {
            console.warn('Failed to move', srcPath, '->', destPath, err.message);
          }
        }
      }
    }
  }
}

// write back JSON and update products.ts
fs.writeFileSync(dataJson, JSON.stringify(products, null, 2), 'utf8');
console.log('Updated', updatedCount, 'product categories. Moved', moved, 'images.');

// regenerate src/data/products.ts to export typed array
const tsPath = dataTs;
const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n}\n\n`;
const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs(): string[] { return products.map((p) => p.slug); }\nexport function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }\nexport default products;\n';
fs.writeFileSync(tsPath, tsExport, 'utf8');
console.log('Wrote', tsPath);

console.log('Normalization complete.');
