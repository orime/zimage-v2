import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon } from './Icons';

interface Option {
  value: string | number;
  label: React.ReactNode;
}

interface CustomSelectProps {
  value: string | number;
  onChange: (value: any) => void;
  options: Option[];
  className?: string;
  placeholder?: string;
  label?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  value,
  onChange,
  options,
  className = '',
  placeholder = 'Select...',
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(opt => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (optionValue: string | number) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={`relative group ${className}`} ref={containerRef}>
      {label && (
        <div className="text-xs font-serif italic text-emerald-700/70 mb-1.5 ml-1">
          {label}
        </div>
      )}
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full flex items-center justify-between gap-3
          bg-white/60 backdrop-blur-sm border border-emerald-100/80
          py-2.5 pl-4 pr-3 text-sm text-left
          shadow-sm transition-all duration-300
          hover:bg-white/90 hover:border-emerald-200 hover:shadow-md hover:shadow-emerald-900/5
          focus:outline-none focus:ring-2 focus:ring-emerald-200/50
          ${isOpen ? 'ring-2 ring-emerald-200/50 bg-white' : ''}
          rounded-2xl
        `}
      >
        <span className={`truncate font-medium ${!selectedOption ? 'text-emerald-800/50' : 'text-emerald-900'}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <div className={`
            w-6 h-6 rounded-full flex items-center justify-center bg-emerald-50 text-emerald-600
            transition-all duration-300
            ${isOpen ? 'transform rotate-180 bg-emerald-100' : ''}
        `}>
            <ChevronDownIcon className="w-3.5 h-3.5" />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl border border-white/50 shadow-xl shadow-emerald-900/10 overflow-hidden animate-in fade-in zoom-in-95 duration-200 rounded-2xl origin-top">
          <ul className="max-h-60 overflow-auto py-2">
            {options.map((option) => (
              <li key={String(option.value)} className="px-2">
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={`
                    w-full text-left px-3 py-2.5 text-sm font-medium transition-all rounded-xl my-0.5
                    flex items-center justify-between
                    ${option.value === value 
                      ? 'bg-emerald-100/50 text-emerald-800 shadow-sm' 
                      : 'text-emerald-700/80 hover:bg-emerald-50 hover:text-emerald-900'
                    }
                  `}
                >
                  <span className="truncate">{option.label}</span>
                  {option.value === value && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm flex-shrink-0 ml-2" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
