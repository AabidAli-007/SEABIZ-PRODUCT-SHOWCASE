/* eslint-disable */
// Recompute displayCategory for products using improved priority mapping
const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const prodJsonPath = path.join(repo, 'src', 'data', 'products.generated.json');
if (!fs.existsSync(prodJsonPath)) { console.error('products.generated.json missing'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(prodJsonPath, 'utf8'));

function mapPriority(src, name, brand) {
  const s = (src || '') + ' ' + (name || '') + ' ' + (brand || '');
  const t = s.toLowerCase();
  // chocolate first
  if (/chocolate|kitkat|mars|cadbury|quality street|nutella|hershey|dairy milk|bounty|twix|snickers|mars chocolate|nestle/i.test(t)) return 'SWEETS & CHOCOLATE';
  if (/biscuit|biscuits|parle|britannia|oreo|cookie|cracker|hide & seek|good day|marie gold|bourbon|digestive|snack|papad|appalam|pappadam|haldiram/i.test(t)) return 'SNACKS & BISCUITS';
  if (/tea|coffee|nescaf|milo|nesquik|tang|drink|beverage|juice|instant|coffee-mate|nescafe|nesquik/i.test(t)) return 'BEVERAGES';
  if (/milk|lassi|ghee|amul|dairy|milk powder|milk 1l|1l carton|butter|cheese/i.test(t)) return 'DAIRY';
  if (/masala|spice|mdh|everest|kashmiri|biryani|chilli powder|garam masala|masala powder/i.test(t)) return 'MASALA & SPICES';
  if (/rice|noodle|noodles|maggi|pasta|vermicelli|basmati|grocery|ready mix|pickle|pickles|paste|jam|honey/i.test(t)) return 'GROCERY';
  if (/deodorant|shampoo|toothpaste|soap|personal care|perfume|nivea|rexona|brut/i.test(t)) return 'PERSONAL CARE';
  if (/pickle|paste|spread|nutella|jam|preserve/i.test(t)) return 'PICKLES & PASTES';
  return 'OTHER';
}

let changed=0;
for(const p of products){
  const newDisp = mapPriority(p.sourceCategory||'', p.name||'', p.brand||'');
  if(p.displayCategory !== newDisp){ p.displayCategory = newDisp; changed++; }
}

if(changed>0){
  fs.copyFileSync(prodJsonPath, prodJsonPath + '.pre-normalize.bak');
  fs.writeFileSync(prodJsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Updated displayCategory for', changed, 'products');
  // regenerate ts
  const tsPath = path.join(repo, 'src', 'data', 'products.ts');
  const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n  sourceCategory?: string;\n  sourceImage?: string;\n  displayCategory?: string;\n}\n\n`;
  const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs(): string[] { return products.map((p) => p.slug); }\nexport function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }\nexport default products;\n';
  fs.writeFileSync(tsPath, tsExport, 'utf8');
  console.log('Wrote', tsPath);
} else console.log('No displayCategory changes');
