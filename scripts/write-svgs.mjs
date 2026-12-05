import { writeFileSync } from "fs";

function svg(body, title) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img">
  <title>${title}</title>
  ${body}
</svg>
`;
}

const files = {
  "maple-exterior.svg": svg(
    `<rect width="800" height="500" fill="#d7ebe4"/>
    <rect y="340" width="800" height="160" fill="#8fb56a"/>
    <polygon points="120,250 400,90 680,250" fill="#3d4f3a"/>
    <rect x="190" y="230" width="420" height="180" fill="#efe4d2"/>
    <rect x="250" y="270" width="90" height="70" fill="#cfe3ea"/>
    <rect x="460" y="270" width="90" height="70" fill="#cfe3ea"/>
    <rect x="370" y="300" width="60" height="110" fill="#6b3a2a"/>
    <rect x="150" y="300" width="28" height="110" fill="#2f6b45"/>
    <circle cx="164" cy="250" r="46" fill="#2f6b45"/>`,
    "Craftsman exterior on Maple Ridge",
  ),
  "maple-kitchen.svg": svg(
    `<rect width="800" height="500" fill="#f4efe6"/>
    <rect y="300" width="800" height="200" fill="#c9844a"/>
    <rect x="80" y="180" width="640" height="140" fill="#f7f3ea"/>
    <rect x="120" y="210" width="180" height="80" fill="#d7ebe8"/>
    <rect x="360" y="250" width="220" height="18" fill="#6b3a2a"/>
    <rect x="500" y="330" width="160" height="90" fill="#efe4d2"/>
    <circle cx="580" cy="300" r="18" fill="#e7b089"/>`,
    "Oak island kitchen",
  ),
  "maple-living.svg": svg(
    `<rect width="800" height="500" fill="#efe6d6"/>
    <rect x="280" y="80" width="240" height="280" fill="#6b3a2a"/>
    <rect x="320" y="140" width="160" height="140" fill="#2a211c"/>
    <rect y="360" width="800" height="140" fill="#c4a574"/>
    <rect x="70" y="220" width="140" height="140" fill="#1f4a3a"/>
    <rect x="590" y="220" width="140" height="140" fill="#1f4a3a"/>
    <rect x="90" y="240" width="100" height="12" fill="#efe4d2"/>
    <rect x="610" y="240" width="100" height="12" fill="#efe4d2"/>`,
    "Living room fireplace and bookcases",
  ),
  "harbor-living.svg": svg(
    `<rect width="800" height="500" fill="#d5e4f2"/>
    <rect x="60" y="40" width="300" height="320" fill="#8fb4d6"/>
    <rect x="440" y="40" width="300" height="320" fill="#6f97bf"/>
    <rect y="360" width="800" height="140" fill="#e7e1d6"/>
    <rect x="180" y="390" width="220" height="70" fill="#1f4a3a"/>
    <circle cx="700" cy="80" r="24" fill="#f4e2b0"/>`,
    "Corner living room toward the bay",
  ),
  "harbor-kitchen.svg": svg(
    `<rect width="800" height="500" fill="#eef3f6"/>
    <rect x="40" y="160" width="720" height="120" fill="#ffffff" stroke="#c5d0d8"/>
    <rect x="80" y="280" width="640" height="20" fill="#d9e2e8"/>
    <rect y="340" width="800" height="160" fill="#cfd8df"/>
    <rect x="120" y="200" width="70" height="50" fill="#b7d0e4"/>
    <rect x="220" y="200" width="70" height="50" fill="#b7d0e4"/>
    <rect x="520" y="190" width="120" height="70" fill="#9dcebb"/>`,
    "Galley kitchen with white cabinets",
  ),
  "cedar-yard.svg": svg(
    `<rect width="800" height="500" fill="#cfe6f5"/>
    <rect y="300" width="800" height="200" fill="#7da86a"/>
    <rect x="80" y="220" width="16" height="160" fill="#6b4a2a"/>
    <circle cx="88" cy="180" r="70" fill="#2f6b45"/>
    <rect x="500" y="200" width="220" height="140" fill="#efe4d2"/>
    <polygon points="480,200 610,110 740,200" fill="#8c4a1f"/>
    <rect x="200" y="250" width="180" height="90" fill="#d8c39a"/>`,
    "Fenced yard and live oak",
  ),
  "cedar-kitchen.svg": svg(
    `<rect width="800" height="500" fill="#f7f1e4"/>
    <rect x="60" y="150" width="500" height="160" fill="#fffdf8"/>
    <rect x="80" y="180" width="160" height="90" fill="#b7d7c8"/>
    <rect y="320" width="800" height="180" fill="#e0c48a"/>
    <rect x="560" y="240" width="160" height="180" fill="#6b8f71"/>
    <circle cx="640" cy="200" r="20" fill="#e7b089"/>`,
    "Kitchen toward the yard door",
  ),
  "oak-exterior.svg": svg(
    `<rect width="800" height="500" fill="#e7eef4"/>
    <rect y="360" width="800" height="140" fill="#b7c4a8"/>
    <rect x="180" y="120" width="200" height="260" fill="#d9c7a6"/>
    <rect x="380" y="120" width="220" height="260" fill="#efe4d2"/>
    <polygon points="160,140 290,60 420,140" fill="#5c4636"/>
    <polygon points="360,140 500,50 620,140" fill="#3d4f3a"/>
    <rect x="250" y="200" width="60" height="50" fill="#cfe3ea"/>
    <rect x="450" y="200" width="70" height="50" fill="#cfe3ea"/>
    <rect x="470" y="280" width="48" height="100" fill="#6b3a2a"/>`,
    "End-unit townhouse on Oak Street",
  ),
  "willow-living.svg": svg(
    `<rect width="800" height="500" fill="#f3efe6"/>
    <rect x="300" y="70" width="200" height="300" fill="#4a3428"/>
    <rect x="340" y="120" width="120" height="150" fill="#1c1915"/>
    <rect y="370" width="800" height="130" fill="#8d5a3c"/>
    <rect x="80" y="180" width="160" height="190" fill="#1e4f86"/>
    <rect x="100" y="200" width="120" height="80" fill="#d5e4f2"/>
    <rect x="560" y="230" width="160" height="140" fill="#1f4a3a"/>`,
    "Front living room with mantel",
  ),
  "willow-kitchen.svg": svg(
    `<rect width="800" height="500" fill="#f6f1e7"/>
    <rect x="70" y="140" width="420" height="200" fill="#2a211c"/>
    <rect x="110" y="180" width="140" height="80" fill="#c45a3c"/>
    <rect x="280" y="180" width="160" height="80" fill="#6b3a2a"/>
    <rect x="520" y="260" width="200" height="120" fill="#efe4d2"/>
    <rect y="380" width="800" height="120" fill="#c4a574"/>
    <circle cx="620" cy="220" r="16" fill="#e7b089"/>`,
    "Range wall and island seating",
  ),
  "pine-porch.svg": svg(
    `<rect width="800" height="500" fill="#d7ebe4"/>
    <rect y="300" width="800" height="200" fill="#c4a574"/>
    <rect x="140" y="180" width="520" height="180" fill="#efe4d2"/>
    <rect x="140" y="150" width="520" height="36" fill="#5c4636"/>
    <rect x="180" y="210" width="18" height="150" fill="#ffffff"/>
    <rect x="300" y="210" width="18" height="150" fill="#ffffff"/>
    <rect x="480" y="210" width="18" height="150" fill="#ffffff"/>
    <rect x="600" y="210" width="18" height="150" fill="#ffffff"/>
    <rect x="360" y="250" width="80" height="110" fill="#6b3a2a"/>
    <circle cx="120" cy="250" r="40" fill="#2f6b45"/>`,
    "Covered ranch porch",
  ),
  "pine-kitchen.svg": svg(
    `<rect width="800" height="500" fill="#f7f3ea"/>
    <rect x="40" y="160" width="400" height="150" fill="#fffdf8" stroke="#e4d9c8"/>
    <rect x="480" y="200" width="260" height="120" fill="#e7d3b0"/>
    <rect y="340" width="800" height="160" fill="#d2b48c"/>
    <rect x="80" y="190" width="120" height="70" fill="#9dcebb"/>
    <rect x="520" y="230" width="180" height="16" fill="#6b3a2a"/>
    <circle cx="200" cy="120" r="22" fill="#f4e2b0"/>`,
    "Ranch kitchen open to the dining bay",
  ),
};

for (const [name, contents] of Object.entries(files)) {
  writeFileSync(new URL(`../public/media/${name}`, import.meta.url), contents);
}
console.log(`wrote ${Object.keys(files).length} svg files`);
