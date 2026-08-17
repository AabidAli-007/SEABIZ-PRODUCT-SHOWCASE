import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataPath = path.join(__dirname, '../src/data/products.generated.json');
const publicDir = path.join(__dirname, '../public');

async function audit() {
  if (!fs.existsSync(dataPath)) {
    console.error("products.generated.json not found");
    return;
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  const report = [];
  
  let good = 0;
  let missing = 0;

  for (const product of data) {
    const imagePath = product.image;
    
    // Convert e.g., /products/coffee/xyz.jpg to absolute path
    const localPath = path.join(publicDir, imagePath.startsWith('/') ? imagePath.slice(1) : imagePath);
    
    let status = 'MISSING';
    let resolution = 'N/A';
    
    if (fs.existsSync(localPath)) {
      status = 'GOOD';
      good++;
    } else {
      missing++;
    }

    report.push({
      product: product.name,
      slug: product.slug,
      imagePath: imagePath,
      sourceImage: product.sourceImage,
      resolution,
      status
    });
  }

  const reportPath = path.join(__dirname, 'audit_report.json');
  fs.writeFileSync(reportPath, JSON.stringify({ summary: { total: data.length, good, missing }, details: report }, null, 2));
  console.log(`Audit complete. Total: ${data.length}, Good: ${good}, Missing: ${missing}`);
}

audit();
