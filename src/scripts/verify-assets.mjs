import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');

const REQUIRED_ASSETS = [
  'public/images/corporate/factory-automated-line.jpg',
  'public/images/corporate/factory-spine-casting.jpg',
  'public/images/corporate/factory-cleanroom.jpg',
  'public/images/corporate/solar-rooftop-commercial.jpg',
  'public/images/corporate/solar-rooftop-residential.jpg',
  'public/images/corporate/home-inverter-livingroom.jpg',
  'public/images/corporate/datacenter-ups-rack.jpg',
  'public/images/corporate/engineer-quality-testing.jpg',
  'public/images/corporate/nelamangala-plant-aerial.jpg',
  'public/images/corporate/recycling-lead-facility.jpg',
];

console.log('Verifying enterprise photographic assets...');
let missingOrInvalid = 0;

for (const assetPath of REQUIRED_ASSETS) {
  const fullPath = path.join(rootDir, assetPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`❌ Missing asset: ${assetPath}`);
    missingOrInvalid++;
  } else {
    const stats = fs.statSync(fullPath);
    if (stats.size < 1000) {
      console.error(`⚠️ Asset too small / corrupt (${stats.size} bytes): ${assetPath}`);
      missingOrInvalid++;
    } else {
      console.log(`✅ Asset verified: ${assetPath} (${(stats.size / 1024).toFixed(1)} KB)`);
    }
  }
}

if (missingOrInvalid > 0) {
  console.error(`\nAsset verification failed: ${missingOrInvalid} asset(s) missing or invalid.`);
  process.exit(1);
} else {
  console.log('\nAll enterprise photographic assets verified successfully!');
  process.exit(0);
}
