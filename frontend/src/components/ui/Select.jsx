import { cn } from '../../utils/cn';

export const Select = ({ label, value, onChange, options }) => (
  <div className="space-y-2">
    <label className="text-[11px] text-gray-400 ml-1 uppercase tracking-widest font-bold text-glow-subtle">{label}</label>
    <div className="flex flex-col gap-1 sm:flex-row bg-white/5 border border-white/10 rounded-2xl p-1.5 backdrop-blur-md">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300",
            value === opt.value 
                ? "bg-white text-black shadow-glow scale-[1.02]" 
                : "text-gray-500 hover:text-white hover:bg-white/5"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);
