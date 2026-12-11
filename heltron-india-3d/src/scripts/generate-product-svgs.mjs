import fs from "fs";
import path from "path";

const dir = path.resolve("public", "images", "products");
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

function makeBatterySvg(title, capacity, color = "#DF041A", warranty = "48M") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="100%" height="100%">
  <defs>
    <linearGradient id="casingGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2D3748" />
      <stop offset="10%" stop-color="#1A202C" />
      <stop offset="90%" stop-color="#111827" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
    <linearGradient id="lidGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" />
      <stop offset="100%" stop-color="#991B1B" />
    </linearGradient>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-opacity="0.25"/>
    </filter>
  </defs>

  <!-- Background Canvas -->
  <rect width="400" height="320" fill="#F8FAFC" rx="16"/>

  <g filter="url(#shadow)">
    <!-- Main Battery Body -->
    <rect x="65" y="75" width="270" height="205" rx="10" fill="url(#casingGrad)" stroke="#4A5568" stroke-width="2"/>

    <!-- Ribs / Vertical Grooves -->
    <line x1="110" y1="85" x2="110" y2="270" stroke="#374151" stroke-width="3"/>
    <line x1="155" y1="85" x2="155" y2="270" stroke="#374151" stroke-width="3"/>
    <line x1="200" y1="85" x2="200" y2="270" stroke="#374151" stroke-width="3"/>
    <line x1="245" y1="85" x2="245" y2="270" stroke="#374151" stroke-width="3"/>
    <line x1="290" y1="85" x2="290" y2="270" stroke="#374151" stroke-width="3"/>

    <!-- Red Top Lid -->
    <rect x="55" y="55" width="290" height="30" rx="6" fill="url(#lidGrad)"/>
    
    <!-- 6 Electrolyte Float Indicators -->
    <circle cx="85" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>
    <circle cx="130" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>
    <circle cx="175" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>
    <circle cx="225" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>
    <circle cx="270" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>
    <circle cx="315" cy="50" r="6" fill="#E2E8F0" stroke="#718096" stroke-width="1.5"/>

    <rect x="83" y="38" width="4" height="12" fill="#E53E3E" rx="2"/>
    <rect x="128" y="38" width="4" height="12" fill="#38A169" rx="2"/>
    <rect x="173" y="38" width="4" height="12" fill="#38A169" rx="2"/>
    <rect x="223" y="38" width="4" height="12" fill="#38A169" rx="2"/>
    <rect x="268" y="38" width="4" height="12" fill="#38A169" rx="2"/>
    <rect x="313" y="38" width="4" height="12" fill="#E53E3E" rx="2"/>

    <!-- Battery Terminals -->
    <rect x="68" y="42" width="12" height="13" fill="#A0AEC0" rx="2"/>
    <rect x="320" y="42" width="12" height="13" fill="#A0AEC0" rx="2"/>
    <text x="74" y="36" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#DF041A" text-anchor="middle">+</text>
    <text x="326" y="36" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#0052CC" text-anchor="middle">-</text>

    <!-- Front High-Contrast Decal Badge -->
    <rect x="90" y="115" width="220" height="125" rx="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
    
    <!-- Red Top Brand Accent Strip -->
    <rect x="90" y="115" width="220" height="6" fill="${color}" rx="2"/>

    <!-- Brand Name -->
    <text x="105" y="145" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#0B1B3D" letter-spacing="1">HELTRON<tspan fill="#DF041A">.</tspan></text>
    <text x="105" y="160" font-family="Arial, sans-serif" font-weight="700" font-size="9" fill="#718096" letter-spacing="0.5">HEAVY-DUTY TUBULAR TECHNOLOGY</text>

    <!-- Capacity Hero Block -->
    <rect x="105" y="172" width="85" height="42" rx="4" fill="#0F172A"/>
    <text x="147" y="196" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#F8FAFC" text-anchor="middle">${capacity}</text>
    <text x="147" y="208" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="#94A3B8" text-anchor="middle">12V C20 RATING</text>

    <!-- Right Feature Badges -->
    <rect x="200" y="172" width="95" height="20" rx="3" fill="#FEF2F2" stroke="#FCA5A5" stroke-width="1"/>
    <text x="247" y="185" font-family="Arial, sans-serif" font-weight="800" font-size="8.5" fill="#B91C1C" text-anchor="middle">⚡ FAST CHARGING</text>

    <rect x="200" y="195" width="95" height="19" rx="3" fill="#F0FDF4" stroke="#86EFAC" stroke-width="1"/>
    <text x="247" y="208" font-family="Arial, sans-serif" font-weight="800" font-size="8.5" fill="#15803D" text-anchor="middle">🛡️ ${warranty} WARRANTY</text>

    <text x="200" y="230" font-family="Arial, sans-serif" font-weight="600" font-size="7.5" fill="#64748B" text-anchor="middle">Nelamangala Mega Plant • ISO 9001</text>
  </g>
</svg>`;
}

function makeSolarSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="100%" height="100%">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0284C7" />
      <stop offset="100%" stop-color="#0369A1" />
    </linearGradient>
    <linearGradient id="cellGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0C4A6E" />
      <stop offset="100%" stop-color="#075985" />
    </linearGradient>
  </defs>
  <rect width="400" height="320" fill="#F8FAFC" rx="16"/>
  
  <!-- Solar Panel Frame -->
  <g transform="translate(60, 45)">
    <rect x="0" y="0" width="280" height="200" rx="8" fill="#334155" stroke="#64748B" stroke-width="4"/>
    
    <!-- Cells Grid -->
    <g fill="url(#cellGrad)" stroke="#38BDF8" stroke-width="1">
      <rect x="10" y="10" width="80" height="55" rx="3"/>
      <rect x="100" y="10" width="80" height="55" rx="3"/>
      <rect x="190" y="10" width="80" height="55" rx="3"/>
      <rect x="10" y="72" width="80" height="55" rx="3"/>
      <rect x="100" y="72" width="80" height="55" rx="3"/>
      <rect x="190" y="72" width="80" height="55" rx="3"/>
      <rect x="10" y="134" width="80" height="55" rx="3"/>
      <rect x="100" y="134" width="80" height="55" rx="3"/>
      <rect x="190" y="134" width="80" height="55" rx="3"/>
    </g>

    <!-- Sun Badge -->
    <circle cx="260" cy="20" r="14" fill="#F59E0B"/>
  </g>

  <!-- Tag Bar -->
  <rect x="80" y="260" width="240" height="36" rx="6" fill="#0B1B3D"/>
  <text x="200" y="282" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#FFFFFF" text-anchor="middle">HELTRON SOLAR ROOFTOP 3kW</text>
  <text x="200" y="293" font-family="Arial, sans-serif" font-weight="700" font-size="8" fill="#F59E0B" text-anchor="middle">PM SURYA GHAR SUBSIDY COMPLIANT</text>
</svg>`;
}

function makeInverterSvg(name, va) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="100%" height="100%">
  <defs>
    <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E293B" />
      <stop offset="100%" stop-color="#0F172A" />
    </linearGradient>
  </defs>
  <rect width="400" height="320" fill="#F8FAFC" rx="16"/>
  
  <g transform="translate(60, 65)">
    <!-- Main Inverter Body -->
    <rect x="0" y="0" width="280" height="170" rx="10" fill="url(#invGrad)" stroke="#475569" stroke-width="2"/>
    
    <!-- Digital LCD Display -->
    <rect x="25" y="30" width="120" height="60" rx="6" fill="#0284C7" stroke="#38BDF8" stroke-width="1.5"/>
    <text x="85" y="55" font-family="Courier, monospace" font-weight="900" font-size="16" fill="#FFFFFF" text-anchor="middle">230V ~ 50Hz</text>
    <text x="85" y="75" font-family="Courier, monospace" font-weight="700" font-size="11" fill="#BAE6FD" text-anchor="middle">DSP SINE WAVE</text>

    <!-- Power Button & LEDs -->
    <circle cx="230" cy="50" r="16" fill="#DC2626" stroke="#EF4444" stroke-width="2"/>
    <text x="230" y="54" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#FFFFFF" text-anchor="middle">⏻</text>
    
    <circle cx="190" cy="40" r="4" fill="#22C55E"/>
    <circle cx="190" cy="55" r="4" fill="#EAB308"/>
    <circle cx="190" cy="70" r="4" fill="#3B82F6"/>

    <!-- Bottom Brand Bar -->
    <line x1="20" y1="115" x2="260" y2="115" stroke="#334155" stroke-width="2"/>
    <text x="25" y="140" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#FFFFFF">HELTRON<tspan fill="#DF041A">.</tspan></text>
    <text x="255" y="140" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#F59E0B" text-anchor="end">${va}</text>
  </g>
</svg>`;
}

fs.writeFileSync(path.join(dir, "heltron-tubular-150.svg"), makeBatterySvg("Heltron 150Ah", "150 Ah", "#DF041A", "48M"));
fs.writeFileSync(path.join(dir, "heltron-tubular-200.svg"), makeBatterySvg("Heltron 200Ah", "200 Ah", "#DF041A", "60M"));
fs.writeFileSync(path.join(dir, "heltron-tubular-100.svg"), makeBatterySvg("Heltron 100Ah", "100 Ah", "#3B82F6", "36M"));
fs.writeFileSync(path.join(dir, "heltron-solar-c10.svg"), makeBatterySvg("Heltron Solar C10", "150 Ah", "#F59E0B", "60M"));
fs.writeFileSync(path.join(dir, "heltron-solar-kit.svg"), makeSolarSvg());
fs.writeFileSync(path.join(dir, "heltron-inverter-1100.svg"), makeInverterSvg("Smart Pure Sine Wave", "1100 VA"));
fs.writeFileSync(path.join(dir, "heltron-ups-3500.svg"), makeInverterSvg("Commercial Heavy UPS", "3500 VA"));
fs.writeFileSync(path.join(dir, "heltron-eride-120.svg"), makeBatterySvg("Heltron E-Ride", "120 Ah", "#16A34A", "12M"));

console.log("All 8 high-resolution product SVGs generated in public/images/products!");
