/* eslint-disable */
// Script: fix-product-details.js
// Purpose: Re-fetch each product sourceUrl and extract clean product sections, removing JSON-LD/schema noise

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

function stripScriptsAndJsonLd(html) {
  // remove <script>...</script> including type application/ld+json
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');
  return html;
}

function htmlToText(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s{2,}/g, ' ').trim();
}

function extractBetweenHeading(html, headingRegex) {
  const re = new RegExp(headingRegex, 'i');
  const m = html.match(re);
  if (!m) return null;
  const start = m.index + m[0].length;
  // find next h2 or h3 or <h1 or end
  const next = html.slice(start).search(/<h[1-6][^>]*>/i);
  const end = next >= 0 ? start + next : html.length;
  return html.slice(start, end);
}

function parseSpecTableFromHtml(blockHtml) {
  const specs = {};
  // try table rows first
  const tableMatch = blockHtml.match(/<table[\s\S]*?<\/table>/i);
  if (tableMatch) {
    const table = tableMatch[0];
    const rows = Array.from(table.matchAll(/<tr[\s\S]*?<\/tr>/gi)).map(r => r[0]);
    rows.forEach(row => {
      const cells = Array.from(row.matchAll(/<(td|th)[^>]*>([\s\S]*?)<\/\1>/gi)).map(c => htmlToText(c[2]));
      if (cells.length >= 2) {
        const key = cells[0].trim();
        const val = cells.slice(1).join(' ').trim();
        if (key) specs[key] = val;
      }
    });
    return specs;
  }
  // fallback: look for <li> pairs or lines like 'Brand: Mars'
  const lis = Array.from(blockHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).map(m => htmlToText(m[1]));
  if (lis.length) {
    lis.forEach(li => {
      const parts = li.split(/:\s*/);
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = parts.slice(1).join(':').trim();
        if (key) specs[key] = val;
      }
    });
    return specs;
  }
  // last resort: find lines like 'Brand\nMars' by splitting block into lines and pairing
  const lines = htmlToText(blockHtml).split(/[\n\r]+/).map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < lines.length - 1; i++) {
    const key = lines[i];
    const val = lines[i+1];
    if (key && val && key.length < 60) {
      specs[key] = val;
      i++; // skip next
    }
  }
  return specs;
}

(async () => {
  const repo = path.resolve(__dirname, '..');
  const dataPath = path.join(repo, 'src', 'data', 'products.generated.json');
  let products = null;
  if (fs.existsSync(dataPath)) {
    products = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } else {
    // try products.ts
    const tsPath = path.join(repo, 'src', 'data', 'products.ts');
    if (!fs.existsSync(tsPath)) {
      console.error('No products.generated.json or products.ts found');
      process.exit(1);
    }
    const ts = fs.readFileSync(tsPath, 'utf8');
    const m = ts.match(/export const products: Product\[] = ([\s\S]*?);\n\nexport function/);
    if (!m) {
      console.error('Could not extract products from products.ts');
      process.exit(1);
    }
    products = JSON.parse(m[1]);
  }

  console.log('Loaded products:', products.length);

  const out = [];
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    console.log(`[${i+1}/${products.length}] Processing ${p.slug}`);
    if (!p.sourceUrl) {
      console.log('  no sourceUrl; preserving existing record but cleaning description/specs');
      // clean description: remove json-ld fragments
      if (p.description && p.description.match(/\{"@context"|schema.org/i)) {
        p.description = p.description.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\{\"@context\"[\s\S]*$/,'').replace(/<[^>]+>/g,' ').replace(/\s{2,}/g,' ').trim();
      }
      // attempt to repair specs if they look malformed (numeric keys or repeated)
      const keys = Object.keys(p.specifications || {});
      const looksBad = keys.length > 0 && (keys.some(k => /^\d+$/.test(k)) || keys.length !== new Set(keys.map(k=>k.toLowerCase())).size);
      if (looksBad) {
        // attempt to rebuild from flat list
        const arr = [];
        for (const k of keys) { arr.push(k); arr.push(p.specifications[k]); }
        const fixed = {};
        for (let j = 0; j < arr.length; j+=2) {
          const key = (arr[j]||'').toString().trim();
          const val = (arr[j+1]||'').toString().trim();
          if (key) fixed[key] = val;
        }
        p.specifications = fixed;
      }
      out.push(p);
      continue;
    }

    try {
      const html = await fetchText(p.sourceUrl);
      let clean = stripScriptsAndJsonLd(html);
      // Extract title
      const titleMatch = clean.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const title = titleMatch ? htmlToText(titleMatch[1]) : p.name;

      // Extract description: prefer a section titled 'Description' or the summary paragraph near top
      let description = '';
      const descSection = extractBetweenHeading(clean, '<h2[^>]*>\s*Description\b[\s\S]*?<\/h2>');
      if (descSection) {
        description = htmlToText(descSection);
      } else {
        // try short description block or first meaningful paragraph under product
        const shortMatch = clean.match(/<div[^>]*class="[^"]*(short-description|product-description|woocommerce-product-details__short-description)[^"]*"[\s\S]*?>[\s\S]*?<\/div>/i);
        if (shortMatch) description = htmlToText(shortMatch[0]);
        else {
          const p1 = clean.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
          description = p1 ? htmlToText(p1[1]) : '';
        }
      }

      // ABOUT THIS ITEM -> features list
      let features = [];
      const aboutSection = extractBetweenHeading(clean, '<h2[^>]*>\s*(About this item|ABOUT THIS ITEM|About This Item)\b[\s\S]*?<\/h2>');
      if (aboutSection) {
        features = Array.from(aboutSection.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).map(m=>htmlToText(m[1]));
        if (!features.length) {
          // fallback: split by <br> or lines
          const text = htmlToText(aboutSection);
          features = text.split(/\.|\n/).map(s=>s.trim()).filter(Boolean).slice(0,10);
        }
      }

      // INGREDIENTS
      let ingredients = '';
      const ingSection = extractBetweenHeading(clean, '<h2[^>]*>\s*(Ingredients|INGREDIENTS)\b[\s\S]*?<\/h2>');
      if (ingSection) ingredients = htmlToText(ingSection);

      // HOW TO USE
      let howToUse = '';
      const howSection = extractBetweenHeading(clean, '<h2[^>]*>\s*(How to use|HOW TO USE|Directions|Usage)\b[\s\S]*?<\/h2>');
      if (howSection) howToUse = htmlToText(howSection);

      // NUTRITION
      let nutrition = null;
      const nutSection = extractBetweenHeading(clean, '<h2[^>]*>\s*(Nutrition|Nutritional Information|Nutrition Information|NUTRITION)\b[\s\S]*?<\/h2>');
      if (nutSection) {
        // parse table
        nutrition = {};
        const tableMatch = nutSection.match(/<table[\s\S]*?<\/table>/i);
        if (tableMatch) {
          const rows = Array.from(tableMatch[0].matchAll(/<tr[\s\S]*?<\/tr>/gi)).map(r=>r[0]);
          rows.forEach(row=>{
            const cells = Array.from(row.matchAll(/<(td|th)[^>]*>([\s\S]*?)<\/\1>/gi)).map(c=>htmlToText(c[2]));
            if (cells.length>=2) nutrition[cells[0].trim()] = cells[1].trim();
          });
        }
      }

      // SPECIFICATIONS
      let specifications = {};
      const specBlock = (()=>{
        // try header 'Product Specification' or 'PRODUCT SPECIFICATION' or 'Product specifications'
        const keys = ['PRODUCT SPECIFICATION','Product Specification','Product specifications','Specification','Specifications'];
        for (const k of keys) {
          const s = extractBetweenHeading(clean, `<h2[^>]*>\\s*${k}\\b[\\s\\S]*?<\\/h2>`);
          if (s) return s;
        }
        // fallback: try to find a table with 'Brand' or 'Supplied By'
        const tableMatch = clean.match(/<table[\s\S]*?<\/table>/i);
        return tableMatch ? tableMatch[0] : null;
      })();
      if (specBlock) {
        specifications = parseSpecTableFromHtml(specBlock);
      }

      // derive brand (try to keep existing if not found)
      const brand = specifications['Brand'] || specifications['brand'] || p.brand || '';

      // category: try to find product_cat or breadcrumb
      let category = p.category || '';
      const catMatch = clean.match(/<a[^>]*class="[^"]*(posted_in|product_cat|breadcrumb)[^"]*"[^>]*>([\s\S]*?)<\/a>/i);
      if (catMatch) category = htmlToText(catMatch[2]).toUpperCase();

      // image: prefer large image in page
      let sourceImage = p.sourceImage || '';
      const imgMatch = clean.match(/<img[^>]*class="[^"]*(wp-post-image|primary-image|attachment)[^"]*"[^>]*src="([^"]+)"/i);
      if (imgMatch) sourceImage = imgMatch[2];

      // cleaned description: remove leftover schema-like fragments
      if (description.match(/\{"@context"|schema.org/i)) {
        description = description.replace(/\{\"@context\"[\s\S]*$/,'');
      }
      description = description.trim();

      const cleaned = Object.assign({}, p, {
        name: title || p.name,
        brand: brand || p.brand || '',
        category: category || p.category || '',
        description: description || p.description || '',
        shortDescription: (description||p.shortDescription||'').substring(0,180),
        specifications: specifications || {},
        features: features || [],
        ingredients: ingredients || p.ingredients || '',
        howToUse: howToUse || p.howToUse || '',
        nutrition: nutrition || p.nutrition || null,
        sourceImage: sourceImage || p.sourceImage || '',
      });

      out.push(cleaned);
    } catch (err) {
      console.warn('  Failed to fetch/parse', p.sourceUrl, err.message);
      out.push(p);
    }
  }

  // write cleaned JSON and regenerate TS
  const outJson = path.join(repo, 'src', 'data', 'products.generated.cleaned.json');
  fs.writeFileSync(outJson, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', outJson);

  // regenerate products.ts (simple export)
  const tsPath = path.join(repo, 'src', 'data', 'products.ts');
  const header = fs.readFileSync(tsPath, 'utf8').split('\n').slice(0,1)[0];
  const content = `export const products = ${JSON.stringify(out, null, 2)};\n\nexport function getAllSlugs(){ return products.map(p => p.slug); }\nexport function getProductBySlug(slug){ return products.find(p => p.slug === slug); }\nexport default products;\n`;
  fs.writeFileSync(tsPath, content, 'utf8');
  console.log('Wrote cleaned', tsPath);

})();
