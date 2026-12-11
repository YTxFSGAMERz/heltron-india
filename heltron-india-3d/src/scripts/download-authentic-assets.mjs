import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../');
const corporateDir = path.join(rootDir, 'public/images/corporate');

const ASSETS_CONFIG = [
  {
    filename: 'factory-automated-line.jpg',
    urls: [
      'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'factory-spine-casting.jpg',
    urls: [
      'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'factory-cleanroom.jpg',
    urls: [
      'https://images.unsplash.com/photo-1581092335397-9583eb92d232?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'solar-rooftop-commercial.jpg',
    urls: [
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'solar-rooftop-residential.jpg',
    urls: [
      'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&w=1600&q=85',
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'home-inverter-livingroom.jpg',
    urls: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'datacenter-ups-rack.jpg',
    urls: [
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'engineer-quality-testing.jpg',
    urls: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'nelamangala-plant-aerial.jpg',
    urls: [
      'https://images.unsplash.com/photo-1587293852726-70cdb56c2866?auto=format&fit=crop&w=1600&q=85',
    ],
  },
  {
    filename: 'recycling-lead-facility.jpg',
    urls: [
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1600&q=85',
    ],
  },
];

async function downloadSingleUrl(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
    redirect: 'follow',
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length < 1000) {
    throw new Error(`Downloaded buffer too small (${buffer.length} bytes)`);
  }

  return buffer;
}

async function downloadAssetWithFallbacks(item) {
  const filePath = path.join(corporateDir, item.filename);

  let lastError = null;
  for (const url of item.urls) {
    try {
      console.log(`Downloading ${item.filename} from ${url}...`);
      const buffer = await downloadSingleUrl(url);
      fs.writeFileSync(filePath, buffer);
      console.log(`✅ Saved ${item.filename} (${(buffer.length / 1024).toFixed(1)} KB)`);
      return;
    } catch (err) {
      console.warn(`  Failed ${url}: ${err.message}`);
      lastError = err;
    }
  }

  throw new Error(`Could not download ${item.filename}: ${lastError?.message}`);
}

async function main() {
  if (!fs.existsSync(corporateDir)) {
    fs.mkdirSync(corporateDir, { recursive: true });
  }

  console.log(`Starting authentic corporate asset pipeline for ${ASSETS_CONFIG.length} images...`);

  for (const item of ASSETS_CONFIG) {
    await downloadAssetWithFallbacks(item);
  }

  console.log('\nAll authentic corporate assets downloaded successfully!');
}

main().catch((err) => {
  console.error('Fatal error downloading assets:', err);
  process.exit(1);
});
