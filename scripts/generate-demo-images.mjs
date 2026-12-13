import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'public', 'demo-gifts');
fs.mkdirSync(outDir, { recursive: true });

const catalogSrc = fs.readFileSync(
  path.resolve(process.cwd(), 'src', 'lib', 'commerce', 'DemoCatalog.ts'),
  'utf8'
);

// Extract id, owner, title, priceInr from DemoCatalog.ts
const entries = [];
const blockRegex = /\{\s*id:\s*'([^']+)',\s*owner:\s*'([^']+)',\s*title:\s*'([^']+)',[\s\S]*?priceInr:\s*(\d+),/g;
let match;
while ((match = blockRegex.exec(catalogSrc)) !== null) {
  entries.push({
    id: match[1],
    owner: match[2],
    title: match[3],
    priceInr: Number(match[4]),
  });
}

const THEMES = {
  oliver: { bg1: '#1A4F3B', bg2: '#0D291F', accent: '#34D399', emoji: '🛠️', label: 'OLIVER PICK' },
  holly: { bg1: '#7C2328', bg2: '#3B0F13', accent: '#FDA4AF', emoji: '💝', label: 'HOLLY PICK' },
  jingles: { bg1: '#9A4D16', bg2: '#472107', accent: '#FBBF24', emoji: '🎉', label: 'JINGLES PICK' },
  santa: { bg1: '#8F2724', bg2: '#3D100E', accent: '#D8AC60', emoji: '🎅', label: 'SANTA PICK' },
};

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

for (const item of entries) {
  const t = THEMES[item.owner] ?? THEMES.santa;
  const words = item.title.split(' ');
  const line1 = escapeXml(words.slice(0, 3).join(' '));
  const line2 = escapeXml(words.slice(3, 6).join(' '));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="240" height="240" rx="24" fill="url(#g)"/>
  <rect x="10" y="10" width="220" height="220" rx="18" fill="none" stroke="#D8AC60" stroke-opacity="0.55" stroke-width="2"/>
  <circle cx="120" cy="86" r="44" fill="#FFF7E9" fill-opacity="0.12" stroke="${t.accent}" stroke-opacity="0.5" stroke-width="2"/>
  <text x="120" y="102" font-size="44" text-anchor="middle">${t.emoji}</text>
  <rect x="52" y="18" width="136" height="22" rx="11" fill="#0B201A" fill-opacity="0.85" stroke="#D8AC60" stroke-opacity="0.6"/>
  <text x="120" y="33" fill="#D8AC60" font-family="system-ui, sans-serif" font-size="10" font-weight="700" text-anchor="middle" letter-spacing="1.2">${t.label}</text>
  <text x="120" y="158" fill="#FFF7E9" font-family="Georgia, serif" font-size="14" font-weight="700" text-anchor="middle">${line1}</text>
  <text x="120" y="177" fill="#FFF7E9" font-family="Georgia, serif" font-size="13" font-weight="600" text-anchor="middle" opacity="0.92">${line2}</text>
  <rect x="68" y="192" width="104" height="26" rx="13" fill="#D8AC60"/>
  <text x="120" y="210" fill="#102D25" font-family="system-ui, sans-serif" font-size="13" font-weight="800" text-anchor="middle">₹${item.priceInr.toLocaleString('en-IN')}</text>
</svg>`;

  fs.writeFileSync(path.join(outDir, `${item.id}.svg`), svg, 'utf8');
}

console.log(`Generated ${entries.length} demo gift images in ${outDir}`);
