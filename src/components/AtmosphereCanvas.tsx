import React, { useEffect, useRef } from 'react';
import { RoomVisualKey } from '../types/game';

interface AtmosphereCanvasProps {
  themeKey: RoomVisualKey;
  powerRestored: boolean;
  doorUnlocked: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
  phase: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

function getThemePalettes(themeKey: RoomVisualKey, powerRestored: boolean): {
  motes: string[];
  spark: string;
} {
  switch (themeKey) {
    case 'medieval':
      return {
        motes: powerRestored
          ? ['rgba(251, 191, 36, ', 'rgba(192, 132, 252, ', 'rgba(253, 224, 71, ']
          : ['rgba(249, 115, 22, ', 'rgba(251, 191, 36, ', 'rgba(168, 85, 247, '],
        spark: 'rgba(251, 146, 60, ',
      };
    case 'space':
      return {
        motes: powerRestored
          ? ['rgba(56, 189, 248, ', 'rgba(129, 140, 248, ', 'rgba(224, 242, 254, ']
          : ['rgba(251, 146, 60, ', 'rgba(56, 189, 248, ', 'rgba(148, 163, 184, '],
        spark: 'rgba(56, 189, 248, ',
      };
    case 'horror':
      return {
        motes: powerRestored
          ? ['rgba(244, 63, 94, ', 'rgba(192, 132, 252, ', 'rgba(226, 232, 240, ']
          : ['rgba(148, 163, 184, ', 'rgba(244, 63, 94, ', 'rgba(168, 85, 247, '],
        spark: 'rgba(251, 113, 133, ',
      };
    case 'mixed':
      return {
        motes: powerRestored
          ? ['rgba(232, 121, 249, ', 'rgba(251, 191, 36, ', 'rgba(56, 189, 248, ']
          : ['rgba(192, 132, 252, ', 'rgba(251, 191, 36, ', 'rgba(103, 232, 249, '],
        spark: 'rgba(232, 121, 249, ',
      };
    case 'laboratory':
    default:
      return {
        motes: powerRestored
          ? ['rgba(103, 232, 249, ', 'rgba(192, 132, 252, ', 'rgba(226, 232, 240, ']
          : ['rgba(251, 191, 36, ', 'rgba(192, 132, 252, ', 'rgba(148, 163, 184, '],
        spark: 'rgba(251, 191, 36, ',
      };
  }
}

export const AtmosphereCanvas: React.FC<AtmosphereCanvasProps> = ({
  themeKey,
  powerRestored,
  doorUnlocked,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const syncSize = () => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, rect.width);
      canvas.height = Math.max(180, rect.height);
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    const { motes: palette, spark: sparkColor } = getThemePalettes(themeKey, powerRestored);
    const upwardSpeed = themeKey === 'medieval' ? -0.34 : -0.14;

    const motes: DustMote[] = Array.from({ length: 58 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: upwardSpeed - Math.random() * 0.2,
      r: themeKey === 'medieval' ? 1.1 + Math.random() * 2.2 : 0.9 + Math.random() * 1.9,
      alpha: 0.16 + Math.random() * 0.42,
      color: palette[Math.floor(Math.random() * palette.length)],
      phase: Math.random() * Math.PI * 2,
    }));

    const sparks: Spark[] = [];
    let frame = 0;
    let lightningAlpha = 0;

    const render = () => {
      frame += 1;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (themeKey === 'horror' && !powerRestored) {
        if (lightningAlpha <= 0 && Math.random() < 0.0025) {
          lightningAlpha = 0.2;
        }
        if (lightningAlpha > 0) {
          ctx.fillStyle = `rgba(186, 230, 253, ${lightningAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          lightningAlpha = Math.max(0, lightningAlpha - 0.014);
        }
      }

      for (const m of motes) {
        m.x += m.vx + Math.sin(frame * 0.014 + m.phase) * 0.15;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;

        const pulse = 0.65 + 0.35 * Math.sin(frame * 0.03 + m.phase);
        const a = m.alpha * pulse;
        const col = doorUnlocked ? 'rgba(110, 231, 183, ' : m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `${col}${a.toFixed(3)})`;
        ctx.fill();
      }

      const sparkChance = !powerRestored ? 0.05 : themeKey === 'medieval' ? 0.03 : 0;
      if (sparkChance > 0 && Math.random() < sparkChance) {
        const originX =
          themeKey === 'space' ? w * 0.89 : themeKey === 'horror' ? w * 0.65 : w * 0.11;
        const originY = h * 0.56;
        const burst = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < burst; i++) {
          sparks.push({
            x: originX + (Math.random() - 0.5) * 20,
            y: originY + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 3.4,
            vy: -1.6 - Math.random() * 2.2,
            life: 0,
            maxLife: 18 + Math.random() * 16,
            color: sparkColor,
          });
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += themeKey === 'medieval' ? 0.04 : 0.16;
        s.life += 1;
        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        const ratio = 1 - s.life / s.maxLife;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 1.8, s.y - s.vy * 1.8);
        ctx.strokeStyle = `${s.color}${(ratio * 0.9).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', syncSize);
    };
  }, [themeKey, powerRestored, doorUnlocked]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full z-10" />;
};
