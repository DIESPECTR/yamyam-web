import { cn } from '../../utils/cn';

export const Card = ({ children, className, hoverEffect = false }) => (
  <div className={cn(
    "glass-panel rounded-2xl p-5 transition-all duration-300", 
    hoverEffect && "hover:bg-white/5 hover:border-white/20 hover:scale-[1.01]",
    className
  )}>
    {children}
  </div>
);
