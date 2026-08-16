/* eslint-disable */
const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const prodJsonPath = path.join(repo, 'src', 'data', 'products.generated.json');
if (!fs.existsSync(prodJsonPath)) { console.error('products.generated.json missing'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(prodJsonPath, 'utf8'));
const tsPath = path.join(repo, 'src', 'data', 'products.ts');
const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n  sourceCategory?: string;\n  sourceImage?: string;\n  displayCategory?: string;\n}\n\n`;
const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs(): string[] { return products.map((p) => p.slug); }\nexport function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }\nexport default products;\n';
fs.writeFileSync(tsPath, tsExport, 'utf8');
console.log('Wrote', tsPath);
