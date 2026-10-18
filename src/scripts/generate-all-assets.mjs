import fs from "fs";
import path from "path";

const dirs = [
  "public/images/hero",
  "public/images/solutions",
  "public/images/simulator",
  "public/images/technology",
  "public/images/exchange",
  "public/images/factory",
  "public/images/installations",
  "public/images/badges",
];

for (const dir of dirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// -------------------------------------------------------------
// 1. HERO SLIDES (1920x800)
// -------------------------------------------------------------
const heroSolarRooftop = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 800" width="100%" height="100%">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a192f"/>
      <stop offset="40%" stop-color="#112240"/>
      <stop offset="80%" stop-color="#1d3557"/>
      <stop offset="100%" stop-color="#001845"/>
    </linearGradient>
    <radialGradient id="sunGlow" cx="80%" cy="25%" r="40%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.8"/>
      <stop offset="30%" stop-color="#f59e0b" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="panelGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1e3a8a"/>
      <stop offset="50%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#172554"/>
    </linearGradient>
    <linearGradient id="roofGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#7f1d1d"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </linearGradient>
    <linearGradient id="villaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1f2937"/>
      <stop offset="100%" stop-color="#111827"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="800" fill="url(#skyGrad)"/>
  <rect width="1920" height="800" fill="url(#sunGlow)"/>
  <circle cx="1550" cy="180" r="60" fill="#fef08a" opacity="0.9"/>
  <line x1="1550" y1="180" x2="600" y2="800" stroke="#f59e0b" stroke-width="2" opacity="0.25"/>
  <line x1="1550" y1="180" x2="1100" y2="800" stroke="#f59e0b" stroke-width="3" opacity="0.2"/>
  <polygon points="1050,420 1850,340 1850,750 1050,780" fill="url(#villaGrad)"/>
  <polygon points="1000,430 1880,330 1800,240 920,330" fill="url(#roofGrad)"/>
  <g fill="url(#panelGrad)" stroke="#38bdf8" stroke-width="1.5" opacity="0.95">
    <polygon points="960,325 1120,305 1100,265 940,285"/>
    <polygon points="1135,303 1295,283 1275,245 1115,263"/>
    <polygon points="1310,281 1470,261 1450,225 1290,243"/>
    <polygon points="1485,259 1645,239 1625,205 1465,223"/>
    <polygon points="985,365 1150,345 1130,310 965,330"/>
    <polygon points="1165,343 1330,323 1310,288 1145,308"/>
    <polygon points="1345,321 1510,301 1490,268 1325,286"/>
    <polygon points="1525,299 1690,279 1670,248 1505,266"/>
    <polygon points="1010,410 1180,390 1160,350 990,370"/>
    <polygon points="1195,388 1365,368 1345,328 1175,348"/>
    <polygon points="1380,366 1550,346 1530,308 1360,326"/>
    <polygon points="1565,344 1735,324 1715,288 1545,306"/>
  </g>
  <rect x="1100" y="470" width="180" height="140" fill="#fef08a" opacity="0.85" rx="8"/>
  <rect x="1330" y="450" width="220" height="150" fill="#fde047" opacity="0.75" rx="8"/>
  <rect x="1600" y="430" width="180" height="130" fill="#fef08a" opacity="0.8" rx="8"/>
</svg>`;

const heroHomeBackup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 800" width="100%" height="100%">
  <defs>
    <linearGradient id="roomGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e1e24"/>
      <stop offset="100%" stop-color="#121820"/>
    </linearGradient>
    <radialGradient id="lampGlow" cx="70%" cy="30%" r="50%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.45"/>
      <stop offset="50%" stop-color="#d97706" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1920" height="800" fill="url(#roomGrad)"/>
  <rect width="1920" height="800" fill="url(#lampGlow)"/>
  <rect x="1050" y="100" width="450" height="380" rx="16" fill="#030712" stroke="#334155" stroke-width="6"/>
  <polygon points="1080,480 1080,320 1140,320 1140,480" fill="#0f172a"/>
  <polygon points="1160,480 1160,260 1230,260 1230,480" fill="#090d16"/>
  <polygon points="1250,480 1250,350 1320,350 1320,480" fill="#0f172a"/>
  <rect x="1550" y="150" width="320" height="200" rx="12" fill="#0284c7" stroke="#38bdf8" stroke-width="4"/>
  <text x="1710" y="255" font-family="system-ui" font-weight="900" font-size="22" fill="#ffffff" text-anchor="middle">HELTRON LIVE</text>
  <g transform="translate(900, 480)">
    <rect width="200" height="250" rx="12" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <rect x="20" y="20" width="160" height="70" rx="8" fill="#09090b" stroke="#71717a" stroke-width="1.5"/>
    <rect x="15" y="105" width="170" height="130" rx="8" fill="#09090b" stroke="#df041a" stroke-width="2"/>
    <rect x="15" y="105" width="170" height="28" fill="#df041a" rx="4"/>
    <text x="100" y="155" font-family="system-ui" font-weight="900" font-size="15" fill="#ffffff" text-anchor="middle">HELTRON</text>
    <text x="100" y="180" font-family="system-ui" font-weight="800" font-size="12" fill="#ef4444" text-anchor="middle">150Ah TALL TUBULAR</text>
  </g>
</svg>`;

const heroSuryaGhar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 800" width="100%" height="100%">
  <defs>
    <linearGradient id="droneSky" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#042f2e"/>
      <stop offset="50%" stop-color="#064e3b"/>
      <stop offset="100%" stop-color="#022c22"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="800" fill="url(#droneSky)"/>
  <g transform="translate(1000, 100)">
    <rect width="780" height="520" rx="16" fill="#1e293b" stroke="#475569" stroke-width="4"/>
    <g fill="#0284c7" stroke="#e0f2fe" stroke-width="1.5">
      <g transform="translate(60, 50)">
        <rect x="0" y="0" width="100" height="85" rx="4"/>
        <rect x="110" y="0" width="100" height="85" rx="4"/>
        <rect x="220" y="0" width="100" height="85" rx="4"/>
        <rect x="330" y="0" width="100" height="85" rx="4"/>
        <rect x="440" y="0" width="100" height="85" rx="4"/>
        <rect x="550" y="0" width="100" height="85" rx="4"/>
        <rect x="0" y="95" width="100" height="85" rx="4"/>
        <rect x="110" y="95" width="100" height="85" rx="4"/>
        <rect x="220" y="95" width="100" height="85" rx="4"/>
        <rect x="330" y="95" width="100" height="85" rx="4"/>
        <rect x="440" y="95" width="100" height="85" rx="4"/>
        <rect x="550" y="95" width="100" height="85" rx="4"/>
      </g>
    </g>
  </g>
</svg>`;

const heroNelamangalaPlant = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 800" width="100%" height="100%">
  <defs>
    <linearGradient id="plantAtmosphere" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16"/>
      <stop offset="40%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e1b4b"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="800" fill="url(#plantAtmosphere)"/>
  <g transform="translate(1050, 220)">
    <rect width="360" height="380" rx="16" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
    <rect x="40" y="40" width="280" height="180" rx="8" fill="#0f172a" stroke="#df041a" stroke-width="2"/>
    <text x="180" y="80" font-family="system-ui" font-weight="900" font-size="14" fill="#ffffff" text-anchor="middle">HADI 100-BAR DIE CASTING</text>
  </g>
</svg>`;

fs.writeFileSync("public/images/hero/hero-solar-rooftop.svg", heroSolarRooftop);
fs.writeFileSync("public/images/hero/hero-home-backup.svg", heroHomeBackup);
fs.writeFileSync("public/images/hero/hero-surya-ghar.svg", heroSuryaGhar);
fs.writeFileSync("public/images/hero/hero-nelamangala-plant.svg", heroNelamangalaPlant);

// -------------------------------------------------------------
// 2. SOLUTIONS CARDS (800x600)
// -------------------------------------------------------------
const solutionsSolarCard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="solGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0c4a6e"/>
      <stop offset="60%" stop-color="#0369a1"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <radialGradient id="sunSpot" cx="20%" cy="20%" r="50%">
      <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0284c7" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="600" fill="url(#solGrad)"/>
  <rect width="800" height="600" fill="url(#sunSpot)"/>
  <polygon points="100,550 700,320 700,600 100,600" fill="#0f172a" opacity="0.8"/>
  <!-- Solar Panels -->
  <g fill="#0284c7" stroke="#bae6fd" stroke-width="2">
    <polygon points="150,480 320,400 300,340 130,410"/>
    <polygon points="340,390 510,310 490,250 320,320"/>
    <polygon points="530,300 700,220 680,160 510,230"/>
    <polygon points="180,550 350,470 330,410 160,480"/>
    <polygon points="370,460 540,380 520,320 350,390"/>
    <polygon points="560,370 730,290 710,230 540,300"/>
  </g>
  <circle cx="160" cy="140" r="45" fill="#fef08a"/>
</svg>`;

const solutionsEnergyCard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <defs>
    <linearGradient id="engGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#18181b"/>
      <stop offset="50%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#27272a"/>
    </linearGradient>
    <radialGradient id="redGlow" cx="70%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#df041a" stop-opacity="0.4"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="600" fill="url(#engGrad)"/>
  <rect width="800" height="600" fill="url(#redGlow)"/>
  <!-- Heavy Duty Tubular Battery Centerpiece -->
  <g transform="translate(250, 150)">
    <rect width="320" height="340" rx="20" fill="#09090b" stroke="#df041a" stroke-width="4"/>
    <rect width="320" height="70" rx="16" fill="#df041a"/>
    <!-- Float indicators -->
    <rect x="40" y="-15" width="10" height="30" fill="#22c55e" rx="3"/>
    <rect x="90" y="-15" width="10" height="30" fill="#22c55e" rx="3"/>
    <rect x="140" y="-15" width="10" height="30" fill="#22c55e" rx="3"/>
    <rect x="190" y="-15" width="10" height="30" fill="#22c55e" rx="3"/>
    <rect x="240" y="-15" width="10" height="30" fill="#22c55e" rx="3"/>
    <!-- Text -->
    <text x="160" y="45" font-family="system-ui" font-weight="900" font-size="24" fill="#ffffff" text-anchor="middle">HELTRON</text>
    <text x="160" y="160" font-family="system-ui" font-weight="900" font-size="36" fill="#ffffff" text-anchor="middle">150 Ah</text>
    <text x="160" y="210" font-family="system-ui" font-weight="800" font-size="16" fill="#ef4444" text-anchor="middle">TALL TUBULAR POWER</text>
    <text x="160" y="260" font-family="system-ui" font-weight="700" font-size="14" fill="#22c55e" text-anchor="middle">5-HOUR CONTINUOUS BACKUP</text>
  </g>
</svg>`;

const b2bSolarCard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
  <rect width="600" height="400" fill="#0f172a"/>
  <!-- Factory Shed Outline -->
  <polygon points="50,350 300,200 550,350" fill="#1e293b" stroke="#475569" stroke-width="3"/>
  <!-- Panels on Factory Shed -->
  <g fill="#0284c7" stroke="#e0f2fe" stroke-width="1.5">
    <polygon points="120,320 280,220 270,180 110,270"/>
    <polygon points="330,220 490,320 480,270 320,180"/>
  </g>
  <rect x="220" y="320" width="160" height="30" rx="4" fill="#f59e0b"/>
  <text x="300" y="340" font-family="system-ui" font-weight="900" font-size="12" fill="#000000" text-anchor="middle">100kW INDUSTRIAL EPC</text>
</svg>`;

const b2bEnergyCard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
  <rect width="600" height="400" fill="#0b1329"/>
  <!-- Server Rack / Industrial Cabinet -->
  <rect x="180" y="50" width="240" height="300" rx="12" fill="#090d16" stroke="#0052cc" stroke-width="3"/>
  <rect x="200" y="70" width="200" height="40" rx="4" fill="#1e293b"/>
  <rect x="200" y="120" width="200" height="40" rx="4" fill="#1e293b"/>
  <rect x="200" y="170" width="200" height="40" rx="4" fill="#1e293b"/>
  <rect x="200" y="220" width="200" height="40" rx="4" fill="#1e293b"/>
  <circle cx="220" cy="90" r="4" fill="#22c55e"/>
  <circle cx="220" cy="140" r="4" fill="#22c55e"/>
  <circle cx="220" cy="190" r="4" fill="#22c55e"/>
  <circle cx="220" cy="240" r="4" fill="#22c55e"/>
  <text x="300" y="310" font-family="system-ui" font-weight="900" font-size="12" fill="#ffffff" text-anchor="middle">3.5kVA - 10kVA ONLINE UPS</text>
</svg>`;

fs.writeFileSync("public/images/solutions/solutions-solar.svg", solutionsSolarCard);
fs.writeFileSync("public/images/solutions/solutions-energy.svg", solutionsEnergyCard);
fs.writeFileSync("public/images/solutions/b2b-solar.svg", b2bSolarCard);
fs.writeFileSync("public/images/solutions/b2b-energy.svg", b2bEnergyCard);

// -------------------------------------------------------------
// 3. SIMULATOR NODES (400x300)
// -------------------------------------------------------------
const flowSolar = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#091b35" rx="16"/>
  <circle cx="320" cy="60" r="35" fill="#f59e0b" opacity="0.9"/>
  <!-- Angled Solar Panels -->
  <polygon points="60,240 340,240 310,130 90,130" fill="#0284c7" stroke="#38bdf8" stroke-width="3"/>
  <line x1="60" y1="185" x2="340" y2="185" stroke="#bae6fd" stroke-width="2"/>
  <line x1="145" y1="130" x2="130" y2="240" stroke="#bae6fd" stroke-width="2"/>
  <line x1="200" y1="130" x2="200" y2="240" stroke="#bae6fd" stroke-width="2"/>
  <line x1="255" y1="130" x2="270" y2="240" stroke="#bae6fd" stroke-width="2"/>
  <text x="200" y="275" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">550W BIFACIAL ARRAY</text>
</svg>`;

const flowInverter = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#091b35" rx="16"/>
  <!-- Inverter Cabinet -->
  <rect x="70" y="50" width="260" height="190" rx="16" fill="#1e293b" stroke="#0052cc" stroke-width="3"/>
  <rect x="100" y="80" width="120" height="60" rx="8" fill="#0284c7"/>
  <text x="160" y="115" font-family="monospace" font-weight="900" font-size="16" fill="#ffffff" text-anchor="middle">230V~50Hz</text>
  <circle cx="260" cy="110" r="12" fill="#22c55e"/>
  <text x="200" y="200" font-family="system-ui" font-weight="900" font-size="16" fill="#ffffff" text-anchor="middle">HELTRON PURE SINE WAVE</text>
  <text x="200" y="275" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">SMART HYBRID INVERTER</text>
</svg>`;

const flowBattery = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#091b35" rx="16"/>
  <!-- Battery Case -->
  <rect x="100" y="60" width="200" height="180" rx="14" fill="#09090b" stroke="#df041a" stroke-width="3"/>
  <rect x="100" y="60" width="200" height="40" rx="12" fill="#df041a"/>
  <!-- Floats -->
  <rect x="130" y="45" width="8" height="20" fill="#22c55e"/>
  <rect x="170" y="45" width="8" height="20" fill="#22c55e"/>
  <rect x="220" y="45" width="8" height="20" fill="#22c55e"/>
  <rect x="260" y="45" width="8" height="20" fill="#22c55e"/>
  <text x="200" y="140" font-family="system-ui" font-weight="900" font-size="18" fill="#ffffff" text-anchor="middle">HELTRON</text>
  <text x="200" y="170" font-family="system-ui" font-weight="800" font-size="15" fill="#ef4444" text-anchor="middle">150Ah TUBULAR</text>
  <text x="200" y="275" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">DEEP CYCLE STORAGE</text>
</svg>`;

const flowHome = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#091b35" rx="16"/>
  <!-- House Outline -->
  <polygon points="200,40 330,130 70,130" fill="#334155"/>
  <rect x="90" y="130" width="220" height="110" fill="#1e293b"/>
  <rect x="120" y="150" width="50" height="50" rx="6" fill="#fef08a"/>
  <rect x="230" y="150" width="50" height="50" rx="6" fill="#fef08a"/>
  <text x="200" y="275" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">HOME APPLIANCES ACTIVE</text>
</svg>`;

const flowGrid = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
  <rect width="400" height="300" fill="#091b35" rx="16"/>
  <!-- Utility Grid Tower -->
  <line x1="200" y1="40" x2="140" y2="230" stroke="#94a3b8" stroke-width="4"/>
  <line x1="200" y1="40" x2="260" y2="230" stroke="#94a3b8" stroke-width="4"/>
  <line x1="120" y1="100" x2="280" y2="100" stroke="#94a3b8" stroke-width="4"/>
  <line x1="100" y1="160" x2="300" y2="160" stroke="#94a3b8" stroke-width="4"/>
  <text x="200" y="275" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">DISCOM NET-METER</text>
</svg>`;

fs.writeFileSync("public/images/simulator/flow-solar.svg", flowSolar);
fs.writeFileSync("public/images/simulator/flow-inverter.svg", flowInverter);
fs.writeFileSync("public/images/simulator/flow-battery.svg", flowBattery);
fs.writeFileSync("public/images/simulator/flow-home.svg", flowHome);
fs.writeFileSync("public/images/simulator/flow-grid.svg", flowGrid);

// -------------------------------------------------------------
// 4. TECHNOLOGY CUTAWAY DIAGRAM (800x600)
// -------------------------------------------------------------
const spineCutaway = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%">
  <rect width="800" height="600" fill="#0f172a" rx="20"/>
  <!-- Battery Outer Transparent Container -->
  <rect x="220" y="80" width="360" height="460" rx="16" fill="#1e293b" stroke="#38bdf8" stroke-width="3" opacity="0.95"/>
  <rect x="200" y="60" width="400" height="50" rx="8" fill="#df041a"/>

  <!-- Float Vent Plugs -->
  <rect x="260" y="30" width="20" height="35" rx="4" fill="#f59e0b"/>
  <rect x="350" y="30" width="20" height="35" rx="4" fill="#f59e0b"/>
  <rect x="440" y="30" width="20" height="35" rx="4" fill="#f59e0b"/>
  <rect x="530" y="30" width="20" height="35" rx="4" fill="#f59e0b"/>

  <!-- High-Pressure Spines Inside (Metallic Silver Tubes) -->
  <g stroke="#94a3b8" stroke-width="8" stroke-linecap="round">
    <line x1="280" y1="150" x2="280" y2="480"/>
    <line x1="330" y1="150" x2="330" y2="480"/>
    <line x1="380" y1="150" x2="380" y2="480"/>
    <line x1="430" y1="150" x2="430" y2="480"/>
    <line x1="480" y1="150" x2="480" y2="480"/>
    <line x1="530" y1="150" x2="530" y2="480"/>
  </g>

  <!-- Gauntlet Polyester Sleeves Enclosing the Spines (Woven Texture) -->
  <g fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 2">
    <rect x="270" y="150" width="20" height="330" rx="6"/>
    <rect x="320" y="150" width="20" height="330" rx="6"/>
    <rect x="370" y="150" width="20" height="330" rx="6"/>
    <rect x="420" y="150" width="20" height="330" rx="6"/>
    <rect x="470" y="150" width="20" height="330" rx="6"/>
    <rect x="520" y="150" width="20" height="330" rx="6"/>
  </g>

  <!-- Callout Annotations -->
  <line x1="120" y1="160" x2="270" y2="160" stroke="#df041a" stroke-width="2"/>
  <circle cx="270" cy="160" r="4" fill="#df041a"/>
  <text x="110" y="155" font-family="system-ui" font-weight="900" font-size="12" fill="#ffffff" text-anchor="end">100-BAR HADI SPINES</text>
  <text x="110" y="172" font-family="system-ui" font-weight="500" font-size="10" fill="#94a3b8" text-anchor="end">Void-Free Lead-Antimony</text>

  <line x1="680" y1="260" x2="530" y2="260" stroke="#f59e0b" stroke-width="2"/>
  <circle cx="530" cy="260" r="4" fill="#f59e0b"/>
  <text x="690" y="255" font-family="system-ui" font-weight="900" font-size="12" fill="#ffffff">POLYESTER GAUNTLETS</text>
  <text x="690" y="272" font-family="system-ui" font-weight="500" font-size="10" fill="#94a3b8">Prevents Active Material Shedding</text>

  <line x1="120" y1="360" x2="370" y2="360" stroke="#38bdf8" stroke-width="2"/>
  <circle cx="370" cy="360" r="4" fill="#38bdf8"/>
  <text x="110" y="355" font-family="system-ui" font-weight="900" font-size="12" fill="#ffffff" text-anchor="end">MICROPOROUS PE SEPARATOR</text>
  <text x="110" y="372" font-family="system-ui" font-weight="500" font-size="10" fill="#94a3b8" text-anchor="end">Low Electrical Resistance Envelope</text>

  <text x="400" y="570" font-family="system-ui" font-weight="900" font-size="14" fill="#38bdf8" text-anchor="middle">3D CAD INTERNAL ARCHITECTURE • NELAMANGALA R&amp;D</text>
</svg>`;

fs.writeFileSync("public/images/technology/spine-cutaway-diagram.svg", spineCutaway);

// -------------------------------------------------------------
// 5. SCRAP EXCHANGE BATTERIES (400x300)
// -------------------------------------------------------------
function makeScrapBatterySvg(label, scrapValue, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="100%" height="100%">
    <rect width="400" height="300" fill="#f8fafc" rx="16" stroke="#e2e8f0" stroke-width="2"/>
    <g transform="translate(100, 60)">
      <rect width="200" height="150" rx="12" fill="${color}" stroke="#334155" stroke-width="3"/>
      <rect width="200" height="30" rx="8" fill="#1e293b"/>
      <circle cx="30" cy="15" r="8" fill="#ef4444"/>
      <circle cx="170" cy="15" r="8" fill="#0284c7"/>
      <text x="100" y="90" font-family="system-ui" font-weight="900" font-size="15" fill="#ffffff" text-anchor="middle">${label}</text>
      <text x="100" y="115" font-family="system-ui" font-weight="700" font-size="11" fill="#94a3b8" text-anchor="middle">ANY BRAND ACCEPTED</text>
    </g>
    <rect x="110" y="225" width="180" height="40" rx="8" fill="#15803d"/>
    <text x="200" y="250" font-family="system-ui" font-weight="900" font-size="14" fill="#ffffff" text-anchor="middle">SCRAP VALUE: ₹${scrapValue}</text>
  </svg>`;
}

fs.writeFileSync("public/images/exchange/scrap-150.svg", makeScrapBatterySvg("150Ah TALL TUBULAR", "2,500", "#334155"));
fs.writeFileSync("public/images/exchange/scrap-200.svg", makeScrapBatterySvg("200Ah JUMBO TUBULAR", "3,200", "#1e293b"));
fs.writeFileSync("public/images/exchange/scrap-100.svg", makeScrapBatterySvg("100Ah FLAT PLATE", "1,800", "#475569"));
fs.writeFileSync("public/images/exchange/scrap-car.svg", makeScrapBatterySvg("CAR / AUTOMOTIVE", "800", "#64748b"));
fs.writeFileSync("public/images/exchange/scrap-ups.svg", makeScrapBatterySvg("OLD UPS / INVERTER", "600", "#0f172a"));

// -------------------------------------------------------------
// 6. INSTALLATION SHOWCASE GALLERY (600x400)
// -------------------------------------------------------------
function makeInstallationSvg(location, systemSize, spec, color1, color2) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
    <defs>
      <linearGradient id="bg_${location.replace(/\\s/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#bg_${location.replace(/\\s/g, '')})" rx="16"/>
    <!-- Grid & Rooftop Architectural Outline -->
    <polygon points="50,300 300,160 550,300" fill="#1e293b" opacity="0.8"/>
    <g fill="#0284c7" stroke="#e0f2fe" stroke-width="1.5">
      <polygon points="120,280 280,180 270,140 110,240"/>
      <polygon points="330,180 490,280 480,240 320,140"/>
    </g>
    <!-- Badge Container -->
    <rect x="30" y="30" width="540" height="60" rx="10" fill="#090d16" fill-opacity="0.85" stroke="#38bdf8" stroke-width="1.5"/>
    <text x="50" y="55" font-family="system-ui" font-weight="900" font-size="14" fill="#ffffff">${location.toUpperCase()}</text>
    <text x="50" y="75" font-family="system-ui" font-weight="600" font-size="11" fill="#38bdf8">${systemSize} • ${spec}</text>
    <rect x="420" y="42" width="130" height="35" rx="6" fill="#15803d"/>
    <text x="485" y="64" font-family="system-ui" font-weight="900" font-size="11" fill="#ffffff" text-anchor="middle">100% OPERATIONAL</text>
  </svg>`;
}

fs.writeFileSync("public/images/installations/install-indiranagar.svg", makeInstallationSvg("Indiranagar, Bengaluru", "5kW Hybrid Rooftop Solar", "Heltron Bifacial + 48V C10 Bank", "#0a192f", "#1e3a8a"));
fs.writeFileSync("public/images/installations/install-whitefield.svg", makeInstallationSvg("Whitefield, Bengaluru", "150Ah Tall Tubular + 1100VA UPS", "Apartment Power Backup", "#1e1e24", "#3f3f46"));
fs.writeFileSync("public/images/installations/install-jayanagar.svg", makeInstallationSvg("Jayanagar Clinic, Bengaluru", "3.5kVA Heavy Commercial UPS", "Medical Equipment Zero Downtime", "#042f2e", "#0f766e"));
fs.writeFileSync("public/images/installations/install-nelamangala.svg", makeInstallationSvg("Nelamangala Warehouse", "25kW Turnkey Industrial Solar", "Turnkey Net-Metered Setup", "#311042", "#581c87"));
fs.writeFileSync("public/images/installations/install-mysuru.svg", makeInstallationSvg("Gokulam, Mysuru", "3kW PM Surya Ghar Package", "Zero Electricity Bill Achieved", "#0f172a", "#334155"));
fs.writeFileSync("public/images/installations/install-hassan.svg", makeInstallationSvg("Agricultural Estate, Hassan", "200Ah Inverter Backup System", "Coffee Processing Power", "#14532d", "#166534"));

// -------------------------------------------------------------
// 7. FACTORY TOUR (600x400)
// -------------------------------------------------------------
function makeFactorySvg(title, stepNum, subtitle, color) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="100%" height="100%">
    <rect width="600" height="400" fill="#090d16" rx="16"/>
    <!-- Machine Graphic -->
    <rect x="80" y="80" width="440" height="220" rx="12" fill="${color}" stroke="#475569" stroke-width="3"/>
    <rect x="120" y="120" width="180" height="120" rx="6" fill="#020617"/>
    <circle cx="210" cy="180" r="30" fill="#f59e0b" opacity="0.8"/>
    <!-- Badge -->
    <rect x="30" y="25" width="120" height="30" rx="6" fill="#df041a"/>
    <text x="90" y="45" font-family="system-ui" font-weight="900" font-size="11" fill="#ffffff" text-anchor="middle">STEP 0${stepNum}</text>
    <text x="300" y="340" font-family="system-ui" font-weight="900" font-size="16" fill="#ffffff" text-anchor="middle">${title}</text>
    <text x="300" y="365" font-family="system-ui" font-weight="500" font-size="12" fill="#94a3b8" text-anchor="middle">${subtitle}</text>
  </svg>`;
}

fs.writeFileSync("public/images/factory/factory-hadi.svg", makeFactorySvg("HADI 100-BAR PRESSURE CASTING", 1, "Robotic high-pressure lead-antimony spine molding", "#1e293b"));
fs.writeFileSync("public/images/factory/factory-gauntlet.svg", makeFactorySvg("AUTOMATED GAUNTLET TUBE FILLING", 2, "High-density active material dry packing", "#0f172a"));
fs.writeFileSync("public/images/factory/factory-acid.svg", makeFactorySvg("COMPUTERIZED ACID FORMATION BATHS", 3, "Precision temperature-controlled electrochemical aging", "#1e1b4b"));
fs.writeFileSync("public/images/factory/factory-testing.svg", makeFactorySvg("HIGH-RATE DISCHARGE QUALITY LAB", 4, "Automated vibration and cycle endurance testing", "#064e3b"));

// -------------------------------------------------------------
// 8. QUALITY CERTIFICATION BADGES (300x300)
// -------------------------------------------------------------
function makeBadgeSvg(title, subtitle, iconText, borderColor) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="100%" height="100%">
    <rect width="300" height="300" fill="#ffffff" rx="24" stroke="${borderColor}" stroke-width="3"/>
    <circle cx="150" cy="110" r="55" fill="${borderColor}" fill-opacity="0.1" stroke="${borderColor}" stroke-width="2"/>
    <text x="150" y="125" font-family="system-ui" font-weight="900" font-size="32" fill="${borderColor}" text-anchor="middle">${iconText}</text>
    <text x="150" y="210" font-family="system-ui" font-weight="900" font-size="15" fill="#111827" text-anchor="middle">${title}</text>
    <text x="150" y="235" font-family="system-ui" font-weight="600" font-size="11" fill="#6b7280" text-anchor="middle">${subtitle}</text>
  </svg>`;
}

fs.writeFileSync("public/images/badges/badge-iso.svg", makeBadgeSvg("ISO 9001:2015", "Certified Manufacturing", "ISO", "#0052cc"));
fs.writeFileSync("public/images/badges/badge-bis.svg", makeBadgeSvg("BIS IS 13369", "Bureau of Indian Standards", "BIS", "#df041a"));
fs.writeFileSync("public/images/badges/badge-mnre.svg", makeBadgeSvg("MNRE APPROVED", "Ministry of Renewable Energy", "☀️", "#f59e0b"));
fs.writeFileSync("public/images/badges/badge-makeinindia.svg", makeBadgeSvg("MAKE IN INDIA", "Nelamangala Factory HQ", "🇮🇳", "#15803d"));
fs.writeFileSync("public/images/badges/badge-c10.svg", makeBadgeSvg("C10 RATED", "Deep Cyclic Solar Duty", "C10", "#7c3aed"));
fs.writeFileSync("public/images/badges/badge-epr.svg", makeBadgeSvg("CPCB EPR COMPLIANT", "100% Eco-Safe Lead Smelting", "♻️", "#059669"));

console.log("All 30+ visual image assets generated successfully!");
