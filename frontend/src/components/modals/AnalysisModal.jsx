import React, { useState, useEffect } from 'react';
import { Loader2, AlertCircle, Edit2, RefreshCw, Check, Info, Sparkles } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MacroDonut } from '../shared/MacroDonut';
import { cn } from '../../utils/cn';

const LOADER_MESSAGES = [
  { emoji: '📸', text: 'Scanning photo...' },
  { emoji: '🔍', text: 'Identifying foods...' },
  { emoji: '🧮', text: 'Counting calories...' },
  { emoji: '⚖️', text: 'Estimating portion...' },
  { emoji: '📊', text: 'Calculating macros...' },
  { emoji: '✨', text: 'Almost done!' },
];

const SmartLoader = () => {
  const [messageIndex, setMessageIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(prev => (prev + 1) % LOADER_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);
  
  const current = LOADER_MESSAGES[messageIndex];
  
  return (
    <div className="py-12 relative overflow-hidden">
      {/* Background Pulse */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
         <div className="w-64 h-64 bg-white/5 blur-3xl rounded-full animate-pulse" />
      </div>

      <div className="w-20 h-20 mx-auto mb-8 flex items-center justify-center relative z-10">
        <div className="absolute inset-0 bg-white/10 blur-xl rounded-full animate-ping" />
        <Loader2 className="w-16 h-16 text-white animate-spin drop-shadow-glow" />
      </div>
      
      <div className="h-20 flex flex-col items-center justify-center relative z-10">
        <div key={messageIndex} className="animate-in fade-in slide-in-from-bottom-2 duration-300 text-center">
          <span className="text-4xl mb-3 block drop-shadow-md">{current.emoji}</span>
          <h3 className="text-xl font-black tracking-tight text-white uppercase text-glow-subtle">
            {current.text}
          </h3>
        </div>
      </div>
      
      <div className="flex justify-center gap-2 mt-8">
        {LOADER_MESSAGES.map((_, i) => (
          <div 
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === messageIndex ? 'bg-white w-6 shadow-glow' : 'bg-white/10 w-2'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const ConfidenceBadge = ({ level }) => {
  const config = {
    'High': { color: 'bg-green-500/10 text-green-400 border-green-500/20 shadow-[0_0_10px_rgba(34,197,94,0.1)]', label: 'High Accuracy' },
    'Medium': { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.1)]', label: 'Medium Accuracy' },
    'Low': { color: 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]', label: 'Low Accuracy' }
  };
  const { color, label } = config[level] || config['Medium'];
  
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold border backdrop-blur-md ${color}`}>
      <Sparkles size={10} />
      {label}
    </div>
  );
};

export const AnalysisModal = ({ 
    isOpen, 
    onClose, 
    isAnalyzing, 
    error, 
    result, 
    userDesc, 
    setUserDesc, 
    onRetry, 
    onSwitchManual, 
    onCameraClick, 
    onSave, 
    setResult,
    userGrams,
    onRecalculate
}) => {
  const handleFeedback = () => {
    if (window.confirm('Report AI inaccuracy?')) {
      console.log('AI Feedback:', { 
        food_name: result.food_name,
        ai_values: { calories: result.calories, proteins: result.proteins, fats: result.fats, carbs: result.carbs }
      });
      alert("Thanks for the feedback! We'll improve the AI.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-6 text-center space-y-6">
        {isAnalyzing && <SmartLoader />}

        {error && (
          <div className="py-8">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Error</h3>
            <p className="text-gray-400 text-sm mb-6 max-w-[200px] mx-auto">{error}</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={onClose}>Back</Button>
              <Button onClick={onRetry} variant="danger" className="w-full">Retry</Button>
            </div>
          </div>
        )}

        {result && !isAnalyzing && (
          <>
            <div className="text-left space-y-5">
              
              {!result.is_food ? (
                <div className="space-y-5">
                  <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl text-center backdrop-blur-md shadow-[0_0_20px_rgba(239,68,68,0.1)]">
                    <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
                    <h4 className="font-black text-white uppercase text-lg tracking-wide">Not food?</h4>
                    <p className="text-xs text-red-300 mt-2 font-medium">{result.analysis}</p>
                  </div>
                  
                  <div className="space-y-3">
                    <Input 
                      label="What is it actually?" 
                      placeholder="e.g. Yogurt" 
                      value={userDesc} 
                      onChange={setUserDesc} 
                    />
                    <Button onClick={onRetry} variant="liquid" className="w-full font-bold">
                      <Loader2 size={18} className="mr-2" />
                      Try Again
                    </Button>
                    <div className="grid grid-cols-2 gap-3">
                      <Button variant="secondary" onClick={onSwitchManual}>Enter Manually</Button>
                      <Button variant="ghost" onClick={onCameraClick}>Retake Photo</Button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* AI Disclaimer */}
                  <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex items-center gap-3 mb-2 backdrop-blur-md">
                    <Info size={16} className="text-gray-400 flex-shrink-0" />
                    <p className="text-[10px] text-gray-400 text-left font-medium leading-tight">
                      AI estimates. Tap any value to edit.
                    </p>
                  </div>

                  {result.confidence && (
                    <div className="flex justify-center mb-2">
                      <ConfidenceBadge level={result.confidence} />
                    </div>
                  )}

                  {/* Result Donut - Glass Container */}
                  <div className="flex justify-center mb-6 scale-90 relative">
                     <div className="absolute inset-0 bg-white/5 blur-2xl rounded-full scale-110 pointer-events-none" />
                     <MacroDonut 
                      proteins={result.proteins || 0} 
                      fats={result.fats || 0} 
                      carbs={result.carbs || 0} 
                      currentCals={result.calories || 0} 
                      size={200} 
                      showTarget={false} 
                    />
                  </div>

                  <div className="space-y-4">
                    {/* Food Name */}
                    <div className="group">
                      <span className="text-[10px] text-gray-500 font-mono font-bold uppercase tracking-widest ml-1 mb-1 block">Food Name</span>
                      <div className="flex items-center gap-3 relative">
                        <input 
                          className="text-2xl font-black bg-transparent border-b border-white/10 focus:border-white outline-none w-full text-white py-2 transition-all placeholder:text-gray-700 text-glow-subtle"
                          value={result.food_name}
                          onChange={(e) => setResult({...result, food_name: e.target.value})}
                        />
                        <Edit2 size={16} className="text-gray-600 absolute right-0 pointer-events-none" />
                      </div>
                      <button 
                        onClick={() => onRecalculate(result.food_name)}
                        className="text-[10px] text-gray-500 hover:text-white underline mt-2 flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCw size={10} />
                        Wrong dish? Recalculate macros
                      </button>
                    </div>
                    
                    {/* Portion */}
                    {result.estimated_weight_grams && (
                      <div className="glass-panel p-3 rounded-xl flex items-center justify-between group hover:bg-white/5 transition-colors">
                        <span className="text-[11px] text-gray-400 font-mono font-bold uppercase tracking-wider">Portion Size</span>
                        <div className="flex items-baseline gap-1">
                           <span className="font-black text-white text-lg">{result.estimated_weight_grams}</span>
                           <span className="text-gray-500 text-xs font-bold">g</span>
                        </div>
                      </div>
                    )}

                    {/* Calories */}
                    <div className="flex items-center justify-between glass-panel p-4 rounded-2xl border border-white/10 bg-white/5">
                      <span className="text-xs text-gray-400 font-mono font-bold uppercase tracking-widest">Calories</span>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number"
                          className="text-2xl font-black text-white bg-transparent border-b border-transparent focus:border-white outline-none w-24 text-right transition-all text-glow-subtle"
                          value={result.calories || 0}
                          onChange={(e) => setResult({...result, calories: parseInt(e.target.value) || 0})}
                        />
                        <span className="text-gray-500 text-xs font-mono font-bold uppercase">kcal</span>
                      </div>
                    </div>

                    {/* Macros Grid */}
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { key: 'proteins', label: 'Protein', color: 'text-white' },
                        { key: 'fats', label: 'Fats', color: 'text-gray-300' },
                        { key: 'carbs', label: 'Carbs', color: 'text-gray-500' }
                      ].map(m => (
                        <div key={m.key} className="glass-panel p-3 rounded-xl border border-white/5 bg-white/5 text-center hover:bg-white/10 transition-colors">
                          <span className={`text-[9px] font-mono font-bold uppercase block mb-1 tracking-wider text-gray-500`}>{m.label}</span>
                          <div className="flex items-baseline justify-center gap-0.5">
                            <input 
                              type="number"
                              className={`text-lg font-black bg-transparent border-b border-transparent focus:border-white/50 outline-none w-12 text-center transition-all ${m.color}`}
                              value={result[m.key] || 0}
                              onChange={(e) => setResult({...result, [m.key]: parseInt(e.target.value) || 0})}
                            />
                            <span className="text-gray-600 text-[9px] font-mono">g</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* AI Comment */}
                    <div className="glass-panel p-4 rounded-2xl border border-white/5 bg-white/5">
                      <p className="text-gray-400 text-xs leading-relaxed font-medium">💡 {result.analysis}</p>
                      {result.alternative && (
                        <p className="text-gray-300 text-xs mt-3 border-t border-white/5 pt-2">🔄 {result.alternative}</p>
                      )}
                    </div>

                    {/* Feedback */}
                    <button 
                      onClick={handleFeedback}
                      className="w-full text-center text-[10px] text-gray-600 hover:text-white py-2 transition-colors font-mono tracking-wider uppercase"
                    >
                      Report Inaccuracy
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="pt-2 flex gap-3">
              <Button variant="ghost" onClick={onClose} className="flex-1">Cancel</Button>
              <Button variant="liquid" onClick={onSave} className="flex-1 gap-2 font-bold uppercase tracking-wider">
                <Check size={18} />
                Save Meal
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
