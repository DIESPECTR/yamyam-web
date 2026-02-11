import React from 'react';
import { Settings, ChevronRight, Plus, Coffee, UtensilsCrossed, Moon, Apple } from 'lucide-react';
import { CalorieProgressBar } from '../shared/CalorieProgressBar';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export const ScreenToday = ({ onAddFood, dailyCals, targetCals, meals, goal = 'lose', userName = 'Champ', onOpenSettings }) => {
  if (!targetCals) {
    return (
      <div className="flex flex-col h-full p-5 space-y-4 animate-pulse">
        <div className="h-8 w-32 bg-white/10 rounded-lg" />
        <div className="h-64 w-64 mx-auto bg-white/5 rounded-full" />
        <div className="h-16 w-full bg-white/5 rounded-2xl" />
        <div className="space-y-3">
          {[1,2,3,4].map(i => <div key={i} className="h-20 bg-white/5 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  const dayStr = today.toLocaleDateString('en-US', { weekday: 'long' });

  const mealTypes = [
    { id: 'Breakfast', label: 'Breakfast', icon: Coffee },
    { id: 'Lunch', label: 'Lunch', icon: UtensilsCrossed },
    { id: 'Dinner', label: 'Dinner', icon: Moon },
    { id: 'Snack', label: 'Snack', icon: Apple },
  ];

  const todayStr = today.toISOString().split('T')[0];
  const todayMeals = meals.filter(m => (m.date ? m.date.split('T')[0] : new Date(m.id).toISOString().split('T')[0]) === todayStr);

  const todayMacros = todayMeals.reduce((acc, m) => ({
    p: acc.p + (m.proteins || 0),
    f: acc.f + (m.fats || 0),
    c: acc.c + (m.carbs || 0),
  }), { p: 0, f: 0, c: 0 });

  return (
    <div className="flex flex-col h-full relative z-0">
      
      {/* ── Ambient Background Light (Refined Dark Glass) ── */}
      {/* Top Main Light - Subtle & Deep */}
      <div className="fixed top-[-20%] left-[-10%] right-[-10%] h-[600px] bg-[radial-gradient(circle_at_50%_40%,_rgba(255,255,255,0.08),_transparent_60%)] pointer-events-none -z-10 blur-[100px]" />
      
      {/* Middle/Bottom Glow - Very Faint */}
      <div className="fixed top-[40%] left-[10%] right-[10%] h-[400px] bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.03),_transparent_70%)] pointer-events-none -z-10 blur-[90px]" />
      
      {/* Bottom Fog - Smooth fade to black */}
      <div className="fixed bottom-0 left-0 right-0 h-[200px] bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none -z-10" />

      {/* ── Fixed Header ── */}
      <div className="flex items-center justify-between px-6 pt-6 pb-2 sticky top-0 z-50 bg-black/60 backdrop-blur-xl border-b border-white/5 transition-all duration-300">
        <div className="flex flex-col">
          <div className="flex items-center gap-1">
            <span className="text-[20px] font-black tracking-tighter text-white font-sans drop-shadow-glow">
              yamyam.
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest font-mono">{dayStr}, {dateStr}</span>
          </div>
        </div>
        <button
          onClick={onOpenSettings}
          className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-white transition-all hover:scale-105 active:scale-95 shadow-glass"
        >
          <Settings size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-32 pt-4 px-5 space-y-8">
        
        {/* ── Hero Section: Liquid Ring ── */}
        <div className="flex flex-col items-center relative animate-fade-in py-2">
          <CalorieProgressBar current={dailyCals} target={targetCals} goal={goal} />
        </div>

        {/* ── Macros Row ── */}
        <div className="grid grid-cols-3 gap-3 animate-slide-up relative z-10" style={{ animationDelay: '0.1s' }}>
          <MacroCard label="Protein" value={todayMacros.p} unit="g" />
          <MacroCard label="Fats" value={todayMacros.f} unit="g" />
          <MacroCard label="Carbs" value={todayMacros.c} unit="g" />
        </div>

        {/* ── Meal List ── */}
        <div className="space-y-4 animate-slide-up relative z-10" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-widest">Today's Meals</span>
            <span className="text-[10px] font-mono text-gray-600 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">{todayMeals.length}</span>
          </div>

          {mealTypes.map((meal, idx) => {
            const MealIcon = meal.icon;
            const mealItems = todayMeals.filter(m => m.type === meal.id);
            const mealCals = mealItems.reduce((sum, m) => sum + (m.calories || 0), 0);
            const hasFood = mealCals > 0;

            return (
              <Card
                key={meal.id}
                hoverEffect
                className={cn(
                  "p-0 overflow-hidden group transition-all duration-500",
                  hasFood ? "glass-panel" : "border border-white/5 bg-white/5"
                )}
              >
                <button
                  onClick={() => onAddFood(meal.id)}
                  className="w-full flex items-center gap-4 p-4 transition-all"
                >
                  {/* Icon */}
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-500 relative overflow-hidden",
                    hasFood 
                      ? "bg-white text-black border-white shadow-glow rotate-0" 
                      : "bg-white/5 text-gray-500 border-white/5 group-hover:border-white/20 group-hover:text-white group-hover:bg-white/10 group-hover:scale-105 rotate-0"
                  )}>
                    {hasFood && <div className="absolute inset-0 bg-gradient-to-tr from-gray-100 to-white opacity-100" />}
                    <MealIcon size={20} strokeWidth={hasFood ? 2 : 1.5} className="relative z-10" />
                  </div>

                  {/* Text Info */}
                  <div className="flex-1 flex flex-col items-start">
                    <span className={cn(
                      "text-[15px] font-bold tracking-tight transition-colors",
                      hasFood ? "text-white drop-shadow-md" : "text-gray-400 group-hover:text-gray-200"
                    )}>
                      {meal.label}
                    </span>
                    {hasFood ? (
                      <span className="text-[11px] text-gray-400 font-medium mt-0.5">
                        {mealItems.map(i => i.name).join(', ').slice(0, 25)}{mealItems.length > 1 ? '...' : ''}
                      </span>
                    ) : (
                      <span className="text-[11px] text-gray-600 font-medium mt-0.5 group-hover:text-gray-500 transition-colors">
                        Tap to log
                      </span>
                    )}
                  </div>

                  {/* Right Side: Calories or Plus */}
                  <div className="flex items-center">
                    {hasFood ? (
                      <div className="flex flex-col items-end">
                        <span className="text-[18px] font-black text-white tabular-nums tracking-tight leading-none text-glow-subtle">
                          {mealCals}
                        </span>
                        <span className="text-[9px] font-mono text-gray-500 mt-0.5">kcal</span>
                      </div>
                    ) : (
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-transparent group-hover:bg-white/5 text-gray-600 group-hover:text-white transition-all opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100">
                        <Plus size={18} />
                      </div>
                    )}
                  </div>
                </button>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ── Floating Add Button (Static Liquid - No Blink) ── */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none">
        <Button 
          variant="liquid" 
          onClick={() => onAddFood()}
          className="w-16 h-16 rounded-full pointer-events-auto shadow-[0_10px_40px_rgba(0,0,0,0.8)] border border-white/20 hover:scale-105 active:scale-95 transition-all duration-300 group"
        >
           <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <Plus size={32} strokeWidth={2.5} className="text-black drop-shadow-md relative z-10" />
        </Button>
      </div>
      
    </div>
  );
};

/** Macro Pill — Refined Dark Glass */
const MacroCard = ({ label, value, unit }) => (
  <div className="glass-panel flex flex-col items-center justify-center p-4 rounded-2xl border border-white/10 backdrop-blur-xl transition-transform hover:scale-[1.02]">
    <div className={`w-1 h-1 rounded-full mb-2 ${label === 'Protein' ? 'bg-white shadow-glow' : 'bg-white/20'}`} />
    <span className="text-[9px] uppercase tracking-widest text-gray-500 font-bold mb-0.5">{label}</span>
    <div className="flex items-baseline gap-0.5">
      <span className="text-lg font-black text-white tabular-nums text-glow-subtle">{value}</span>
      <span className="text-[9px] text-gray-600 font-mono">{unit}</span>
    </div>
  </div>
);
