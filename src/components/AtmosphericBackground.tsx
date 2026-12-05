import React from 'react';

export const AtmosphericBackground: React.FC = () => {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Deep abyssal base gradient */}
      <div className="absolute inset-0 bg-radial-abyss" />

      {/* Subtle architectural grid */}
      <div className="absolute inset-0 bg-cyber-grid opacity-60" />

      {/* Ambient volumetric light blooms */}
      <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-purple-600/15 blur-[130px] animate-pulse-slow" />
      <div className="absolute -right-24 bottom-1/4 h-[28rem] w-[28rem] rounded-full bg-cyan-500/12 blur-[140px] animate-pulse-slow" />
      <div className="absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-indigo-600/10 blur-[120px]" />

      {/* Vignette framing */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 45%, rgba(2, 4, 12, 0.85) 100%)',
        }}
      />
    </div>
  );
};
