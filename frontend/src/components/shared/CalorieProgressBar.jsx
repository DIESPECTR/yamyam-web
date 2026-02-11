import React, { useEffect, useState } from 'react';
import { cn } from '../../utils/cn';

/**
 * CalorieProgressBar — "Dark Glass Mercury" Edition
 * 
 * Features:
 * - Thick Glass Tube aesthetic
 * - Mercury/Silver fill
 * - Deep contrast
 */
export const CalorieProgressBar = ({ current, target, goal = 'lose' }) => {
  const percentage = Math.min((current / target) * 100, 100);
  const remaining = target - current;
  const isOver = remaining < 0;

  /* ── Animation State ── */
  const [displayNum, setDisplayNum] = useState(0);
  const [ringReady, setRingReady] = useState(false);

  useEffect(() => {
    if (current === 0) { setDisplayNum(0); return; }
    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayNum(Math.round(eased * current));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [current]);

  useEffect(() => {
    const t = setTimeout(() => setRingReady(true), 300);
    return () => clearTimeout(t);
  }, []);

  /* ── SVG Config ── */
  const vb = 400; 
  const r = 140;  
  const sw = 22;  // Slightly thinner for elegance
  const C = 2 * Math.PI * r;
  const dash = ringReady ? C - (percentage / 100) * C : C;

  /* ── Tip Position ── */
  const tipAngle = ((percentage / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = vb / 2 + r * Math.cos(tipAngle);
  const tipY = vb / 2 + r * Math.sin(tipAngle);

  return (
    <div className="flex flex-col items-center w-full pt-8 pb-4 relative z-10">
      
      {/* ── Ambient Core Glow (Subtle) ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-white/5 rounded-full blur-[80px] pointer-events-none opacity-40" />

      {/* ── Ring Container ── */}
      <div className="relative w-[85%] max-w-[340px] aspect-square">
        <svg
          viewBox={`0 0 ${vb} ${vb}`}
          className="w-full h-full -rotate-90 overflow-visible"
        >
          <defs>
            {/* Liquid Mercury Gradient - Cleaner Silver */}
            <linearGradient id="liquid-tube-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#D4D4D8" />
              <stop offset="100%" stopColor="#A1A1AA" />
            </linearGradient>

            {/* Dark Track Gradient (Recessed) */}
            <linearGradient id="track-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.05)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.2)" />
            </linearGradient>
            
            <filter id="glow-soft" x="-50%" y="-50%" width="200%" height="200%">
               <feGaussianBlur stdDeviation="4" result="blur" />
               <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* ── Track Ring (Deep Dark Glass) ── */}
          <circle
            cx={vb / 2} cy={vb / 2} r={r}
            fill="none"
            stroke="url(#track-grad)"
            strokeWidth={sw}
            className="drop-shadow-sm"
          />

          {/* ── Progress Ring (Mercury) ── */}
          <circle
            cx={vb / 2} cy={vb / 2} r={r}
            fill="none"
            stroke="url(#liquid-tube-grad)"
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={dash}
            className="transition-[stroke-dashoffset] duration-[1.5s] ease-[cubic-bezier(0.22,1,0.36,1)] drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]"
          />

          {/* ── Highlight Overlay ── */}
          <circle
             cx={vb / 2} cy={vb / 2} r={r}
             fill="none"
             stroke="white"
             strokeWidth={2}
             strokeDasharray={C}
             strokeDashoffset={dash}
             strokeLinecap="round"
             className="transition-[stroke-dashoffset] duration-[1.5s] ease-[cubic-bezier(0.22,1,0.36,1)] opacity-40 blur-[1px]"
          />

          {/* ── Glowing Droplet Tip ── */}
          {percentage > 2 && ringReady && (
            <circle
              cx={tipX} cy={tipY}
              r={sw / 1.8}
              fill="white"
              className="transition-all duration-[1.5s] ease-[cubic-bezier(0.22,1,0.36,1)] drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]"
            />
          )}
        </svg>

        {/* ── Center Content (Floating) ── */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {/* Subtle Lens Behind Text */}
          <div className="absolute inset-[25%] rounded-full bg-black/40 backdrop-blur-sm -z-10 border border-white/5 shadow-inner" />
          
          <span
            className="text-[clamp(56px,18vw,80px)] font-black tracking-tighter leading-none text-white drop-shadow-glow"
            style={{ fontFamily: "'Inter', sans-serif" }}
          >
            {displayNum}
          </span>
          <span className="text-[11px] uppercase tracking-[0.25em] text-gray-500 mt-3 font-bold">
            kcal left
          </span>
        </div>
      </div>
      
      {/* ── Status Pill ── */}
      <div className={cn(
        "mt-6 px-6 py-2.5 rounded-full border backdrop-blur-xl transition-all duration-500",
        isOver 
          ? "bg-red-500/10 border-red-500/20 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.1)]"
          : "bg-white/5 border-white/5 text-gray-400 shadow-glass"
      )}>
        <span className="font-mono text-[10px] uppercase font-bold tracking-widest">
          {isOver ? `Over limit: ${Math.abs(remaining)}` : `Daily Target: ${target}`}
        </span>
      </div>
    </div>
  );
};
