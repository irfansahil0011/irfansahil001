
import React from 'react';

interface ControlSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  colorClass?: string;
  onChange: (val: number) => void;
}

const ControlSlider: React.FC<ControlSliderProps> = ({ 
  label, value, min, max, step = 1, suffix = '', onChange, colorClass = 'bg-emerald-500' 
}) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="text-zinc-400 text-sm font-semibold uppercase tracking-wider">{label}</label>
        <span className="text-white font-display font-bold text-lg">
          {value}{suffix}
        </span>
      </div>
      <div className="relative h-6 flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer z-10 accent-white"
          style={{
            background: `linear-gradient(to right, ${colorClass.includes('emerald') ? '#10b981' : '#3b82f6'} ${percentage}%, #27272a ${percentage}%)`
          }}
        />
      </div>
    </div>
  );
};

export default ControlSlider;
