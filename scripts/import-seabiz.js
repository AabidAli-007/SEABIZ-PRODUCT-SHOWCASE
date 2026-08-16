/* eslint-disable */
console.log('IMPORTER SCRIPT START');
// Automated SEABIZ importer (lightweight)

console.log('Node version:', process.version);
// Usage: node scripts/import-seabiz.js

const fs = require('fs');
const path = require('path');
const https = require('https');

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve(data));
    }).on('error', (e) => reject(e));
  });
}

function downloadBinary(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode >= 400) return reject(new Error('Failed to download: ' + url + ' status ' + res.statusCode));
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

(async () => {
  const repo = path.resolve(__dirname, '..');
  const publicDir = path.join(repo, 'public');
  const productsDir = path.join(publicDir, 'products');
  if (!fs.existsSync(productsDir)) fs.mkdirSync(productsDir, { recursive: true });

  const sitemapUrl = 'https://seabiz.sg/product-sitemap.xml';
  console.log('Fetching sitemap...', sitemapUrl);
  console.log('Sitemap URL set to', sitemapUrl);
  const xml = await fetchText(sitemapUrl);
  console.log('Sitemap fetched, length:', xml.length);

  // Extract <url> blocks
  const urlBlocks = Array.from(xml.matchAll(/<url>([\s\S]*?)<\/url>/g)).map(m => m[1]);
  console.log('Found', urlBlocks.length, 'products in sitemap');

  const products = [];

  for (let i = 0; i < urlBlocks.length; i++) {
    const block = urlBlocks[i];
    const locMatch = block.match(/<loc>(.*?)<\/loc>/);
    if (!locMatch) continue;
    const productUrl = locMatch[1].trim();
    // Only import canonical product pages — skip cart/category/search/home/shop pages
    if (!/\/product\//i.test(productUrl)) {
      console.log('Skipping non-product URL from sitemap:', productUrl);
      continue;
    }
    // extract image from image:loc
    const imgMatch = block.match(/<image:loc>(.*?)<\/image:loc>/);
    const imageUrl = imgMatch ? imgMatch[1].trim() : null;

    try {
      console.log(`[${i+1}/${urlBlocks.length}] Fetching product page:`, productUrl);
      const html = await fetchText(productUrl);
      // extract title (h1 or title tag)
      let name = '';
      let titleMatch = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      if (titleMatch) {
        name = titleMatch[1].replace(/<[^>]+>/g, '').trim();
      } else {
        const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        name = t ? t[1].replace(/<[^>]+>/g, '').trim() : '';
      }

      // fallback to slug-derived name
      const slugParts = productUrl.replace(/https?:\/\//, '').split('/').filter(Boolean);
      const slug = slugParts[slugParts.length - 1] || productUrl.replace(/https?:\/\/[^/]+\//, '').replace(/\/$/, '');
      if (!name) name = slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

      // Reject generic or navigation pages based on title/content
      const lowerName = (name || '').toLowerCase();
      const lowerHtml = (html || '').toLowerCase();
      const rejectKeywords = ['shop', 'cart', 'checkout', 'my account', 'search', 'product unavailable', 'product is unavailable', 'category', 'tag', 'home'];
      if (rejectKeywords.some(k => lowerName.includes(k) || lowerHtml.includes(k))) {
        console.log('Skipping page as non-product or placeholder based on content/title:', productUrl, name);
        continue;
      }

      // extract description: take content before PRODUCT SPECIFICATION or before "PRODUCT SPECIFICATION" header
      let description = '';
      const specIdx = html.search(/PRODUCT SPECIFICATION/i);
      if (specIdx >= 0) {
        const snippet = html.substring(0, specIdx);
        description = snippet.replace(/<[^>]+>/g, '\n').replace(/\s{2,}/g, ' ').trim();
        // take first 800 chars
        description = description.substring(0, 800).trim();
      } else {
        // fallback: take first paragraph
        const p = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
        description = p ? p[1].replace(/<[^>]+>/g, '').trim() : '';
      }

      // extract simple specifications block
      const specs = {};
      const specBlockMatch = html.match(/PRODUCT SPECIFICATION[\s\S]*?ABOUT THIS ITEM/i);
      if (specBlockMatch) {
        const blockText = specBlockMatch[0];
        // find lines like Brand\n\nMDH
        const lines = blockText.split(/<br\s*\/?>|<li[^>]*>|<\/li>|<div[^>]*>|<\/div>|\n/).map(s => s.replace(/<[^>]+>/g,'').trim()).filter(Boolean);
        for (let j = 0; j < lines.length - 1; j++) {
          const key = lines[j];
          const val = lines[j+1];
          if (key && val && key.length < 40) {
            specs[key] = val;
          }
        }
      } else {
        // simple regex pairs in the page for "Brand\n\nMDH"
        const brandMatch = html.match(/Brand[\s\S]{0,80}?([A-Z][A-Za-z0-9 &\-]+)/i);
        if (brandMatch) specs['Brand'] = brandMatch[1].trim();
      }

      // derive brand
      const brand = specs['Brand'] || specs['brand'] || '';

      // category inference: try to find breadcrumb or product category in page
      let category = 'OTHER';
      const catMatch = html.match(/product_cat.*?>([\s\S]*?)<\/a>/i);
      if (catMatch) {
        category = catMatch[1].replace(/<[^>]+>/g,'').trim().toUpperCase();
      } else {
        // try to find Category: label
        const cat2 = html.match(/Category:\s*<.*?>([\s\S]*?)<\/|Category\s*<strong>([\s\S]*?)<\/strong>/i);
        if (cat2) category = (cat2[1] || cat2[2] || 'OTHER').toUpperCase();
      }

      // prepare image local path
      let imageLocal = '';
      if (imageUrl) {
        try {
          const ext = path.extname(imageUrl).split('?')[0] || '.jpg';
          // safe category folder name
          const catFolder = category.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'other';
          const destDir = path.join(productsDir, catFolder);
          if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
          const filename = slug + ext;
          const destPath = path.join(destDir, filename);
          const relPath = `/products/${catFolder}/${filename}`;
          if (!fs.existsSync(destPath)) {
            console.log('  Downloading image:', imageUrl);
            await downloadBinary(imageUrl, destPath);
          }
          imageLocal = relPath;
        } catch (e) {
          console.warn('  Image download failed for', imageUrl, e.message);
        }
      }

      const product = {
        id: slug,
        slug: slug,
        name: name,
        brand: brand || '',
        category: category || '',
        subcategory: '',
        description: description || '',
        shortDescription: (description || '').substring(0, 180),
        productCode: '',
        packSize: '',
        unit: '',
        origin: '',
        availability: '',
        image: imageLocal || '',
        gallery: [],
        features: [],
        specifications: specs,
        relatedProducts: [],
        seoTitle: name,
        seoDescription: (description || '').substring(0, 160),
        featured: false,
        sourceUrl: productUrl,
      };

      products.push(product);

    } catch (err) {
      console.warn('Failed to fetch product', productUrl, err.message);
    }
  }

  // Write generated JSON and TS
  const outJson = path.join(repo, 'src', 'data', 'products.generated.json');
  fs.writeFileSync(outJson, JSON.stringify(products, null, 2), 'utf8');
  console.log('Wrote', outJson);

  // Create TypeScript file
  const tsPath = path.join(repo, 'src', 'data', 'products.ts');
  const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n}\n\n`;
  const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs() { return products.map(p => p.slug); }\nexport function getProductBySlug(slug){ return products.find(p => p.slug === slug); }\nexport default products;\n';
  fs.writeFileSync(tsPath, tsExport, 'utf8');
  console.log('Wrote', tsPath);

  console.log('Import complete. Products:', products.length);
  })();
