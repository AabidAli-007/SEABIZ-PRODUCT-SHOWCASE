/* eslint-disable */
// Catalogue audit: compares local products to live seabiz.sg product pages
// Usage: node scripts/catalogue-audit.js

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

function parseJsonLd(html) {
  const matches = Array.from(html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi));
  const results = [];
  for (const m of matches) {
    try {
      const j = JSON.parse(m[1]);
      if (Array.isArray(j)) results.push(...j);
      else if (j['@graph']) results.push(...(Array.isArray(j['@graph']) ? j['@graph'] : [j['@graph']]));
      else results.push(j);
    } catch (e) {
      // ignore parse errors
    }
  }
  return results;
}

function extractRemoteInfo(html, url) {
  const jsonLd = parseJsonLd(html);
  let candidate = null;
  // Prefer Product or WebPage with image props
  for (const obj of jsonLd) {
    if (!candidate) candidate = obj;
    if (obj['@type'] && /Product/i.test(obj['@type'])) { candidate = obj; break; }
    if (obj['@type'] && /WebPage/i.test(obj['@type']) && obj['thumbnailUrl']) candidate = obj;
  }

  const info = { name: '', image: '', category: '', sku: '', source: url };
  if (candidate) {
    info.name = candidate.name || info.name;
    if (candidate.thumbnailUrl) info.image = candidate.thumbnailUrl;
    if (candidate.image) {
      if (typeof candidate.image === 'string') info.image = candidate.image;
      else if (Array.isArray(candidate.image) && candidate.image.length) info.image = candidate.image[0];
      else if (candidate.image['@id']) info.image = candidate.image['@id'];
    }
    if (candidate.sku) info.sku = candidate.sku;
  }

  // fallback: og:image
  if (!info.image) {
    const og = html.match(/<meta\s+property=(?:"|')og:image(?:"|')\s+content=(?:"|')([^"']+)(?:"|')/i);
    if (og) info.image = og[1];
  }

  // fallback: h1
  if (!info.name) {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
    if (h1) info.name = h1[1].replace(/<[^>]+>/g, '').trim();
  }

  // attempt to find category via breadcrumb or product_cat link
  let cat = '';
  const bc = html.match(/<a[^>]+class=["'][^"']*(?:product_cat|breadcrumb|cat-item)[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
  if (bc) cat = bc[1].replace(/<[^>]+>/g, '').trim();
  if (!cat) {
    const cat2 = html.match(/product_cat.*?>([\s\S]*?)<\/a>/i);
    if (cat2) cat = cat2[1].replace(/<[^>]+>/g, '').trim();
  }
  if (!cat) {
    // try label "Category" in page
    const m = html.match(/Category[^<]{0,30}<[^>]*>([\s\S]*?)<\//i);
    if (m) cat = m[1].replace(/<[^>]+>/g, '').trim();
  }
  info.category = (cat || '').toUpperCase();

  return info;
}

(async () => {
  const repo = path.resolve(__dirname, '..');
  const dataJson = path.join(repo, 'src', 'data', 'products.generated.json');
  const dataTs = path.join(repo, 'src', 'data', 'products.ts');
  let products = null;
  if (fs.existsSync(dataJson)) products = JSON.parse(fs.readFileSync(dataJson, 'utf8'));
  else if (fs.existsSync(dataTs)) {
    const txt = fs.readFileSync(dataTs, 'utf8');
    const m = txt.match(/export const products: Product\[\] = (\[([\s\S]*)\]);/m);
    if (m) products = JSON.parse(m[1]);
  }
  if (!products) { console.error('No products source found'); process.exit(2); }

  const publicDir = path.join(repo, 'public');

  // fetch sitemap
  const sitemapUrl = 'https://seabiz.sg/product-sitemap.xml';
  console.log('Fetching sitemap:', sitemapUrl);
  let sitemap = null;
  try {
    const r = await fetchText(sitemapUrl);
    if (r.status === 200) sitemap = r.body;
  } catch (e) { console.warn('Failed to fetch sitemap', e.message); }

  const sitemapUrls = new Set();
  if (sitemap) {
    const urlBlocks = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g)).map(m => m[1].trim());
    for (const u of urlBlocks) sitemapUrls.add(u);
    console.log('Sitemap product urls:', sitemapUrls.size);
  }

  const report = {
    generatedAt: new Date().toISOString(),
    totalLocalProducts: products.length,
    totalSitemapProducts: sitemapUrls.size || 0,
    missingProducts: [],
    wrongCategoryProducts: [],
    wrongImageProducts: [],
    duplicateProducts: [],
    invalidEntries: [],
    missingImages: [],
    needsReview: [],
    entries: []
  };

  // quick duplicates checks
  const slugCounts = {};
  const idCounts = {};
  const sourceCounts = {};
  for (const p of products) {
    slugCounts[p.slug] = (slugCounts[p.slug] || 0) + 1;
    idCounts[p.id] = (idCounts[p.id] || 0) + 1;
    if (p.sourceUrl) sourceCounts[p.sourceUrl] = (sourceCounts[p.sourceUrl] || 0) + 1;
  }
  for (const s in slugCounts) if (slugCounts[s] > 1) report.duplicateProducts.push({ type: 'slug', slug: s, count: slugCounts[s] });
  for (const i in idCounts) if (idCounts[i] > 1) report.duplicateProducts.push({ type: 'id', id: i, count: idCounts[i] });
  for (const u in sourceCounts) if (sourceCounts[u] > 1) report.duplicateProducts.push({ type: 'sourceUrl', sourceUrl: u, count: sourceCounts[u] });

  // check missing from sitemap
  if (sitemapUrls.size) {
    const localUrls = new Set(products.map(p => p.sourceUrl).filter(Boolean));
    for (const u of sitemapUrls) {
      if (!localUrls.has(u) && /\/product\//i.test(u)) report.missingProducts.push(u);
    }
  }

  // iterate local products and fetch source page metadata
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const entry = {
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category || '',
      image: p.image || '',
      sourceUrl: p.sourceUrl || '',
      status: 'UNKNOWN',
      notes: []
    };

    // check image exists locally
    if (p.image) {
      const imgPath = p.image.replace(/^\//, '');
      const full = path.join(publicDir, imgPath);
      if (!fs.existsSync(full)) {
        report.missingImages.push({ slug: p.slug, image: p.image, sourceUrl: p.sourceUrl || '' });
        entry.notes.push('Missing local image file');
      }
    } else {
      report.missingImages.push({ slug: p.slug, image: p.image, sourceUrl: p.sourceUrl || '' });
      entry.notes.push('No image path in product record');
    }

    // fetch remote page if sourceUrl available
    if (p.sourceUrl) {
      try {
        const r = await fetchText(p.sourceUrl);
        if (r.status !== 200) {
          entry.status = 'MISSING';
          entry.notes.push('Source URL returned status ' + r.status);
          report.entries.push(entry);
          continue;
        }
        const html = r.body;
        const remote = extractRemoteInfo(html, p.sourceUrl);
        // attach remote info to entry
        entry.remoteName = remote.name || '';
        entry.remoteImage = remote.image || '';
        entry.remoteCategory = remote.category || '';

        // normalize compare name
        const norm = s => (s||'').replace(/\s+/g,' ').trim().toLowerCase();
        if (remote.name) {
          if (norm(remote.name) !== norm(p.name)) {
            entry.notes.push(`Name mismatch: local='${p.name}' remote='${remote.name}'`);
            entry.status = 'NEEDS_REVIEW';
            report.needsReview.push({ slug: p.slug, localName: p.name, remoteName: remote.name, sourceUrl: p.sourceUrl });
          }
        } else {
          entry.notes.push('Remote name not found');
          entry.status = entry.status === 'UNKNOWN' ? 'NEEDS_REVIEW' : entry.status;
        }

        // compare images -- look at filename parts
        if (remote.image) {
          const remoteImg = remote.image.split('?')[0];
          const remoteBase = path.basename(remoteImg).toLowerCase();
          const localBase = path.basename((p.image||'')).toLowerCase();
          if (localBase && remoteBase && localBase !== remoteBase) {
            entry.notes.push(`Image mismatch: local='${localBase}' remote='${remoteBase}'`);
            entry.status = entry.status === 'UNKNOWN' ? 'WRONG_IMAGE' : entry.status;
            report.wrongImageProducts.push({ slug: p.slug, localImage: p.image, remoteImage: remote.image, sourceUrl: p.sourceUrl });
          }
        } else {
          entry.notes.push('Remote image not found');
          entry.status = entry.status === 'UNKNOWN' ? 'NEEDS_REVIEW' : entry.status;
        }

        // compare category if remote category detected
        if (remote.category) {
          const normCat = (c) => (c||'').replace(/\s+/g,' ').trim().toUpperCase();
          if (normCat(remote.category) && normCat(remote.category) !== normCat(p.category)) {
            entry.notes.push(`Category mismatch: local='${p.category}' remote='${remote.category}'`);
            entry.status = entry.status === 'UNKNOWN' ? 'WRONG_CATEGORY' : entry.status;
            report.wrongCategoryProducts.push({ slug: p.slug, localCategory: p.category, remoteCategory: remote.category, sourceUrl: p.sourceUrl });
          }
        }

        if (entry.status === 'UNKNOWN') entry.status = 'CORRECT';

      } catch (e) {
        entry.status = 'MISSING';
        entry.notes.push('Failed to fetch source: ' + e.message);
      }
    } else {
      entry.status = 'INVALID';
      entry.notes.push('No sourceUrl in product record');
      report.invalidEntries.push({ slug: p.slug, id: p.id });
    }

    report.entries.push(entry);
  }

  report.totalVerifiedProducts = report.entries.length;

  // summary counts
  report.summary = {
    correct: report.entries.filter(e => e.status === 'CORRECT').length,
    wrongCategory: report.wrongCategoryProducts.length,
    wrongImage: report.wrongImageProducts.length,
    missingImages: report.missingImages.length,
    needsReview: report.needsReview.length,
    duplicates: report.duplicateProducts.length,
    missingProductsFromSitemap: report.missingProducts.length
  };

  const out = path.join(repo, 'scripts', 'catalogue-audit-report.json');
  fs.writeFileSync(out, JSON.stringify(report, null, 2), 'utf8');
  console.log('Wrote audit report to', out);
  console.log('Summary:', report.summary);
})();
