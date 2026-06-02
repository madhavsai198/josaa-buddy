import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

const Tooltip = ({ title, definition, importance, example }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center ml-1.5 group">
      <button
        type="button"
        className="text-slate-400 dark:text-slate-500 hover:text-brand-500 dark:hover:text-brand-400 transition-colors focus:outline-none"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        onClick={() => setIsOpen(!isOpen)}
      >
        <HelpCircle size={14} />
      </button>

      {isOpen && (
        <div className="absolute z-50 bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-4 bg-white dark:bg-darkCard border border-slate-200 dark:border-darkBorder rounded-xl shadow-xl glass text-xs text-slate-600 dark:text-slate-300 pointer-events-none transition-all duration-200 animate-fadeIn">
          <div className="font-bold text-slate-800 dark:text-white mb-2 pb-1 border-b border-slate-100 dark:border-darkBorder flex items-center justify-between">
            <span>{title || "Field Guide"}</span>
          </div>
          
          <div className="space-y-2">
            <div>
              <span className="font-semibold text-brand-600 dark:text-brand-400">❓ What is this?</span>
              <p className="mt-0.5 leading-relaxed">{definition}</p>
            </div>
            
            <div>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">🎯 Why it matters?</span>
              <p className="mt-0.5 leading-relaxed">{importance}</p>
            </div>
            
            {example && (
              <div className="p-1.5 bg-slate-50 dark:bg-slate-900/50 rounded-md border border-slate-100/50 dark:border-darkBorder/40">
                <span className="font-semibold text-amber-600 dark:text-amber-400">💡 Example:</span>
                <p className="mt-0.5 italic">{example}</p>
              </div>
            )}
          </div>
          
          {/* Arrow */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1.5 border-4 border-transparent border-t-white dark:border-t-darkCard"></div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;
