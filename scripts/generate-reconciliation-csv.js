/* eslint-disable */
// Generate CSV reconciliation from scripts/catalogue-audit-report.json
const fs = require('fs');
const path = require('path');
const repo = path.resolve(__dirname, '..');
const inPath = path.join(repo, 'scripts', 'catalogue-audit-report.json');
if (!fs.existsSync(inPath)) { console.error('Audit report not found:', inPath); process.exit(2); }
const report = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const entries = report.entries || [];
const out = [];
out.push(['PRODUCT','CURRENT SLUG','SOURCE URL','CURRENT CATEGORY','SOURCE CATEGORY','CURRENT IMAGE','SOURCE IMAGE','STATUS'].join(','));
for (const e of entries) {
  const row = [
    '"'+((e.name||e.productName||'').replace(/"/g,'""'))+'"',
    '"'+((e.slug||'').replace(/"/g,'""'))+'"',
    '"'+((e.sourceUrl||'').replace(/"/g,'""'))+'"',
    '"'+((e.category||e.localCategory||'').replace(/"/g,'""'))+'"',
    '"'+((e.remoteCategory||'').replace(/"/g,'""'))+'"',
    '"'+((e.image||'').replace(/"/g,'""'))+'"',
    '"'+((e.remoteImage||'').replace(/"/g,'""'))+'"',
    '"'+((e.status||'').replace(/"/g,'""'))+'"'
  ];
  out.push(row.join(','));
}
const outPath = path.join(repo, 'scripts', 'catalogue-reconciliation.csv');
fs.writeFileSync(outPath, out.join('\n'), 'utf8');
console.log('Wrote', outPath);
