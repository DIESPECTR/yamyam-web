import React, { useState } from 'react';
import { ChevronRight, Zap, Target, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';

export const IntroSlides = ({ onComplete }) => {
  const [slide, setSlide] = useState(0);

  const slides = [
    {
      title: "YAMYAM.",
      subtitle: "Your AI Calorie Tracker",
      desc: "Effortless tracking powered by intelligence.",
      icon: Zap,
      color: "text-white"
    },
    {
      title: "LIQUID FAST.",
      subtitle: "Log in seconds",
      desc: "Just tap and go. No complex forms.",
      icon: Target,
      color: "text-white"
    },
    {
      title: "PURE FOCUS.",
      subtitle: "Your goals, visualized",
      desc: "Crystal clear progress tracking.",
      icon: ShieldCheck,
      color: "text-white"
    }
  ];

  const next = () => {
    if (slide < slides.length - 1) setSlide(s => s + 1);
    else onComplete();
  };

  const CurrentIcon = slides[slide].icon;

  return (
    <div className="flex flex-col h-full bg-black text-white relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-[100px] transition-all duration-1000 ${slide === 0 ? 'scale-100 opacity-50' : 'scale-150 opacity-30'}`} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10 space-y-8">
        {/* Icon */}
        <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shadow-glow animate-fade-in mb-4">
          <CurrentIcon size={48} className="text-white drop-shadow-md" strokeWidth={1.5} />
        </div>

        {/* Text */}
        <div className="text-center space-y-4 max-w-xs">
          <h1 className="text-4xl font-black tracking-tighter uppercase animate-slide-up text-glow">
            {slides[slide].title}
          </h1>
          <h2 className="text-xl font-bold text-gray-200 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            {slides[slide].subtitle}
          </h2>
          <p className="text-sm text-gray-500 font-medium animate-slide-up" style={{ animationDelay: '0.2s' }}>
            {slides[slide].desc}
          </p>
        </div>
      </div>

      {/* Footer / Controls */}
      <div className="p-8 w-full relative z-10">
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-500 ${i === slide ? 'w-8 bg-white shadow-glow' : 'w-2 bg-white/20'}`} 
            />
          ))}
        </div>

        <Button 
          onClick={next} 
          variant="liquid" 
          className="w-full py-4 text-lg font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(255,255,255,0.15)]"
        >
          {slide === slides.length - 1 ? "Get Started" : "Next"}
        </Button>
      </div>
    </div>
  );
};
