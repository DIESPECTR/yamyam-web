import React, { useEffect, useState } from 'react';
import { Check, X, AlertCircle, Info } from 'lucide-react';
import { cn } from '../../utils/cn';

const ICONS = {
  success: Check,
  error: AlertCircle,
  info: Info,
};

const COLORS = {
  success: 'bg-white border-gray-200 text-black',
  error: 'bg-white border-red-200 text-red-600',
  info: 'bg-white border-gray-200 text-black',
};

const ICON_BG = {
  success: 'bg-black text-white',
  error: 'bg-red-500 text-white',
  info: 'bg-gray-200 text-black',
};

export const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [isLeaving, setIsLeaving] = useState(false);
  
  const Icon = ICONS[type] || Check;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLeaving(true);
      setTimeout(() => {
        setIsVisible(false);
        onClose?.();
      }, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div 
      className={cn(
        "fixed bottom-24 left-4 right-4 z-[200] flex items-center gap-3 p-4 rounded-xl border shadow-lg transition-all duration-300",
        COLORS[type],
        isLeaving ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0 animate-in slide-in-from-bottom"
      )}
    >
      <div className={cn("p-1.5 rounded-full", ICON_BG[type])}>
        <Icon size={14} />
      </div>
      <span className="flex-1 text-sm font-bold">{message}</span>
      <button 
        onClick={() => { setIsLeaving(true); setTimeout(onClose, 300); }}
        className="p-1 rounded-full hover:bg-gray-100 transition-colors"
      >
        <X size={14} className="text-gray-400" />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <>
      {toasts.map((toast, index) => (
        <div key={toast.id} style={{ bottom: `${96 + index * 70}px` }} className="fixed left-4 right-4 z-[200]">
          <Toast 
            message={toast.message} 
            type={toast.type} 
            duration={toast.duration}
            onClose={() => removeToast(toast.id)} 
          />
        </div>
      ))}
    </>
  );
};
