import React, { useRef, useState } from 'react';
import { triggerHaptic } from '../../utils/haptics';

export const Modal = ({ isOpen, onClose, children }) => {
  const modalRef = useRef(null);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);

  const handleTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;
    if (diff > 0) setDragY(diff);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (dragY > 100) {
      triggerHaptic('light');
      onClose && onClose();
    }
    setDragY(0);
  };

  if (!isOpen) return null;
  
  const opacity = Math.max(0.3, 1 - dragY / 300);
  const scale = Math.max(0.95, 1 - dragY / 1000);
  
  return (
    <div 
      className="fixed inset-0 z-[60] overflow-y-auto bg-black/80 backdrop-blur-md animate-in fade-in duration-300" 
      onClick={(e) => e.target === e.currentTarget && onClose && onClose()}
      style={{ opacity }}
    >
      <div className="flex min-h-full items-end sm:items-center justify-center p-4">
        {/* Glow behind modal */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-[80%] h-[300px] bg-white/5 blur-[100px] rounded-full" />
        </div>

        <div 
          ref={modalRef}
          className="relative w-full max-w-sm glass-panel rounded-[2rem] overflow-hidden animate-in slide-in-from-bottom-5 duration-400 ease-out"
          style={{ 
            transform: `translateY(${dragY}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.3s ease-out',
            background: 'linear-gradient(180deg, rgba(30,30,30,0.9) 0%, rgba(0,0,0,0.95) 100%)' // Darker backing for modal
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Swipe Indicator */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-1 bg-white/20 rounded-full z-20 shadow-[0_0_10px_rgba(255,255,255,0.1)]" />
          
          {/* Content */}
          <div className="relative z-10 pt-2 text-white">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
