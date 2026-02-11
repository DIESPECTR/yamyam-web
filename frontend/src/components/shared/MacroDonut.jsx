import React from 'react';
import { cn } from '../../utils/cn';

export const MacroDonut = ({ proteins = 0, fats = 0, carbs = 0, currentCals, targetCals, size = 280, showTarget = true, userWeight = null, goal = 'lose' }) => {
  const p = proteins || 0;
  const f = fats || 0;
  const c = carbs || 0;
  
  const total = p + f + c;
  const pPct = total > 0 ? (p / total) * 100 : 0;
  const fPct = total > 0 ? (f / total) * 100 : 0;
  const cPct = total > 0 ? (c / total) * 100 : 0;

  const strokeWidth = size * 0.07;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const pOffset = circumference - (circumference * pPct) / 100;
  const fOffset = circumference - (circumference * fPct) / 100;
  const cOffset = circumference - (circumference * cPct) / 100;

  const fRot = -90 + (pPct * 3.6);
  const cRot = fRot + (fPct * 3.6);

  const Segment = ({ color, offset, rot, id }) => (
    <svg width={size} height={size} className="absolute inset-0" style={{ transform: `rotate(${rot}deg)` }}>
      <circle
        cx={center} cy={center} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      
      {/* Background Glow */}
      <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full scale-75 pointer-events-none" />

      {/* Empty track */}
      <svg width={size} height={size} className="absolute inset-0">
        <circle
          cx={center} cy={center} r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />
      </svg>

      {/* Segments - Monochrome Palette */}
      {total > 0 && (
        <>
          <Segment color="#FFFFFF" offset={pOffset} rot={-90} id="P" />  {/* Protein - Pure White */}
          <Segment color="#A1A1AA" offset={fOffset} rot={fRot} id="F" /> {/* Fat - Light Gray */}
          <Segment color="#52525B" offset={cOffset} rot={cRot} id="C" /> {/* Carbs - Dark Gray */}
        </>
      )}
      
      {/* Inner Info */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
        <div className={cn("font-black tracking-[-0.04em] text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]", size < 200 ? "text-3xl" : "text-5xl")}>
          {currentCals}
        </div>
        {showTarget && (
          <div className="text-[10px] font-mono font-medium uppercase tracking-[0.15em] text-gray-500 mt-1">
            of {targetCals}
          </div>
        )}
        
        {/* Macro Stats */}
        <div className={cn("flex gap-4", size < 200 ? "mt-2 scale-75" : "mt-4")}>
          <div className="text-center">
            <div className="w-1.5 h-1.5 rounded-full bg-white mb-1 mx-auto shadow-glow" />
            <span className="text-[11px] text-white font-black">{p}g</span>
            <span className="text-[8px] text-gray-500 font-mono font-bold block tracking-wider">PRO</span>
          </div>
          <div className="text-center">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-400 mb-1 mx-auto" />
            <span className="text-[11px] text-gray-300 font-black">{f}g</span>
            <span className="text-[8px] text-gray-500 font-mono font-bold block tracking-wider">FAT</span>
          </div>
          <div className="text-center">
            <div className="w-1.5 h-1.5 rounded-full bg-gray-600 mb-1 mx-auto" />
            <span className="text-[11px] text-gray-400 font-black">{c}g</span>
            <span className="text-[8px] text-gray-500 font-mono font-bold block tracking-wider">CARB</span>
          </div>
        </div>
      </div>
    </div>
  );
};
