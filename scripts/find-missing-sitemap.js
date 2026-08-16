/* eslint-disable */
const fs = require('fs');
const path = require('path');
const https = require('https');
function fetchText(url){return new Promise((resolve,reject)=>{https.get(url,res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>resolve({status:res.statusCode,body:d}));}).on('error',e=>reject(e));});}
(async()=>{
  const repo = path.resolve(__dirname,'..');
  const prodJson = path.join(repo,'src','data','products.generated.json');
  const products = JSON.parse(fs.readFileSync(prodJson,'utf8'));
  const sitemapUrl='https://seabiz.sg/product-sitemap.xml';
  const r = await fetchText(sitemapUrl);
  const urlBlocks = Array.from((r.body||'').matchAll(/<loc>(.*?)<\/loc>/g)).map(m=>m[1].trim());
  const sitemapSet = new Set(urlBlocks.filter(u=>/\/product\//i.test(u)));
  const localSet = new Set(products.map(p=>p.sourceUrl).filter(Boolean));
  const missing = [];
  for(const u of sitemapSet){ if(!localSet.has(u)) missing.push(u); }
  console.log('sitemap count', sitemapSet.size, 'local products', products.length);
  console.log('missing count', missing.length);
  if(missing.length) console.log(missing.join('\n'));
  // list products with empty sourceUrl
  const nosrc = products.filter(p=>!p.sourceUrl).map(p=>p.slug);
  console.log('products with no sourceUrl:', nosrc.length);
})();
