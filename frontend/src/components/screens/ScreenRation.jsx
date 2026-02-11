import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { MacroDonut } from '../shared/MacroDonut';
import { Card } from '../ui/Card';

export const ScreenRation = ({ meals, dailyCals, targetCals, onMealClick, userWeight = 70, goal = 'lose', proteinGoal = 'normal' }) => {
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = meals.filter(m => {
    const mealDate = m.date ? m.date.split('T')[0] : new Date(m.id).toISOString().split('T')[0];
    return mealDate === today;
  });

  const dailyProteins = todayMeals.reduce((acc, curr) => acc + (curr.proteins || 0), 0);
  const dailyFats = todayMeals.reduce((acc, curr) => acc + (curr.fats || 0), 0);
  const dailyCarbs = todayMeals.reduce((acc, curr) => acc + (curr.carbs || 0), 0);

  const proteinMultiplier = proteinGoal === 'gain' ? 2 : proteinGoal === 'active' ? 1.6 : 1;
  const proteinTarget = Math.round(userWeight * proteinMultiplier);
  const fatTarget = Math.round((targetCals * 0.25) / 9);
  const carbTarget = Math.round((targetCals - (proteinTarget * 4) - (fatTarget * 9)) / 4);
  
  const macros = [
    { label: 'Protein', current: dailyProteins, target: proteinTarget, color: 'text-white', barColor: 'bg-white', hint: `${proteinMultiplier}g/kg` },
    { label: 'Fats', current: dailyFats, target: fatTarget, color: 'text-gray-300', barColor: 'bg-gray-400', hint: '25%' },
    { label: 'Carbs', current: dailyCarbs, target: carbTarget, color: 'text-gray-500', barColor: 'bg-gray-600', hint: 'Rem.' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto pb-24 no-scrollbar">
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <h2 className="text-3xl font-black tracking-[-0.04em] text-white uppercase drop-shadow-md">Nutrition</h2>
      </div>
      
      {/* Macro Donut */}
      <div className="flex justify-center -mt-4 mb-4 scale-90 relative z-10">
        <MacroDonut 
          proteins={dailyProteins} 
          fats={dailyFats} 
          carbs={dailyCarbs} 
          currentCals={dailyCals} 
          targetCals={targetCals}
          userWeight={userWeight}
          goal={goal}
        />
      </div>

      {/* Macro Progress Cards */}
      <div className="grid grid-cols-3 gap-2 px-6">
        {macros.map(m => {
          const pct = m.target > 0 ? Math.min((m.current / m.target) * 100, 100) : 0;
          return (
            <Card key={m.label} className="p-3 border-white/5 bg-white/5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 mb-2">
                <div className={`w-1.5 h-1.5 rounded-full ${m.barColor}`} />
                <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">{m.label}</span>
              </div>
              <div className="text-lg font-black text-white">{m.current}<span className="text-xs text-gray-500">/{m.target}</span></div>
              <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${m.barColor} shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Meals List */}
      <div className="px-5 mt-6 space-y-3">
        {todayMeals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center opacity-50">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <UtensilsCrossed className="w-8 h-8 text-gray-500" />
            </div>
            <p className="text-sm font-bold text-gray-400">Nothing logged yet</p>
          </div>
        ) : (
          todayMeals.map(meal => (
            <button 
              key={meal.id} 
              onClick={() => onMealClick(meal)}
              className="w-full text-left"
            >
              <Card hoverEffect className="p-0 overflow-hidden flex flex-row min-h-[4.5rem] items-center group border-white/5 bg-white/5">
                <div className="w-14 h-full bg-white/5 flex items-center justify-center text-gray-400 shrink-0 border-r border-white/5 group-hover:bg-white/10 transition-colors">
                  <UtensilsCrossed size={18} strokeWidth={1.5} />
                </div>
                <div className="p-4 flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-gray-400 uppercase font-mono font-bold tracking-wider">
                      {meal.type}
                    </span>
                    <span className="text-white text-xs font-black">{meal.calories} kcal</span>
                  </div>
                  <div className="font-bold text-sm text-white leading-tight truncate group-hover:text-glow-subtle transition-all">{meal.name}</div>
                  <div className="text-gray-500 text-[10px] mt-1 truncate font-mono">
                    P: {meal.proteins || 0} • F: {meal.fats || 0} • C: {meal.carbs || 0}
                  </div>
                </div>
              </Card>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
