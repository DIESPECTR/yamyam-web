import React from 'react';

export const GraphSVG = ({ meals, dailyCals, targetCals, goal = 'lose' }) => {
  // Get last 7 days data
  const data = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    
    const dayCals = meals
      .filter(m => (m.date ? m.date.split('T')[0] : new Date(m.id).toISOString().split('T')[0]) === dateStr)
      .reduce((acc, curr) => acc + (curr.calories || 0), 0);
      
    return dayCals;
  });

  const maxVal = Math.max(...data, targetCals * 1.2); 
  const height = 50;
  const width = 100;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((val / maxVal) * height);
    return `${x},${y}`;
  }).join(' ');
  
  const targetY = height - ((targetCals / maxVal) * height);
  const areaPath = `M0,${height} ${points.split(' ').map((p) => `L${p}`).join(' ')} L${width},${height} Z`;
  const linePath = `M${points.split(' ').map((p, i) => i === 0 ? p : `L${p}`).join(' ')}`;

  return (
    <div className="relative w-full h-full">
      {/* Target Line */}
      <div 
        className="absolute left-0 right-0 border-t border-dashed border-gray-300" 
        style={{ top: `${(targetY/height)*100}%` }}
      >
        <div className="absolute right-1 -top-3 text-[8px] text-gray-400 font-mono font-bold">
          {targetCals}
        </div>
      </div>
      
      <svg className="w-full h-full text-purple-500" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="graphGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.15"/>
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0"/>
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#graphGradient)" />
        <path d={linePath} fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};
