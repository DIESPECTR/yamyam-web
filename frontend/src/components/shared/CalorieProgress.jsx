import React from 'react';
import { cn } from '../../utils/cn';

export const CalorieProgress = ({ current, target, goal = 'lose', size = 200 }) => {
  const percentage = Math.min((current / target) * 100, 150);
  const radius = (size - 24) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;
  
  // Clean color logic
  let progressColor = '#8B5CF6'; // purple default
  let isOver = false;
  
  if (goal === 'lose') {
    if (percentage > 100) {
      progressColor = '#EF4444'; // red
      isOver = true;
    } else if (percentage > 85) {
      progressColor = '#F59E0B'; // amber warning
    } else {
      progressColor = '#8B5CF6'; // purple — on track
    }
  } else if (goal === 'gain') {
    if (percentage < 80) {
      progressColor = '#F59E0B';
    } else {
      progressColor = '#22C55E';
    }
  }

  const remaining = target - current;
  const remainingText = remaining > 0 
    ? `${remaining} left` 
    : `${Math.abs(remaining)} over`;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="6"
        />
        
        {/* Progress circle with gradient */}
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isOver ? '#EF4444' : '#8B5CF6'} />
            <stop offset="100%" stopColor={isOver ? '#EF4444' : '#EC4899'} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#progressGradient)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className={cn(
          "text-[52px] font-black tracking-[-0.04em] leading-none transition-colors duration-500",
          isOver ? "text-red-500" : "text-black"
        )}>
          {current}
        </div>
        <div className="text-[10px] text-gray-400 font-mono font-medium uppercase tracking-[0.15em] mt-2">
          of {target} kcal
        </div>
        <div className={cn(
          "text-[10px] font-mono font-medium mt-1.5 px-2.5 py-0.5 rounded-full",
          remaining > 0 ? "text-gray-500 bg-gray-100" : "text-red-500 bg-red-50"
        )}>
          {remainingText}
        </div>
      </div>
    </div>
  );
};
