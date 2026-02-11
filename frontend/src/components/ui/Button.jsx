import { cn } from '../../utils/cn';
import { triggerHaptic } from '../../utils/haptics';

export const Button = ({ children, className, onClick, variant = 'primary', disabled }) => {
  const handleClick = (e) => {
    if (!disabled) {
       triggerHaptic();
       if (onClick) onClick(e);
    }
  };

  const baseStyles = "rounded-xl font-bold transition-all duration-300 active:scale-[0.95] flex items-center justify-center disabled:opacity-50 disabled:pointer-events-none tracking-wide relative overflow-hidden";
  
  const variants = {
    // Primary: Liquid White (Glossy)
    primary: "bg-white text-black shadow-glow hover:shadow-glow-strong border border-white/50 bg-gradient-to-b from-white via-gray-100 to-gray-300",
    
    // Secondary: Glass Button
    secondary: "bg-white/5 text-white border border-white/10 hover:bg-white/10 backdrop-blur-xl shadow-glass",
    
    // Ghost: Subtle Text
    ghost: "bg-transparent text-gray-500 hover:text-white transition-colors",
    
    // Icon: Circle Glass
    icon: "p-3 bg-white/5 text-white rounded-full border border-white/10 hover:bg-white/15 backdrop-blur-xl shadow-glass",
    
    // Danger: Red Glass
    danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.1)]",
    
    // Liquid: The Hero Button (Mercury) - Removed animation as requested
    liquid: "bg-black text-white rounded-full liquid-gloss hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
  };
  
  return (
    <button onClick={handleClick} disabled={disabled} className={cn(baseStyles, variants[variant], className)}>
      {/* Specular Highlight for Liquid Buttons */}
      {variant === 'liquid' && (
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent opacity-80 pointer-events-none rounded-t-full" />
      )}
      
      {/* Inner Glow for Glass Buttons */}
      {(variant === 'secondary' || variant === 'icon') && (
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent opacity-50 pointer-events-none" />
      )}

      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </button>
  );
};
