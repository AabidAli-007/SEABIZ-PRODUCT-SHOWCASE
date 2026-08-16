/* eslint-disable */
// Reconcile images and categories for all local products using live SEABIZ product pages.
// - For each product in src/data/products.generated.json, fetch its sourceUrl and find the best image URL
// - Download the image into public/products/<display-folder>/<slug>.<ext>
// - Back up any existing local image to public/products/_backups/
// - Set product.image to the new browser-relative path
// - Set product.sourceCategory and product.displayCategory
// Usage: node scripts/reconcile-images-and-categories.js

const fs = require('fs');
const path = require('path');
const https = require('https');

function fetchText(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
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
      try { fs.unlinkSync(dest); } catch (e) {}
      reject(err);
    });
  });
}

function findBestImageFromHtml(html, pageUrl) {
  // try JSON-LD
  const jsonMatches = Array.from(html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi));
  for (const m of jsonMatches) {
    try {
      const j = JSON.parse(m[1]);
      // drill into common fields
      const candidates = [];
      function pushImg(x) {
        if (!x) return;
        if (typeof x === 'string') candidates.push(x);
        else if (Array.isArray(x)) x.forEach(v => typeof v === 'string' && candidates.push(v));
        else if (x.url) candidates.push(x.url);
      }
      if (Array.isArray(j)) j.forEach(obj => pushImg(obj.image || obj.thumbnailUrl || obj.thumbnail));
      else { pushImg(j.image || j.thumbnailUrl || j.thumbnail); if (j['@graph']) j['@graph'].forEach(obj => pushImg(obj.image || obj.thumbnailUrl || obj.thumbnail)); }
      if (candidates.length) {
        // prefer wp-content uploads
        const wp = candidates.find(c => /wp-content\/uploads/.test(c));
        if (wp) return wp;
        return candidates[0];
      }
    } catch (e) {}
  }

  // meta og:image
  const og = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
  if (og) return og[1];

  // look for wp-content/uploads assets in page
  const uploads = Array.from(html.matchAll(/https?:\/\/(?:[\w.-]+)\/wp-content\/uploads\/["'\)\s>]*([^"'\s>]+)/gi)).map(m => m[0].replace(/\)$/, ''));
  if (uploads && uploads.length) return uploads[0];

  // look for <img id="primaryimage" src="...">
  const img = html.match(/<img[^>]+id=["']?primaryimage["']?[^>]+src=["']([^"']+)["']/i);
  if (img) return img[1];

  // last resort: any image tag in content with jpg/png
  const any = html.match(/<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp))["'][^>]*>/i);
  if (any) return any[1];

  return null;
}

function mapSourceToDisplayCategory(src) {
  if (!src) return 'OTHER';
  const s = src.toLowerCase();
  if (/tea|coffee|milo|nescaf|nesquik|tang|drink|beverage|powder|instant|juice|mango|drink|chocolate drink|nescafe/i.test(s)) return 'BEVERAGES';
  if (/milk|lassi|ghee|amul|dairy|cheese|butter|paneer/i.test(s)) return 'DAIRY';
  if (/chocolate|quality street|cadbury|mars|kitkat|nutella|nestle|bounty|twix|hershey|snack chocolate/i.test(s)) return 'SWEETS & CHOCOLATE';
  if (/biscuit|biscuits|parle|britannia|snack|papad|appalam|pappadam|haldiram|cookie|cracker/i.test(s)) return 'SNACKS & BISCUITS';
  if (/rice|noodle|noodles|maggi|grocery|pasta|vermicelli|ready mix|basmati|saffron|pickles|paste/i.test(s)) return 'GROCERY';
  if (/masala|spice|mdh|everest|chili|kashmiri|biryani|masala/i.test(s)) return 'MASALA & SPICES';
  if (/deodorant|shampoo|toothpaste|soap|personal|nivea|rexona|brut|personal care|perfume/i.test(s)) return 'PERSONAL CARE';
  if (/pickle|paste|jam|spread|nutella|spread/i.test(s)) return 'PICKLES & PASTES';
  return 'OTHER';
}

(async () => {
  const repo = path.resolve(__dirname, '..');
  const prodJsonPath = path.join(repo, 'src', 'data', 'products.generated.json');
  if (!fs.existsSync(prodJsonPath)) { console.error('products.generated.json missing'); process.exit(2); }
  const products = JSON.parse(fs.readFileSync(prodJsonPath, 'utf8'));
  const publicDir = path.join(repo, 'public');
  const prodDir = path.join(publicDir, 'products');
  if (!fs.existsSync(prodDir)) fs.mkdirSync(prodDir, { recursive: true });
  const backupDir = path.join(prodDir, '_backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

  let replaced = 0;
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    process.stdout.write(`(${i+1}/${products.length}) ${p.slug} ... `);
    if (!p.sourceUrl) { console.log('no sourceUrl, skipping'); continue; }
    try {
      const r = await fetchText(p.sourceUrl);
      if (r.status !== 200) { console.log('source fetch failed', r.status); continue; }
      const html = r.body;
      // determine source image (prefer audit-added sourceImage if present)
      let remoteImg = p.sourceImage || null;
      if (!remoteImg || remoteImg.includes('#')) {
        const found = findBestImageFromHtml(html, p.sourceUrl);
        if (found) remoteImg = found;
      }
      if (!remoteImg) { console.log('no remote image found'); continue; }
      // normalize remoteImg absolute
      if (remoteImg.startsWith('//')) remoteImg = 'https:' + remoteImg;
      if (remoteImg.startsWith('/')) {
        const u = new URL(p.sourceUrl);
        remoteImg = u.origin + remoteImg;
      }
      // get extension
      const extMatch = remoteImg.match(/\.([a-zA-Z0-9]{3,4})(?:\?|$|#)/);
      const ext = extMatch ? '.' + extMatch[1].toLowerCase() : '.jpg';

      // compute display category
      const sourceCat = (p.sourceCategory || p.category || 'OTHER').toString();
      const displayCat = mapSourceToDisplayCategory(sourceCat);
      const folder = displayCat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const destDir = path.join(prodDir, folder);
      if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
      const filename = p.slug + ext;
      const destPath = path.join(destDir, filename);
      const relPath = `/products/${folder}/${filename}`;

      // if existing local file exists and differs from destPath, back it up
      if (p.image) {
        const existingLocal = path.join(publicDir, p.image.replace(/^\//, ''));
        if (fs.existsSync(existingLocal) && path.resolve(existingLocal) !== path.resolve(destPath)) {
          const ts = Date.now();
          const base = path.basename(existingLocal);
          const bkp = path.join(backupDir, `${p.slug}__${ts}__${base}`);
          fs.copyFileSync(existingLocal, bkp);
        }
      }

      // download remoteImg unless destPath already exists and size > 0
      let needDownload = true;
      if (fs.existsSync(destPath)) {
        const stats = fs.statSync(destPath);
        if (stats.size > 100) needDownload = false; // assume ok
      }
      if (needDownload) {
        try {
          await downloadBinary(remoteImg, destPath);
          console.log('downloaded');
        } catch (e) {
          console.log('download failed:', e.message);
          continue;
        }
      } else {
        console.log('exists');
      }

      // update product.image, sourceCategory and displayCategory
      p.sourceCategory = typeof p.sourceCategory === 'string' ? p.sourceCategory : String(p.sourceCategory || '');
      p.sourceImage = remoteImg;
      p.displayCategory = displayCat;
      p.image = relPath;
      replaced++;
    } catch (e) {
      console.log('error', e.message);
    }
  }

  // backup products.generated.json
  const bak = prodJsonPath + '.pre-reconcile.bak';
  fs.copyFileSync(prodJsonPath, bak);
  fs.writeFileSync(prodJsonPath, JSON.stringify(products, null, 2), 'utf8');
  console.log('Patched products, replaced images:', replaced, 'backup:', bak);

  // regenerate products.ts
  const tsPath = path.join(repo, 'src', 'data', 'products.ts');
  const header = `export interface Product {\n  id: string;\n  slug: string;\n  name: string;\n  brand: string;\n  category: string;\n  subcategory: string;\n  description: string;\n  shortDescription: string;\n  productCode: string;\n  packSize: string;\n  unit: string;\n  origin: string;\n  availability: string;\n  image: string;\n  gallery: string[];\n  features: string[];\n  specifications: Record<string, string>;\n  relatedProducts: string[];\n  seoTitle?: string;\n  seoDescription?: string;\n  featured?: boolean;\n  sourceUrl?: string;\n  sourceCategory?: string;\n  sourceImage?: string;\n  displayCategory?: string;\n}\n\n`;
  const tsExport = header + 'export const products: Product[] = ' + JSON.stringify(products, null, 2) + ';\n\nexport function getAllSlugs(): string[] { return products.map((p) => p.slug); }\nexport function getProductBySlug(slug: string): Product | undefined { return products.find((p) => p.slug === slug); }\nexport default products;\n';
  fs.writeFileSync(tsPath, tsExport, 'utf8');
  console.log('Wrote', tsPath);
})();
