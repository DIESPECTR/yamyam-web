import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

export const ScreenCalendar = ({ meals }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPad = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
    
    const days = [];
    for (let i = 0; i < startPad; i++) days.push(null);
    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayMeals = meals.filter(m => {
        const mealDate = m.date ? m.date.split('T')[0] : new Date(m.id).toISOString().split('T')[0];
        return mealDate === dateStr;
      });
      const cals = dayMeals.reduce((acc, curr) => acc + (curr.calories || 0), 0);
      days.push({ day: d, date: dateStr, cals, mealCount: dayMeals.length });
    }
    return days;
  }, [currentMonth, meals]);

  const today = new Date().toISOString().split('T')[0];
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  // Stats
  const daysWithMeals = monthData.filter(d => d && d.mealCount > 0).length;
  const totalCals = monthData.filter(d => d).reduce((acc, d) => acc + (d?.cals || 0), 0);
  const avgCals = daysWithMeals > 0 ? Math.round(totalCals / daysWithMeals) : 0;

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24 no-scrollbar">
      {/* Header */}
      <div className="px-6 pt-6 pb-2">
        <h2 className="text-3xl font-black tracking-[-0.04em] text-white uppercase drop-shadow-md">History</h2>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between px-6 py-3">
        <button onClick={prevMonth} className="p-2 rounded-full hover:bg-white/10 transition-colors active:scale-95 border border-transparent hover:border-white/10 text-white">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <div className="text-lg font-black text-white uppercase tracking-wide">
            {monthNames[currentMonth.getMonth()]}
          </div>
          <div className="text-[10px] font-mono text-gray-500 tracking-widest">
            {currentMonth.getFullYear()}
          </div>
        </div>
        <button onClick={nextMonth} className="p-2 rounded-full hover:bg-white/10 transition-colors active:scale-95 border border-transparent hover:border-white/10 text-white">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 gap-1 px-4 mt-2">
        {dayNames.map(d => (
          <div key={d} className="text-center text-[10px] font-mono font-bold text-gray-600 uppercase py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5 px-4 mt-1">
        {monthData.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;
          
          const isToday = day.date === today;
          const hasData = day.mealCount > 0;
          
          // Intensity: Dark Mode Style
          // 1: Subtle glass
          // 2: White glass
          // 3: Full White Glow
          let intensity = 0;
          if (day.cals > 0) intensity = 1;
          if (day.cals > 1000) intensity = 2;
          if (day.cals > 1800) intensity = 3;

          return (
            <div
              key={day.date}
              className={cn(
                "aspect-square rounded-xl flex flex-col items-center justify-center relative transition-all duration-300 border border-transparent",
                isToday && "border-white/40 shadow-[0_0_10px_rgba(255,255,255,0.2)] bg-white/5",
                hasData && intensity === 1 && "bg-white/5 border-white/5",
                hasData && intensity === 2 && "bg-white/10 border-white/10 shadow-[0_0_5px_rgba(255,255,255,0.05)]",
                hasData && intensity === 3 && "bg-white/20 border-white/20 shadow-[0_0_10px_rgba(255,255,255,0.1)]",
                !hasData && "opacity-40"
              )}
            >
              <span className={cn(
                "text-xs font-bold",
                hasData && intensity >= 2 ? "text-white" : "text-gray-400",
                isToday && "text-white"
              )}>
                {day.day}
              </span>
              {hasData && (
                <span className={cn(
                  "text-[7px] font-mono font-bold mt-0.5",
                  intensity >= 3 ? "text-white/90" : "text-gray-500"
                )}>
                  {Math.round(day.cals/100)}k
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Monthly Stats */}
      <div className="px-5 mt-8 space-y-2">
        <div className="glass-panel rounded-2xl p-5 border border-white/10">
          <div className="text-[10px] text-gray-500 uppercase tracking-wider font-mono font-bold mb-4">Monthly Summary</div>
          <div className="grid grid-cols-3 gap-4 divide-x divide-white/10">
            <div className="text-center">
              <div className="text-2xl font-black text-white">{daysWithMeals}</div>
              <div className="text-[9px] text-gray-500 font-mono uppercase mt-1">days tracked</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-white">{avgCals}</div>
              <div className="text-[9px] text-gray-500 font-mono uppercase mt-1">avg kcal</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-white">{(totalCals/1000).toFixed(1)}k</div>
              <div className="text-[9px] text-gray-500 font-mono uppercase mt-1">total kcal</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
