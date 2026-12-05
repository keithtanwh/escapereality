import { BookShelfSelection } from '../types/game';

function toDataUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

export const BOOK_COVER_IMAGES: Record<BookShelfSelection, string> = {
  'Abandoned Laboratory': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f2347"/>
          <stop offset="55%" stop-color="#081326"/>
          <stop offset="100%" stop-color="#040914"/>
        </linearGradient>
        <radialGradient id="c1" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.72"/>
          <stop offset="55%" stop-color="#6366f1" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#040914" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g1)"/>
      <rect x="0" y="0" width="12" height="360" fill="#020612" opacity="0.55"/>
      <rect x="14" y="14" width="202" height="332" rx="4" fill="none" stroke="#22d3ee" stroke-opacity="0.45" stroke-width="2"/>
      <circle cx="118" cy="172" r="95" fill="url(#c1)"/>
      <g stroke="#22d3ee" stroke-opacity="0.32" stroke-width="1.5" fill="none">
        <path d="M26,75 L70,75 L88,95"/><path d="M204,75 L162,75 L146,95"/>
        <path d="M26,286 L74,286 L92,265"/><path d="M204,286 L158,286 L142,265"/>
      </g>
      <rect x="86" y="102" width="64" height="132" rx="10" fill="#061429" stroke="#38bdf8" stroke-width="3"/>
      <rect x="96" y="116" width="44" height="104" rx="6" fill="#0891b2" fill-opacity="0.35"/>
      <ellipse cx="118" cy="168" rx="14" ry="28" fill="#67e8f9" fill-opacity="0.82"/>
      <rect x="80" y="96" width="76" height="12" rx="3" fill="#1e293b" stroke="#67e8f9"/>
      <rect x="80" y="228" width="76" height="12" rx="3" fill="#1e293b" stroke="#67e8f9"/>
      <text x="118" y="48" text-anchor="middle" fill="#67e8f9" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME I</text>
      <text x="118" y="280" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="18" font-weight="800" letter-spacing="2">ABANDONED</text>
      <text x="118" y="303" text-anchor="middle" fill="#22d3ee" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="2.5">LABORATORY</text>
      <text x="118" y="330" text-anchor="middle" fill="#94a3b8" font-family="monospace" font-size="9.5" letter-spacing="2">SECTOR 09</text>
    </svg>
  `),

  'Arcane Medieval Keep': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5c1a2a"/>
          <stop offset="55%" stop-color="#300e18"/>
          <stop offset="100%" stop-color="#17070c"/>
        </linearGradient>
        <radialGradient id="c2" cx="50%" cy="46%" r="48%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.7"/>
          <stop offset="55%" stop-color="#a855f7" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#17070c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g2)"/>
      <rect x="0" y="0" width="12" height="360" fill="#0d0407" opacity="0.6"/>
      <rect x="14" y="14" width="202" height="332" rx="4" fill="none" stroke="#fbbf24" stroke-opacity="0.6" stroke-width="2.5"/>
      <rect x="20" y="20" width="190" height="320" rx="2" fill="none" stroke="#d97706" stroke-opacity="0.35" stroke-width="1"/>
      <circle cx="118" cy="168" r="92" fill="url(#c2)"/>
      <path d="M72,240 L72,146 Q118,86 164,146 L164,240 Z" fill="#180a1e" stroke="#fbbf24" stroke-width="3"/>
      <circle cx="118" cy="148" r="24" fill="#312e81" stroke="#fde047" stroke-width="2"/>
      <circle cx="118" cy="148" r="10" fill="#c084fc"/>
      <line x1="94" y1="176" x2="94" y2="238" stroke="#94a3b8" stroke-width="3"/>
      <line x1="118" y1="172" x2="118" y2="238" stroke="#94a3b8" stroke-width="3"/>
      <line x1="142" y1="176" x2="142" y2="238" stroke="#94a3b8" stroke-width="3"/>
      <line x1="74" y1="205" x2="162" y2="205" stroke="#94a3b8" stroke-width="3"/>
      <text x="118" y="48" text-anchor="middle" fill="#fde68a" font-family="serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME II</text>
      <text x="118" y="280" text-anchor="middle" fill="#fef3c7" font-family="serif" font-size="19" font-weight="800" letter-spacing="2">MEDIEVAL</text>
      <text x="118" y="303" text-anchor="middle" fill="#fbbf24" font-family="serif" font-size="16" font-weight="800" letter-spacing="3">CITADEL KEEP</text>
      <text x="118" y="330" text-anchor="middle" fill="#d8b4fe" font-family="monospace" font-size="9.5" letter-spacing="2">ALDRIC WING</text>
    </svg>
  `),

  'Orbital Space Station': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#142d5c"/>
          <stop offset="55%" stop-color="#081533"/>
          <stop offset="100%" stop-color="#030817"/>
        </linearGradient>
        <radialGradient id="c3" cx="52%" cy="44%" r="50%">
          <stop offset="0%" stop-color="#818cf8" stop-opacity="0.75"/>
          <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#030817" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g3)"/>
      <rect x="0" y="0" width="12" height="360" fill="#02050f" opacity="0.6"/>
      <rect x="14" y="14" width="202" height="332" rx="6" fill="none" stroke="#38bdf8" stroke-opacity="0.5" stroke-width="2"/>
      <circle cx="120" cy="162" r="96" fill="url(#c3)"/>
      <circle cx="52" cy="96" r="2" fill="#e0f2fe"/><circle cx="178" cy="92" r="2.2" fill="#e0f2fe"/>
      <circle cx="44" cy="212" r="1.6" fill="#bae6fd"/><circle cx="192" cy="204" r="2" fill="#e0f2fe"/>
      <circle cx="72" cy="120" r="1.5" fill="#fff"/><circle cx="165" cy="128" r="1.5" fill="#fff"/>
      <circle cx="118" cy="165" r="42" fill="#312e81" stroke="#38bdf8" stroke-width="2.5"/>
      <ellipse cx="118" cy="168" rx="76" ry="16" fill="none" stroke="#93c5fd" stroke-width="4.5" transform="rotate(-16 118 168)"/>
      <circle cx="118" cy="165" r="66" fill="none" stroke="#38bdf8" stroke-opacity="0.3" stroke-dasharray="6 5" stroke-width="1.5"/>
      <text x="118" y="48" text-anchor="middle" fill="#7dd3fc" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME III</text>
      <text x="118" y="280" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="18" font-weight="800" letter-spacing="2">ORBITAL</text>
      <text x="118" y="303" text-anchor="middle" fill="#38bdf8" font-family="sans-serif" font-size="15.5" font-weight="800" letter-spacing="2">SPACE STATION</text>
      <text x="118" y="330" text-anchor="middle" fill="#a5b4fc" font-family="monospace" font-size="9.5" letter-spacing="2">DECK HELIOS</text>
    </svg>
  `),

  'Haunted Asylum Study': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g4" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#381426"/>
          <stop offset="55%" stop-color="#1a0a14"/>
          <stop offset="100%" stop-color="#090408"/>
        </linearGradient>
        <radialGradient id="c4" cx="50%" cy="44%" r="48%">
          <stop offset="0%" stop-color="#f43f5e" stop-opacity="0.62"/>
          <stop offset="55%" stop-color="#a855f7" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#090408" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g4)"/>
      <rect x="0" y="0" width="12" height="360" fill="#050205" opacity="0.65"/>
      <rect x="14" y="14" width="202" height="332" rx="3" fill="none" stroke="#f43f5e" stroke-opacity="0.52" stroke-width="2"/>
      <circle cx="118" cy="164" r="90" fill="url(#c4)"/>
      <rect x="74" y="96" width="88" height="136" rx="4" fill="#0b0d18" stroke="#9f1239" stroke-width="3"/>
      <circle cx="132" cy="130" r="18" fill="#e2e8f0" fill-opacity="0.5"/>
      <line x1="96" y1="96" x2="96" y2="232" stroke="#1b1018" stroke-width="4.5"/>
      <line x1="118" y1="96" x2="118" y2="232" stroke="#1b1018" stroke-width="4.5"/>
      <line x1="140" y1="96" x2="140" y2="232" stroke="#1b1018" stroke-width="4.5"/>
      <line x1="74" y1="164" x2="162" y2="164" stroke="#1b1018" stroke-width="4.5"/>
      <path d="M88,200 L108,186 L124,208 L148,182" fill="none" stroke="#4ade80" stroke-width="2.5"/>
      <text x="118" y="48" text-anchor="middle" fill="#fda4af" font-family="serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME IV</text>
      <text x="118" y="280" text-anchor="middle" fill="#ffe4e6" font-family="serif" font-size="18" font-weight="800" letter-spacing="2">HAUNTED</text>
      <text x="118" y="303" text-anchor="middle" fill="#f43f5e" font-family="serif" font-size="16" font-weight="800" letter-spacing="2">ASYLUM STUDY</text>
      <text x="118" y="330" text-anchor="middle" fill="#fda4af" font-family="monospace" font-size="9.5" letter-spacing="2">WARD IV</text>
    </svg>
  `),

  'Mixed Realities': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g5" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4c1d95"/>
          <stop offset="50%" stop-color="#1e1b4b"/>
          <stop offset="100%" stop-color="#0c1a38"/>
        </linearGradient>
        <radialGradient id="c5" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stop-color="#e879f9" stop-opacity="0.78"/>
          <stop offset="55%" stop-color="#22d3ee" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#0c1a38" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g5)"/>
      <rect x="0" y="0" width="12" height="360" fill="#090518" opacity="0.6"/>
      <rect x="14" y="14" width="202" height="332" rx="4" fill="none" stroke="#e879f9" stroke-opacity="0.65" stroke-width="2.5"/>
      <circle cx="118" cy="166" r="95" fill="url(#c5)"/>
      <circle cx="118" cy="166" r="56" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="10 6"/>
      <circle cx="118" cy="166" r="40" fill="none" stroke="#22d3ee" stroke-width="3"/>
      <polygon points="118,116 132,152 168,166 132,180 118,216 104,180 68,166 104,152" fill="#f0abfc" fill-opacity="0.85" stroke="#fff" stroke-width="1.5"/>
      <text x="118" y="48" text-anchor="middle" fill="#f5d0fe" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME V</text>
      <text x="118" y="280" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="18" font-weight="800" letter-spacing="2">MIXED</text>
      <text x="118" y="303" text-anchor="middle" fill="#e879f9" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="2">REALITIES</text>
      <text x="118" y="330" text-anchor="middle" fill="#67e8f9" font-family="monospace" font-size="9" letter-spacing="1.5">NEXUS RIFT</text>
    </svg>
  `),

  'Surprise Reality': toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 230 360">
      <defs>
        <linearGradient id="g6" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0f4c43"/>
          <stop offset="55%" stop-color="#0a2b28"/>
          <stop offset="100%" stop-color="#041514"/>
        </linearGradient>
        <radialGradient id="c6" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.72"/>
          <stop offset="55%" stop-color="#fbbf24" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#041514" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="230" height="360" fill="url(#g6)"/>
      <rect x="0" y="0" width="12" height="360" fill="#020c0b" opacity="0.6"/>
      <rect x="14" y="14" width="202" height="332" rx="4" fill="none" stroke="#34d399" stroke-opacity="0.58" stroke-width="2.5"/>
      <circle cx="118" cy="166" r="92" fill="url(#c6)"/>
      <circle cx="118" cy="166" r="48" fill="#06201e" stroke="#fbbf24" stroke-width="3"/>
      <text x="118" y="186" text-anchor="middle" fill="#fde047" font-family="serif" font-size="60" font-weight="800">?</text>
      <text x="118" y="48" text-anchor="middle" fill="#6ee7b7" font-family="serif" font-size="11" font-weight="700" letter-spacing="3">VOLUME VI</text>
      <text x="118" y="280" text-anchor="middle" fill="#ecfdf5" font-family="serif" font-size="18" font-weight="800" letter-spacing="2">MYSTERY</text>
      <text x="118" y="303" text-anchor="middle" fill="#34d399" font-family="serif" font-size="16" font-weight="800" letter-spacing="2">REALITY</text>
      <text x="118" y="330" text-anchor="middle" fill="#fde68a" font-family="monospace" font-size="9" letter-spacing="1.5">SURPRISE WORLD</text>
    </svg>
  `),
};
