import React from 'react';

export const Input = ({ label, value, onChange, type = "text", placeholder }) => (
  <div className="space-y-2">
    <label className="text-[11px] text-gray-400 ml-1 uppercase tracking-widest font-bold text-glow-subtle">{label}</label>
    <input 
      type={type} 
      value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-white text-lg font-bold focus:border-white/30 focus:bg-white/10 focus:shadow-[0_0_20px_rgba(255,255,255,0.1)] outline-none transition-all placeholder:text-gray-600 shadow-inner"
      placeholder={placeholder}
    />
  </div>
);
