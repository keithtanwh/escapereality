import React, { useState } from 'react';
import { RoomVisualKey, resolveVisualKey } from '../../types/game';
import { checkObjectUnlocked } from '../../engine/gameEngine';
import { sound } from '../../utils/sound';
import { AtmosphereCanvas } from '../AtmosphereCanvas';
import { CanonicalObjectId, RoomSceneProps } from './types';

interface TooltipState {
  id: CanonicalObjectId;
  x: number;
  y: number;
}

interface HotspotBox {
  id: CanonicalObjectId;
  x: number;
  y: number;
  w: number;
  h: number;
  beaconX: number;
  beaconY: number;
  readoutX: number;
  readoutY: number;
}

/**
 * Pixel-accurate 1200x675 interactive bounding zones for ALL 15 unique
 * photorealistic painted 16:9 escape rooms (5 Realities x 3 Stages).
 */
const ROOM_HOTSPOTS: Record<RoomVisualKey, [HotspotBox[], HotspotBox[], HotspotBox[]]> = {
  laboratory: [
    // Stage 1: Abandoned Research Bay (/rooms/laboratory.png)
    [
      { id: 'obj-documents', x: 10, y: 310, w: 345, h: 355, beaconX: 192, beaconY: 488, readoutX: 185, readoutY: 345 },
      { id: 'obj-generator', x: 318, y: 175, w: 164, h: 290, beaconX: 402, beaconY: 312, readoutX: 400, readoutY: 168 },
      { id: 'obj-safe', x: 604, y: 222, w: 98, h: 215, beaconX: 652, beaconY: 325, readoutX: 652, readoutY: 214 },
      { id: 'obj-terminal', x: 662, y: 314, w: 190, h: 198, beaconX: 754, beaconY: 368, readoutX: 754, readoutY: 306 },
      { id: 'obj-exit-door', x: 904, y: 138, w: 280, h: 444, beaconX: 1034, beaconY: 356, readoutX: 1034, readoutY: 130 },
    ],
    // Stage 2: Cryo-Containment Wing (/rooms/laboratory_2.png)
    [
      { id: 'obj-documents', x: 6, y: 300, w: 304, h: 370, beaconX: 150, beaconY: 490, readoutX: 156, readoutY: 312 },
      { id: 'obj-generator', x: 216, y: 44, w: 240, h: 446, beaconX: 334, beaconY: 260, readoutX: 334, readoutY: 60 },
      { id: 'obj-safe', x: 526, y: 218, w: 202, h: 202, beaconX: 600, beaconY: 318, readoutX: 608, readoutY: 206 },
      { id: 'obj-terminal', x: 664, y: 354, w: 340, h: 312, beaconX: 835, beaconY: 442, readoutX: 835, readoutY: 342 },
      { id: 'obj-exit-door', x: 962, y: 140, w: 230, h: 395, beaconX: 1078, beaconY: 330, readoutX: 1075, readoutY: 132 },
    ],
    // Stage 3 Boss: Apex Fusion Reactor Core (/rooms/laboratory_3.png)
    [
      { id: 'obj-documents', x: 6, y: 208, w: 340, h: 460, beaconX: 162, beaconY: 474, readoutX: 175, readoutY: 260 },
      { id: 'obj-safe', x: 185, y: 236, w: 214, h: 340, beaconX: 334, beaconY: 398, readoutX: 306, readoutY: 228 },
      { id: 'obj-generator', x: 418, y: 165, w: 206, h: 310, beaconX: 520, beaconY: 316, readoutX: 520, readoutY: 156 },
      { id: 'obj-terminal', x: 582, y: 354, w: 364, h: 182, beaconX: 764, beaconY: 416, readoutX: 764, readoutY: 344 },
      { id: 'obj-exit-door', x: 938, y: 195, w: 248, h: 316, beaconX: 1058, beaconY: 350, readoutX: 1052, readoutY: 186 },
    ],
  ],

  medieval: [
    // Stage 1: Alchemical Hearth Chamber (/rooms/medieval.png)
    [
      { id: 'obj-generator', x: 56, y: 308, w: 262, h: 268, beaconX: 180, beaconY: 455, readoutX: 186, readoutY: 298 },
      { id: 'obj-terminal', x: 356, y: 296, w: 162, h: 320, beaconX: 438, beaconY: 392, readoutX: 438, readoutY: 286 },
      { id: 'obj-exit-door', x: 546, y: 198, w: 242, h: 316, beaconX: 668, beaconY: 358, readoutX: 668, readoutY: 188 },
      { id: 'obj-safe', x: 710, y: 434, w: 242, h: 170, beaconX: 828, beaconY: 512, readoutX: 828, readoutY: 424 },
      { id: 'obj-documents', x: 954, y: 308, w: 230, h: 354, beaconX: 1068, beaconY: 416, readoutX: 1068, readoutY: 298 },
    ],
    // Stage 2: Grand Scriptorium Observatory (/rooms/medieval_2.png)
    [
      { id: 'obj-safe', x: 12, y: 58, w: 214, h: 474, beaconX: 132, beaconY: 322, readoutX: 122, readoutY: 64 },
      { id: 'obj-terminal', x: 236, y: 236, w: 282, h: 420, beaconX: 356, beaconY: 368, readoutX: 364, readoutY: 228 },
      { id: 'obj-documents', x: 508, y: 282, w: 224, h: 274, beaconX: 608, beaconY: 348, readoutX: 618, readoutY: 270 },
      { id: 'obj-exit-door', x: 760, y: 56, w: 258, h: 474, beaconX: 890, beaconY: 322, readoutX: 890, readoutY: 66 },
      { id: 'obj-generator', x: 1032, y: 196, w: 160, h: 402, beaconX: 1112, beaconY: 282, readoutX: 1092, readoutY: 186 },
    ],
    // Stage 3 Boss: Citadel Royal Throne Vault & Sanctum (/rooms/medieval_3.png)
    [
      { id: 'obj-documents', x: 4, y: 300, w: 314, h: 368, beaconX: 146, beaconY: 442, readoutX: 154, readoutY: 324 },
      { id: 'obj-safe', x: 292, y: 322, w: 206, h: 190, beaconX: 396, beaconY: 402, readoutX: 396, readoutY: 310 },
      { id: 'obj-terminal', x: 518, y: 268, w: 166, h: 280, beaconX: 600, beaconY: 344, readoutX: 600, readoutY: 258 },
      { id: 'obj-generator', x: 712, y: 190, w: 168, h: 314, beaconX: 790, beaconY: 350, readoutX: 792, readoutY: 180 },
      { id: 'obj-exit-door', x: 1012, y: 42, w: 184, h: 520, beaconX: 1108, beaconY: 316, readoutX: 1086, readoutY: 56 },
    ],
  ],

  space: [
    // Stage 1: Deck Helios Bridge (/rooms/space.png)
    [
      { id: 'obj-exit-door', x: 8, y: 66, w: 362, h: 492, beaconX: 186, beaconY: 324, readoutX: 186, readoutY: 60 },
      { id: 'obj-documents', x: 348, y: 356, w: 308, h: 154, beaconX: 502, beaconY: 406, readoutX: 502, readoutY: 346 },
      { id: 'obj-terminal', x: 612, y: 348, w: 234, h: 290, beaconX: 734, beaconY: 446, readoutX: 734, readoutY: 338 },
      { id: 'obj-safe', x: 844, y: 94, w: 156, h: 428, beaconX: 922, beaconY: 318, readoutX: 922, readoutY: 86 },
      { id: 'obj-generator', x: 1014, y: 16, w: 180, h: 622, beaconX: 1118, beaconY: 312, readoutX: 1102, readoutY: 54 },
    ],
    // Stage 2: Hydroponics Engineering Bay (/rooms/space_2.png)
    [
      { id: 'obj-safe', x: 4, y: 150, w: 254, h: 496, beaconX: 162, beaconY: 390, readoutX: 138, readoutY: 144 },
      { id: 'obj-generator', x: 276, y: 288, w: 264, h: 262, beaconX: 434, beaconY: 398, readoutX: 412, readoutY: 280 },
      { id: 'obj-exit-door', x: 576, y: 218, w: 232, h: 222, beaconX: 682, beaconY: 332, readoutX: 682, readoutY: 206 },
      { id: 'obj-terminal', x: 774, y: 292, w: 184, h: 314, beaconX: 876, beaconY: 398, readoutX: 872, readoutY: 284 },
      { id: 'obj-documents', x: 882, y: 418, w: 314, h: 252, beaconX: 1074, beaconY: 538, readoutX: 1052, readoutY: 412 },
    ],
    // Stage 3 Boss: Command Deck Escape Pod Hangar (/rooms/space_3.png)
    [
      { id: 'obj-generator', x: 12, y: 126, w: 284, h: 408, beaconX: 112, beaconY: 326, readoutX: 146, readoutY: 120 },
      { id: 'obj-documents', x: 266, y: 366, w: 276, h: 212, beaconX: 394, beaconY: 438, readoutX: 402, readoutY: 356 },
      { id: 'obj-exit-door', x: 560, y: 262, w: 264, h: 218, beaconX: 690, beaconY: 374, readoutX: 690, readoutY: 252 },
      { id: 'obj-safe', x: 860, y: 290, w: 146, h: 198, beaconX: 928, beaconY: 384, readoutX: 930, readoutY: 282 },
      { id: 'obj-terminal', x: 926, y: 402, w: 270, h: 268, beaconX: 1086, beaconY: 498, readoutX: 1066, readoutY: 394 },
    ],
  ],

  horror: [
    // Stage 1: Ward IV Director's Study (/rooms/horror.png)
    [
      { id: 'obj-terminal', x: 10, y: 318, w: 298, h: 314, beaconX: 166, beaconY: 388, readoutX: 160, readoutY: 308 },
      { id: 'obj-safe', x: 332, y: 354, w: 154, h: 226, beaconX: 412, beaconY: 456, readoutX: 410, readoutY: 344 },
      { id: 'obj-documents', x: 496, y: 36, w: 262, h: 562, beaconX: 628, beaconY: 386, readoutX: 628, readoutY: 30 },
      { id: 'obj-generator', x: 752, y: 224, w: 178, h: 400, beaconX: 836, beaconY: 342, readoutX: 838, readoutY: 214 },
      { id: 'obj-exit-door', x: 944, y: 24, w: 250, h: 640, beaconX: 1092, beaconY: 396, readoutX: 1072, readoutY: 46 },
    ],
    // Stage 2: Asylum Apothecary & Electrotherapy Ward (/rooms/horror_2.png)
    [
      { id: 'obj-documents', x: 4, y: 268, w: 346, h: 400, beaconX: 134, beaconY: 398, readoutX: 170, readoutY: 262 },
      { id: 'obj-safe', x: 320, y: 268, w: 162, h: 244, beaconX: 416, beaconY: 372, readoutX: 404, readoutY: 258 },
      { id: 'obj-exit-door', x: 508, y: 184, w: 186, h: 298, beaconX: 600, beaconY: 358, readoutX: 600, readoutY: 174 },
      { id: 'obj-terminal', x: 700, y: 318, w: 292, h: 222, beaconX: 856, beaconY: 372, readoutX: 846, readoutY: 308 },
      { id: 'obj-generator', x: 942, y: 198, w: 252, h: 470, beaconX: 1074, beaconY: 306, readoutX: 1068, readoutY: 192 },
    ],
    // Stage 3 Boss: Clocktower Attic Sanctum (/rooms/horror_3.png)
    [
      { id: 'obj-safe', x: 40, y: 318, w: 178, h: 268, beaconX: 138, beaconY: 436, readoutX: 130, readoutY: 308 },
      { id: 'obj-documents', x: 162, y: 458, w: 416, h: 212, beaconX: 364, beaconY: 520, readoutX: 364, readoutY: 446 },
      { id: 'obj-generator', x: 540, y: 190, w: 206, h: 390, beaconX: 626, beaconY: 384, readoutX: 640, readoutY: 182 },
      { id: 'obj-exit-door', x: 760, y: 276, w: 194, h: 220, beaconX: 850, beaconY: 408, readoutX: 852, readoutY: 268 },
      { id: 'obj-terminal', x: 942, y: 366, w: 254, h: 304, beaconX: 1074, beaconY: 474, readoutX: 1064, readoutY: 356 },
    ],
  ],

  mixed: [
    // Stage 1: The Fractured Archive Crossroads (/rooms/mixed_1.png)
    [
      { id: 'obj-documents', x: 42, y: 334, w: 232, h: 298, beaconX: 162, beaconY: 442, readoutX: 158, readoutY: 326 },
      { id: 'obj-generator', x: 240, y: 18, w: 206, h: 618, beaconX: 344, beaconY: 316, readoutX: 344, readoutY: 96 },
      { id: 'obj-terminal', x: 646, y: 344, w: 162, h: 314, beaconX: 726, beaconY: 416, readoutX: 726, readoutY: 334 },
      { id: 'obj-safe', x: 834, y: 362, w: 164, h: 272, beaconX: 898, beaconY: 472, readoutX: 912, readoutY: 352 },
      { id: 'obj-exit-door', x: 1018, y: 104, w: 180, h: 540, beaconX: 1122, beaconY: 374, readoutX: 1092, readoutY: 98 },
    ],
    // Stage 2: The Chrono-Clockwork Foundry Rift (/rooms/mixed_2.png)
    [
      { id: 'obj-terminal', x: 4, y: 364, w: 258, h: 306, beaconX: 124, beaconY: 486, readoutX: 132, readoutY: 354 },
      { id: 'obj-documents', x: 274, y: 420, w: 224, h: 222, beaconX: 388, beaconY: 482, readoutX: 386, readoutY: 410 },
      { id: 'obj-generator', x: 518, y: 132, w: 170, h: 482, beaconX: 600, beaconY: 336, readoutX: 600, readoutY: 122 },
      { id: 'obj-exit-door', x: 682, y: 258, w: 306, h: 354, beaconX: 834, beaconY: 426, readoutX: 834, readoutY: 248 },
      { id: 'obj-safe', x: 982, y: 332, w: 214, h: 322, beaconX: 1094, beaconY: 484, readoutX: 1086, readoutY: 324 },
    ],
    // Stage 3 Boss: The Astral Nexus Singularity Sanctum (/rooms/mixed_3.png)
    [
      { id: 'obj-documents', x: 68, y: 268, w: 194, h: 362, beaconX: 158, beaconY: 376, readoutX: 164, readoutY: 258 },
      { id: 'obj-safe', x: 264, y: 274, w: 224, h: 242, beaconX: 394, beaconY: 356, readoutX: 376, readoutY: 264 },
      { id: 'obj-exit-door', x: 576, y: 94, w: 282, h: 366, beaconX: 724, beaconY: 282, readoutX: 718, readoutY: 84 },
      { id: 'obj-terminal', x: 736, y: 354, w: 242, h: 202, beaconX: 856, beaconY: 458, readoutX: 858, readoutY: 346 },
      { id: 'obj-generator', x: 956, y: 68, w: 228, h: 600, beaconX: 1066, beaconY: 350, readoutX: 1072, readoutY: 62 },
    ],
  ],
};

const ROOM_IMAGE_PATHS: Record<RoomVisualKey, [string, string, string]> = {
  laboratory: ['/rooms/laboratory.png', '/rooms/laboratory_2.png', '/rooms/laboratory_3.png'],
  medieval: ['/rooms/medieval.png', '/rooms/medieval_2.png', '/rooms/medieval_3.png'],
  space: ['/rooms/space.png', '/rooms/space_2.png', '/rooms/space_3.png'],
  horror: ['/rooms/horror.png', '/rooms/horror_2.png', '/rooms/horror_3.png'],
  mixed: ['/rooms/mixed_1.png', '/rooms/mixed_2.png', '/rooms/mixed_3.png'],
};

const POWER_GLOW_COLOR: Record<RoomVisualKey, string> = {
  laboratory: 'rgba(34, 211, 238, 0.28)',
  medieval: 'rgba(251, 191, 36, 0.30)',
  space: 'rgba(56, 189, 248, 0.32)',
  horror: 'rgba(168, 85, 247, 0.30)',
  mixed: 'rgba(217, 70, 239, 0.32)',
};

export const RoomSceneContainer: React.FC<RoomSceneProps> = ({
  adventure,
  progress,
  isPowerOnline,
  stageIndex = 0,
  onSelectObject,
}) => {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [hoveredId, setHoveredId] = useState<CanonicalObjectId | null>(null);
  const visualKey = resolveVisualKey(adventure.theme);
  const clampedStage = Math.max(0, Math.min(2, Math.floor(stageIndex))) as 0 | 1 | 2;

  const getObj = (id: string) => adventure.objects.find((o) => o.id === id);
  const isSolved = (puzzleId: string) => progress.solvedPuzzleIds.includes(puzzleId);
  const isInspected = (objId: string) => progress.inspectedObjectIds.includes(objId);
  const isUnlocked = (objId: string) => {
    const obj = getObj(objId);
    if (!obj) return false;
    return checkObjectUnlocked(obj, progress).unlocked;
  };
  const readout = (puzzleId: string) => {
    const text = adventure.puzzles[puzzleId]?.unlockedReadout;
    return text ? text.slice(0, 26) : 'VERIFIED';
  };

  const getStatusMeta = (id: CanonicalObjectId) => {
    const obj = getObj(id);
    const name = obj?.name ?? id;

    if (id === 'obj-documents') {
      const done = isInspected(id);
      return {
        name,
        badge: done ? 'LOGGED' : 'INSPECT',
        stroke: done ? '#34d399' : '#c084fc',
        fillGlow: done ? 'rgba(16, 185, 129, 0.14)' : 'rgba(168, 85, 247, 0.16)',
        badgeClass: done
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
          : 'bg-purple-500/20 text-purple-200 border-purple-400/40',
        pulse: !done,
        solved: done,
      };
    }

    const pid = obj?.puzzleId ?? '';
    const solved = Boolean(pid && isSolved(pid));
    const unlocked = isUnlocked(id);

    if (solved) {
      return {
        name,
        badge: 'VERIFIED',
        stroke: '#34d399',
        fillGlow: 'rgba(16, 185, 129, 0.15)',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
        pulse: false,
        solved: true,
        readoutText: pid ? readout(pid) : undefined,
      };
    }

    if (!unlocked) {
      return {
        name,
        badge: obj?.prerequisite?.blockedHintBadge ?? 'LOCKED',
        stroke: '#f59e0b',
        fillGlow: 'rgba(245, 158, 11, 0.10)',
        badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
        pulse: false,
        solved: false,
      };
    }

    const activated = progress.activatedItemIds ?? [];
    const needsActivate = (obj?.prerequisite?.requiredItemIds ?? []).some(
      (req) => !activated.includes(req)
    );
    if (needsActivate) {
      return {
        name,
        badge: 'INSERT ARTIFACT',
        stroke: '#c084fc',
        fillGlow: 'rgba(192, 132, 252, 0.18)',
        badgeClass: 'bg-purple-500/25 text-purple-200 border-purple-400/50',
        pulse: true,
        solved: false,
      };
    }

    return {
      name,
      badge: id === 'obj-exit-door' ? 'FINAL VERIFY' : 'ACTIVE LOCK',
      stroke: id === 'obj-generator' ? '#fbbf24' : '#22d3ee',
      fillGlow:
        id === 'obj-generator' ? 'rgba(251, 191, 36, 0.16)' : 'rgba(34, 211, 238, 0.16)',
      badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
      pulse: true,
      solved: false,
    };
  };

  const hotspots = ROOM_HOTSPOTS[visualKey][clampedStage];
  const roomImg = ROOM_IMAGE_PATHS[visualKey][clampedStage];
  const powerSpot = hotspots.find((h) => h.id === 'obj-generator');
  const exitSpot = hotspots.find((h) => h.id === 'obj-exit-door');
  const doorSolved = isSolved('puzzle-exit-door');
  const activeMeta = tooltip ? getStatusMeta(tooltip.id) : null;

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-700/80 bg-[#050814] shadow-[0_20px_60px_rgba(0,0,0,0.75)] select-none">
      {/* 1. Stage-Specific Photorealistic Painted 2D Room Environment */}
      <img
        src={roomImg}
        alt={`${adventure.theme} — Stage ${clampedStage + 1} interactive room`}
        draggable={false}
        className="h-full w-full object-cover transition-[filter] duration-700"
        style={{
          filter: doorSolved
            ? 'brightness(1.12) contrast(1.04) saturate(1.12)'
            : isPowerOnline
            ? 'brightness(1.03) contrast(1.04) saturate(1.06)'
            : 'brightness(0.76) contrast(1.08) saturate(0.86)',
        }}
      />

      {/* 2. Dynamic Atmospheric Lighting & Power State Overlays */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: isPowerOnline
            ? `radial-gradient(circle at ${((powerSpot?.beaconX ?? 400) / 1200) * 100}% ${
                ((powerSpot?.beaconY ?? 320) / 675) * 100
              }%, ${POWER_GLOW_COLOR[visualKey]} 0%, rgba(4, 8, 20, 0) 52%)`
            : 'radial-gradient(circle at 50% 45%, rgba(0, 0, 0, 0.06) 25%, rgba(18, 4, 8, 0.56) 100%)',
        }}
      />

      {!isPowerOnline && (
        <div
          className="animate-emergency pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 8%, rgba(239, 68, 68, 0.24) 0%, transparent 60%)',
          }}
        />
      )}

      {doorSolved && exitSpot && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(circle at ${(exitSpot.beaconX / 1200) * 100}% ${
              (exitSpot.beaconY / 675) * 100
            }%, rgba(52, 211, 153, 0.42) 0%, transparent 48%)`,
          }}
        />
      )}

      {/* 3. Atmospheric Particle Layer */}
      <AtmosphereCanvas
        themeKey={visualKey}
        powerRestored={isPowerOnline}
        doorUnlocked={doorSolved}
      />

      {/* 4. Precision Interactive Diegetic SVG Hotspot Overlay */}
      <svg
        viewBox="0 0 1200 675"
        preserveAspectRatio="none"
        className="absolute inset-0 z-10 h-full w-full"
      >
        {hotspots.map((spot) => {
          const meta = getStatusMeta(spot.id);
          const isHover = hoveredId === spot.id;
          const corner = 18;
          return (
            <g
              key={spot.id}
              className="cursor-pointer touch-manipulation focus:outline-none"
              role="button"
              tabIndex={0}
              aria-label={`${meta.name} (${meta.badge})`}
              onClick={() => {
                setTooltip(null);
                sound.init();
                if (!isUnlocked(spot.id) && spot.id !== 'obj-documents') {
                  sound.lockedClunk();
                } else {
                  sound.click();
                }
                onSelectObject(spot.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectObject(spot.id);
                }
              }}
              onMouseEnter={(e) => {
                sound.hover();
                setHoveredId(spot.id);
                setTooltip({ id: spot.id, x: e.clientX, y: e.clientY });
              }}
              onMouseMove={(e) => setTooltip({ id: spot.id, x: e.clientX, y: e.clientY })}
              onMouseLeave={() => {
                setHoveredId(null);
                setTooltip(null);
              }}
            >
              <rect
                x={spot.x}
                y={spot.y}
                width={spot.w}
                height={spot.h}
                rx="12"
                fill={isHover ? meta.fillGlow : 'transparent'}
                stroke={isHover ? meta.stroke : 'transparent'}
                strokeOpacity={isHover ? 0.72 : 0}
                strokeWidth="2"
                style={{ transition: 'fill 200ms ease, stroke-opacity 200ms ease' }}
              />

              {isHover && (
                <g stroke={meta.stroke} strokeWidth="3" fill="none" strokeLinecap="round">
                  <path
                    d={`M ${spot.x + corner} ${spot.y} L ${spot.x} ${spot.y} L ${spot.x} ${
                      spot.y + corner
                    }`}
                  />
                  <path
                    d={`M ${spot.x + spot.w - corner} ${spot.y} L ${spot.x + spot.w} ${
                      spot.y
                    } L ${spot.x + spot.w} ${spot.y + corner}`}
                  />
                  <path
                    d={`M ${spot.x} ${spot.y + spot.h - corner} L ${spot.x} ${
                      spot.y + spot.h
                    } L ${spot.x + corner} ${spot.y + spot.h}`}
                  />
                  <path
                    d={`M ${spot.x + spot.w - corner} ${spot.y + spot.h} L ${spot.x + spot.w} ${
                      spot.y + spot.h
                    } L ${spot.x + spot.w} ${spot.y + spot.h - corner}`}
                  />
                </g>
              )}

              <g pointerEvents="none">
                {meta.pulse && (
                  <circle
                    cx={spot.beaconX}
                    cy={spot.beaconY}
                    r="16"
                    fill="none"
                    stroke={meta.stroke}
                    strokeWidth="2"
                    opacity="0.7"
                  >
                    <animate
                      attributeName="r"
                      values="10;22;10"
                      dur="2.4s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.85;0.08;0.85"
                      dur="2.4s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}

                <circle
                  cx={spot.beaconX}
                  cy={spot.beaconY}
                  r={isHover ? 11 : 8.5}
                  fill="rgba(5, 10, 22, 0.82)"
                  stroke={meta.stroke}
                  strokeWidth="2.4"
                  style={{ transition: 'r 180ms ease' }}
                />

                {meta.solved ? (
                  <path
                    d={`M ${spot.beaconX - 3.8} ${spot.beaconY + 0.3} L ${spot.beaconX - 1} ${
                      spot.beaconY + 3.2
                    } L ${spot.beaconX + 4.4} ${spot.beaconY - 3}`}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <circle cx={spot.beaconX} cy={spot.beaconY} r="3.2" fill={meta.stroke} />
                )}
              </g>

              {meta.readoutText && (
                <g pointerEvents="none">
                  <rect
                    x={Math.min(990, Math.max(20, spot.readoutX - 96))}
                    y={Math.max(18, spot.readoutY - 12)}
                    width="192"
                    height="24"
                    rx="12"
                    fill="rgba(4, 20, 18, 0.88)"
                    stroke="#34d399"
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                  />
                  <text
                    x={Math.min(1086, Math.max(116, spot.readoutX))}
                    y={Math.max(34, spot.readoutY + 4)}
                    textAnchor="middle"
                    fill="#a7f3d0"
                    fontSize="10.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                  >
                    {meta.readoutText}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* 5. Ambient Top Status Strip inside Scene */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#060b18]/85 px-3.5 py-1.5 font-mono text-[10px] tracking-wider text-slate-200 shadow-lg backdrop-blur-md">
        <span
          className={`h-2 w-2 rounded-full ${
            isPowerOnline
              ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
              : 'animate-pulse bg-amber-400'
          }`}
        />
        <span className="max-w-[260px] truncate sm:max-w-none">
          {isPowerOnline ? adventure.ambientStatusPowered : adventure.ambientStatusInitial}
        </span>
      </div>

      {/* 6. Floating Reticle Hover Tooltip (Desktop) */}
      {tooltip && activeMeta && (
        <div
          className="pointer-events-none fixed z-40 hidden -translate-x-1/2 -translate-y-[130%] items-center gap-2.5 whitespace-nowrap rounded-xl border border-cyan-400/50 bg-[#070c1a]/95 px-3.5 py-2 shadow-2xl backdrop-blur-md sm:flex"
          style={{
            left: `${Math.min(window.innerWidth - 135, Math.max(135, tooltip.x))}px`,
            top: `${Math.max(84, tooltip.y)}px`,
          }}
        >
          <span className="text-xs font-semibold text-white">{activeMeta.name}</span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${activeMeta.badgeClass}`}
          >
            {activeMeta.badge}
          </span>
        </div>
      )}
    </div>
  );
};
