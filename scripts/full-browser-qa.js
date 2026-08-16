/* eslint-disable */
// Full automated browser QA (headless requests against local dev server)
// Usage: node scripts/full-browser-qa.js

const fs = require('fs');
const path = require('path');
const http = require('http');
const https = require('https');

const repo = path.resolve(__dirname, '..');
const prodJson = path.join(repo, 'src', 'data', 'products.generated.json');
if (!fs.existsSync(prodJson)) { console.error('products.generated.json not found'); process.exit(2); }
const products = JSON.parse(fs.readFileSync(prodJson, 'utf8'));

function fetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.get(url, { timeout: 15000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
  });
}

function fetchHead(url) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    const req = lib.request(url, { method: 'HEAD', timeout: 10000 }, (res) => {
      resolve({ status: res.statusCode, headers: res.headers });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.end();
  });
}

(async () => {
  const base = 'http://localhost:3000';
  const report = { generatedAt: new Date().toISOString(), base, totalProducts: products.length, results: [] };

  // fetch listing page once
  let listingHtml = '';
  try {
    const r = await fetch(`${base}/products`);
    if (r.status === 200) listingHtml = r.body;
    else console.warn('Listing page returned', r.status);
  } catch (e) {
    console.error('Failed to fetch listing page', e.message);
  }

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const res = { slug: p.slug, name: p.name, sourceUrl: p.sourceUrl || '', checks: [] };

    // check listing has link
    try {
      const linkPattern = new RegExp(`/products/${p.slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      res.listingLinkFound = !!listingHtml.match(linkPattern);
      res.checks.push({ check: 'listingLinkFound', ok: res.listingLinkFound });
    } catch (e) {
      res.listingLinkFound = false;
      res.checks.push({ check: 'listingLinkFound', ok: false, error: e.message });
    }

    // check listing references image
    try {
      const imgBasename = path.basename((p.image || '').split('?')[0] || '');
      res.listingReferencesImage = imgBasename ? listingHtml.toLowerCase().includes(imgBasename.toLowerCase()) : false;
      res.checks.push({ check: 'listingReferencesImage', ok: res.listingReferencesImage });
    } catch (e) {
      res.listingReferencesImage = false;
      res.checks.push({ check: 'listingReferencesImage', ok: false, error: e.message });
    }

    // fetch product detail page
    try {
      const url = `${base}/products/${p.slug}`;
      const r = await fetch(url);
      res.detailStatus = r.status;
      res.checks.push({ check: 'detailPageStatus200', ok: r.status === 200, status: r.status });

      if (r.status === 200) {
        const html = r.body;
        // check product name present
        res.nameOnPage = (html || '').toLowerCase().includes((p.name || '').toLowerCase().slice(0,30));
        res.checks.push({ check: 'nameOnPage', ok: res.nameOnPage });

        // check displayCategory or category present
        const cat = (p.displayCategory || p.category || '').toLowerCase();
        res.categoryOnPage = cat ? (html || '').toLowerCase().includes(cat.split(' ')[0]) : false;
        res.checks.push({ check: 'categoryOnPage', ok: res.categoryOnPage });

        // find image srcs in page
        const imgMatches = Array.from((html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi))).map(m=>m[1]);
        const imgFound = imgMatches.find(src => {
          const baseName = path.basename(src.split('?')[0] || '').toLowerCase();
          return baseName && baseName === path.basename((p.image||'').split('?')[0]).toLowerCase();
        });
        res.imageSrcs = imgMatches.slice(0,10);
        res.imageMatchOnPage = !!imgFound;
        res.checks.push({ check: 'imageMatchOnDetailPage', ok: res.imageMatchOnPage, matchedSrc: imgFound || null });

        // check main image URL returns 200
        let imageToCheck = imgFound || p.image || p.sourceImage;
        if (imageToCheck && imageToCheck.startsWith('/')) imageToCheck = base + imageToCheck;
        if (imageToCheck) {
          try {
            const head = await fetchHead(imageToCheck);
            res.imageHeadStatus = head.status;
            res.checks.push({ check: 'imageHead200', ok: head.status >=200 && head.status < 300, status: head.status });
          } catch (e) {
            res.imageHeadStatus = 'error';
            res.checks.push({ check: 'imageHead200', ok: false, error: e.message });
          }
        } else {
          res.checks.push({ check: 'imageToCheck', ok: false, error: 'no image URL' });
        }
      }

    } catch (e) {
      res.detailStatus = 'error';
      res.checks.push({ check: 'detailPageFetch', ok: false, error: e.message });
    }

    report.results.push(res);
    process.stdout.write(`.${i%50===49 ? '\n' : ''}`);
  }

  const out = path.join(repo, 'scripts', 'full-browser-qa-report.json');
  fs.writeFileSync(out, JSON.stringify(report, null, 2), 'utf8');
  console.log('\nWrote', out);
})();