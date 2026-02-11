import React from 'react';
import { Scale, Check } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export const WeighInModal = ({ isOpen, onClose, onSubmit, result, weight, setWeight }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 text-center space-y-6">
        {!result ? (
          <>
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto text-white border border-white/10 shadow-glow relative">
               <div className="absolute inset-0 bg-white/10 blur-xl rounded-full" />
               <Scale size={28} className="relative z-10" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black uppercase tracking-tight text-white drop-shadow-glow">Check-in</h3>
              <p className="text-gray-400 text-sm font-medium">It's been a week. Let's check your progress.</p>
            </div>
            
            <div className="glass-panel p-6 rounded-3xl border border-white/10">
              <label className="text-[10px] text-gray-500 uppercase font-mono font-bold tracking-widest block mb-4 text-glow-subtle">Your Current Weight</label>
              <div className="flex items-baseline justify-center gap-2">
                <input 
                  type="number" 
                  value={weight}
                  onChange={e => setWeight(e.target.value)}
                  className="bg-transparent text-center text-6xl font-black text-white outline-none w-40 border-b border-white/10 focus:border-white transition-all placeholder-white/10 text-glow-subtle"
                  autoFocus
                  placeholder="0.0"
                />
                <span className="text-lg font-bold text-gray-500 uppercase tracking-wider">kg</span>
              </div>
            </div>
            
            <div className="space-y-3 pt-2">
              <Button onClick={onSubmit} variant="liquid" className="w-full py-4 text-lg uppercase font-bold tracking-wider">
                Update Weight
              </Button>
              <Button variant="ghost" onClick={onClose} className="text-xs text-gray-500 hover:text-white tracking-widest uppercase">
                Remind Me Later
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto text-green-400 border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
              <Check size={36} strokeWidth={3} />
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black uppercase tracking-tight text-white text-glow-subtle">Done!</h3>
              <p className="text-gray-400 text-sm font-medium">
                {parseFloat(result.diff) < 0 
                  ? `You lost ${Math.abs(result.diff)} kg! Great job!` 
                  : parseFloat(result.diff) > 0
                    ? `Gained ${result.diff} kg. On track!`
                    : `Weight is stable. Keep it up!`}
              </p>
            </div>
            
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <span className="text-gray-500 text-[10px] uppercase font-mono font-bold tracking-widest">Old Target</span>
                <span className="text-gray-500 font-bold line-through font-mono">{result.old_target} kcal</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white text-xs uppercase font-black tracking-widest">New Target</span>
                <span className="text-3xl font-black text-white text-glow-subtle">{result.new_target} <span className="text-xs font-mono text-gray-500 font-bold align-middle">kcal</span></span>
              </div>
            </div>

            <Button onClick={onClose} variant="liquid" className="w-full py-4 mt-4 text-lg font-bold uppercase tracking-wider">
              Let's Go
            </Button>
          </>
        )}
      </div>
    </Modal>
  );
};
