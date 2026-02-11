import React, { useState, useRef } from 'react';
import { Camera, Image, Keyboard, X, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { triggerHaptic } from '../../utils/haptics';
import { cn } from '../../utils/cn';

export const PreUploadModal = ({ isOpen, onClose, onPhotoCapture, onManualEntry, mealType }) => {
  const [mode, setMode] = useState('choose');
  const [manualData, setManualData] = useState({ name: '', calories: '', proteins: '', fats: '', carbs: '' });
  const [isCapturing, setIsCapturing] = useState(false);
  const fileInputRef = useRef(null);

  const handleCapture = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCapturing(true);
    triggerHaptic();
    try {
      await onPhotoCapture(file);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleManualSave = () => {
    triggerHaptic();
    onManualEntry({
      name: manualData.name || 'Manual entry',
      calories: parseInt(manualData.calories) || 0,
      proteins: parseInt(manualData.proteins) || 0,
      fats: parseInt(manualData.fats) || 0,
      carbs: parseInt(manualData.carbs) || 0,
      type: mealType
    });
    setManualData({ name: '', calories: '', proteins: '', fats: '', carbs: '' });
    setMode('choose');
  };

  const handleClose = () => {
    setMode('choose');
    setManualData({ name: '', calories: '', proteins: '', fats: '', carbs: '' });
    onClose();
  };

  if (isCapturing) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose}>
        <div className="p-12 text-center space-y-6 flex flex-col items-center">
          <div className="relative">
             <div className="absolute inset-0 bg-white/20 blur-xl rounded-full animate-pulse" />
             <Loader2 className="relative z-10 w-12 h-12 text-white animate-spin" />
          </div>
          <p className="text-sm text-gray-300 font-bold tracking-wider uppercase text-glow-subtle">Processing photo...</p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <div className="p-6 space-y-6">
        <input 
          ref={fileInputRef}
          type="file" 
          accept="image/*" 
          capture="environment" 
          className="hidden" 
          onChange={handleCapture}
        />

        {mode === 'choose' && (
          <>
            <div className="text-center space-y-2 mb-2">
              <h3 className="text-2xl font-black uppercase tracking-tight text-white drop-shadow-glow">
                Add {mealType || 'Food'}
              </h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">Choose method</p>
            </div>

            <div className="space-y-3">
              {/* Camera */}
              <button
                onClick={() => { triggerHaptic(); fileInputRef.current?.click(); }}
                className="w-full flex items-center gap-5 p-5 bg-white text-black rounded-2xl shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-300 opacity-100" />
                <div className="relative z-10 w-12 h-12 bg-black/5 rounded-xl flex items-center justify-center">
                  <Camera size={24} strokeWidth={2} />
                </div>
                <div className="text-left relative z-10">
                  <div className="font-black text-lg tracking-tight">Take Photo</div>
                  <div className="text-[11px] font-medium text-black/60">AI will analyze your meal</div>
                </div>
              </button>

              {/* Gallery */}
              <button
                onClick={() => {
                  triggerHaptic();
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = handleCapture;
                  input.click();
                }}
                className="w-full flex items-center gap-5 p-5 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-white/10 active:scale-[0.98] transition-all group backdrop-blur-md"
              >
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 group-hover:border-white/20 transition-colors">
                  <Image size={24} className="text-gray-300 group-hover:text-white transition-colors" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-lg tracking-tight group-hover:text-glow-subtle transition-all">From Gallery</div>
                  <div className="text-[11px] font-medium text-gray-500 group-hover:text-gray-400">Pick an existing photo</div>
                </div>
              </button>

              {/* Manual */}
              <button
                onClick={() => { triggerHaptic(); setMode('manual'); }}
                className="w-full flex items-center gap-5 p-5 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-white/10 active:scale-[0.98] transition-all group backdrop-blur-md"
              >
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5 group-hover:border-white/20 transition-colors">
                  <Keyboard size={24} className="text-gray-300 group-hover:text-white transition-colors" />
                </div>
                <div className="text-left">
                  <div className="font-bold text-lg tracking-tight group-hover:text-glow-subtle transition-all">Enter Manually</div>
                  <div className="text-[11px] font-medium text-gray-500 group-hover:text-gray-400">Type calories & macros</div>
                </div>
              </button>
            </div>
          </>
        )}

        {mode === 'manual' && (
          <>
            <div className="text-center space-y-2 mb-4">
              <h3 className="text-2xl font-black uppercase tracking-tight text-white drop-shadow-glow">Manual Entry</h3>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">{mealType}</p>
            </div>

            <div className="space-y-4">
              <Input label="Food Name" value={manualData.name} onChange={v => setManualData({...manualData, name: v})} placeholder="e.g. Chicken breast" />
              <Input label="Calories (kcal)" value={manualData.calories} onChange={v => setManualData({...manualData, calories: v})} type="number" />
              <div className="grid grid-cols-3 gap-3">
                <Input label="Protein (g)" value={manualData.proteins} onChange={v => setManualData({...manualData, proteins: v})} type="number" />
                <Input label="Fats (g)" value={manualData.fats} onChange={v => setManualData({...manualData, fats: v})} type="number" />
                <Input label="Carbs (g)" value={manualData.carbs} onChange={v => setManualData({...manualData, carbs: v})} type="number" />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button variant="ghost" onClick={() => setMode('choose')} className="flex-1">Back</Button>
              <Button onClick={handleManualSave} variant="liquid" className="flex-1 font-bold uppercase tracking-wider">Save</Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
