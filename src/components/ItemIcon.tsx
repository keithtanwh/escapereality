import React from 'react';
import { RoomVisualKey } from '../types/game';

interface ItemIconProps {
  itemId: string;
  themeKey: RoomVisualKey;
  size?: number;
}

/**
 * Realistic shaded metallic, parchment, glass, and leather SVG artwork
 * for the 4 canonical inventory artifacts across all 4 room themes.
 */
export const ItemIcon: React.FC<ItemIconProps> = ({ itemId, themeKey, size = 28 }) => {
  const uid = `${itemId}-${themeKey}`;

  // 1. item-lab-notes (Dossier / Leather Grimoire / Glass Datapad / Wax-Sealed Ledger)
  if (itemId === 'item-lab-notes') {
    if (themeKey === 'medieval') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`leather-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#7c2d3d" />
              <stop offset="55%" stopColor="#4c1522" />
              <stop offset="100%" stopColor="#260910" />
            </linearGradient>
            <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
          </defs>
          <rect x="7" y="4" width="22" height="28" rx="3" fill={`url(#leather-${uid})`} stroke={`url(#gold-${uid})`} strokeWidth="1.8" />
          <line x1="12" y1="5" x2="12" y2="31" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="1.5" />
          <rect x="27" y="6" width="2.5" height="24" rx="1" fill="#fde68a" fillOpacity="0.85" />
          <polygon points="20,12 23.5,18 20,24 16.5,18" fill={`url(#gold-${uid})`} stroke="#fef9c3" strokeWidth="0.7" />
        </svg>
      );
    }
    if (themeKey === 'space') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`slate-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <rect x="5" y="6" width="26" height="24" rx="3.5" fill={`url(#slate-${uid})`} stroke="#7dd3fc" strokeWidth="1.5" />
          <rect x="8.5" y="9.5" width="19" height="13" rx="1.5" fill={`url(#glass-${uid})`} stroke="#38bdf8" strokeWidth="1" />
          <circle cx="18" cy="16" r="4" stroke="#bae6fd" strokeWidth="0.9" strokeDasharray="3 2" />
          <circle cx="18" cy="16" r="1.4" fill="#e0f2fe" />
          <rect x="14.5" y="25.5" width="7" height="1.8" rx="0.9" fill="#38bdf8" />
        </svg>
      );
    }
    if (themeKey === 'mixed') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`mixed-book-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect x="6.5" y="4.5" width="23" height="27" rx="3" fill={`url(#mixed-book-${uid})`} stroke="#e879f9" strokeWidth="1.6" />
          <circle cx="18" cy="18" r="6" stroke="#fde047" strokeWidth="1.2" strokeDasharray="3 2" />
          <polygon points="18,13 21.5,18 18,23 14.5,18" fill="#67e8f9" />
        </svg>
      );
    }
    if (themeKey === 'horror') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`ledger-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3f2720" />
              <stop offset="100%" stopColor="#1b0e0c" />
            </linearGradient>
          </defs>
          <rect x="7" y="4" width="22" height="28" rx="2.5" fill={`url(#ledger-${uid})`} stroke="#b45309" strokeWidth="1.5" />
          <rect x="10.5" y="8" width="15" height="19" rx="1" fill="#e7d6be" fillOpacity="0.15" />
          <path d="M12.5 12H23.5M12.5 16H21.5M12.5 20H19" stroke="#f5d0a9" strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="24" cy="24" r="4.2" fill="#9f1239" stroke="#fda4af" strokeWidth="1" />
          <circle cx="23.2" cy="23.2" r="1.3" fill="#fecdd3" fillOpacity="0.65" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id={`clip-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect x="6.5" y="5" width="21" height="26" rx="2.5" fill={`url(#clip-${uid})`} stroke="#67e8f9" strokeWidth="1.5" />
        <rect x="12.5" y="3" width="9" height="4" rx="1.2" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="0.9" />
        <rect x="9.5" y="9.5" width="15" height="18" rx="1" fill="#e2e8f0" fillOpacity="0.14" />
        <path d="M12 13.5H22M12 17.5H21M12 21.5H18" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="21" y="21" width="9" height="9" rx="1.8" fill="#d97706" stroke="#fde68a" strokeWidth="1" />
      </svg>
    );
  }

  // 2. item-coil-telemetry (Diagnostic Chip / Ember Crystal / Plasma Cell / Vacuum Tube)
  if (itemId === 'item-coil-telemetry') {
    if (themeKey === 'medieval') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <radialGradient id={`gem-${uid}`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#7c2d12" />
            </radialGradient>
          </defs>
          <polygon points="18,3 28,18 18,33 8,18" fill={`url(#gem-${uid})`} stroke="#fde68a" strokeWidth="1.6" />
          <polygon points="18,8 23.5,18 18,28 12.5,18" fill="#fef08a" fillOpacity="0.45" />
        </svg>
      );
    }
    if (themeKey === 'space') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`cell-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="50%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <rect x="5" y="10.5" width="26" height="15" rx="7.5" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.6" />
          <rect x="10.5" y="13.5" width="15" height="9" rx="4.5" fill={`url(#cell-${uid})`} />
          <line x1="18" y1="9" x2="18" y2="27" stroke="#e0f2fe" strokeWidth="1.6" />
        </svg>
      );
    }
    if (themeKey === 'mixed') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <radialGradient id={`prism-${uid}`} cx="40%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#f5d0fe" />
              <stop offset="50%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="18" r="13" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="5 3" />
          <polygon points="18,5 26,18 18,31 10,18" fill={`url(#prism-${uid})`} stroke="#67e8f9" strokeWidth="1.4" />
        </svg>
      );
    }
    if (themeKey === 'horror') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id={`bulb-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#1e1b2e" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <rect x="11" y="5" width="14" height="19" rx="7" fill={`url(#bulb-${uid})`} stroke="#fde68a" strokeWidth="1.5" />
          <rect x="12" y="23.5" width="12" height="6.5" rx="1.4" fill="#92400e" stroke="#fbbf24" strokeWidth="1.2" />
          <path d="M14.5 21L18 11.5L21.5 21" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id={`pcb-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect x="6" y="9" width="24" height="18" rx="3" fill={`url(#pcb-${uid})`} stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M10.5 18L14.5 14L18.5 22L22.5 16L25.5 18" stroke="#fde047" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // 3. item-keycard (Brushed RFID Card / Gold Signet / Hex Bio-Chip / Brass Skeleton Key)
  if (itemId === 'item-keycard') {
    if (themeKey === 'medieval') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <radialGradient id={`coin-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#451a03" />
            </radialGradient>
          </defs>
          <circle cx="18" cy="18" r="12" fill={`url(#coin-${uid})`} stroke="#fde68a" strokeWidth="2" />
          <polygon points="18,10.5 22,18 18,25.5 14,18" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.2" />
        </svg>
      );
    }
    if (themeKey === 'space') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <polygon points="9,6 27,6 31,18 27,30 9,30 5,18" fill="#1e293b" stroke="#c084fc" strokeWidth="1.8" />
          <circle cx="18" cy="18" r="5.5" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.3" />
        </svg>
      );
    }
    if (themeKey === 'mixed') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <polygon points="18,4 30,11 30,25 18,32 6,25 6,11" fill="#1e1b4b" stroke="#fde047" strokeWidth="1.7" />
          <circle cx="18" cy="18" r="6" fill="#d946ef" stroke="#67e8f9" strokeWidth="1.4" />
        </svg>
      );
    }
    if (themeKey === 'horror') {
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <circle cx="11" cy="18" r="6" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
          <circle cx="11" cy="18" r="2.2" fill="#fde68a" />
          <path d="M17 18H30M25 18V24M29 18V22.5" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id={`rfid-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <rect x="4" y="8.5" width="28" height="19" rx="3" fill={`url(#rfid-${uid})`} stroke="#c084fc" strokeWidth="1.6" />
        <rect x="8" y="13" width="6.5" height="5.5" rx="1" fill="#fbbf24" stroke="#fef08a" strokeWidth="0.8" />
        <path d="M18 14.5H27.5M18 19.5H25" stroke="#e9d5ff" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }

  // 4. item-override-token (Override Cylinder / Runic Stone Seal / Laser Directive / Wax Cipher)
  if (themeKey === 'medieval') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <polygon points="9,4.5 27,4.5 29.5,31.5 6.5,31.5" fill="#2e2938" stroke="#34d399" strokeWidth="1.7" />
        <path d="M12.5 12H23.5M12.5 18H23.5M14.5 24H21.5" stroke="#6ee7b7" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (themeKey === 'space') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <polygon points="6,7 30,7 30,23 23.5,29.5 6,29.5" fill="#1e1b4b" stroke="#34d399" strokeWidth="1.7" />
        <path d="M11 14H25M11 19.5H20" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="24" cy="21" r="2.8" fill="#34d399" />
      </svg>
    );
  }
  if (themeKey === 'mixed') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <circle cx="18" cy="18" r="12.5" fill="#170b2b" stroke="#34d399" strokeWidth="1.8" />
        <circle cx="18" cy="18" r="7.5" fill="none" stroke="#fde047" strokeWidth="1.4" strokeDasharray="4 2.5" />
        <circle cx="18" cy="18" r="3" fill="#e879f9" />
      </svg>
    );
  }
  if (themeKey === 'horror') {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <rect x="6.5" y="5" width="23" height="26" rx="2.5" fill="#2a161b" stroke="#34d399" strokeWidth="1.6" />
        <circle cx="18" cy="22.5" r="4.8" fill="#be123c" stroke="#fda4af" strokeWidth="1.2" />
        <path d="M11 10.5H25M11 15H21.5" stroke="#fde68a" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <defs>
        <linearGradient id={`cyl-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#065f46" />
          <stop offset="100%" stopColor="#022c22" />
        </linearGradient>
      </defs>
      <rect x="6" y="5" width="24" height="26" rx="4" fill={`url(#cyl-${uid})`} stroke="#34d399" strokeWidth="1.7" />
      <path d="M10.5 13H25.5M10.5 18H21M10.5 23H22.5" stroke="#a7f3d0" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="25" cy="22" r="2.8" fill="#22d3ee" />
    </svg>
  );
};
