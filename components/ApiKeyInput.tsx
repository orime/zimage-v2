import React, { useState, useEffect } from 'react';
import { KeyIcon } from './Icons';

interface ApiKeyInputProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  labels: {
    placeholder: string;
    update: string;
    get: string;
    save: string;
    cancel: string;
  }
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ apiKey, onApiKeyChange, labels }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [localKey, setLocalKey] = useState(apiKey);

  useEffect(() => {
    setLocalKey(apiKey);
  }, [apiKey]);

  const handleSave = () => {
    onApiKeyChange(localKey);
    setIsVisible(false);
  };

  const hasKey = apiKey && apiKey.length > 5;

  if (!isVisible && hasKey) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="group flex items-center gap-2 text-xs font-medium text-emerald-700/70 hover:text-emerald-900 transition-all bg-white/40 hover:bg-white/80 px-4 py-2 rounded-full border border-emerald-100/50 hover:border-emerald-200 hover:shadow-sm"
      >
        <div className="w-2 h-2 bg-emerald-400 rounded-full group-hover:bg-emerald-500 transition-colors"></div>
        <span>Key Active</span>
      </button>
    );
  }

  return (
    <div className="w-full max-w-md bg-white/90 backdrop-blur-md p-5 rounded-3xl border border-white shadow-xl shadow-emerald-900/5 animate-in fade-in slide-in-from-top-2 duration-300 relative z-50">
      <div className="flex flex-col gap-4">
        <label className="text-sm font-serif italic text-emerald-800 flex items-center gap-2">
          <KeyIcon className="w-4 h-4 text-emerald-500" />
          {labels.placeholder}
        </label>
        
        <div className="relative">
            <input
            type="password"
            value={localKey}
            onChange={(e) => setLocalKey(e.target.value)}
            placeholder="sk-..."
            className="w-full px-4 py-3 text-sm bg-emerald-50/50 border border-emerald-100 rounded-xl text-emerald-900 placeholder-emerald-800/30 focus:outline-none focus:bg-white focus:border-emerald-300 focus:ring-4 focus:ring-emerald-100 transition-all"
            />
        </div>

        <div className="flex items-center justify-between pt-1">
           <a 
            href="https://modelscope.cn/my/myaccesstoken" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-emerald-600/70 hover:text-emerald-800 font-medium hover:underline transition-colors"
          >
            {labels.get}
          </a>
          <div className="flex gap-2">
            {hasKey && (
               <button
               onClick={() => setIsVisible(false)}
               className="px-4 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
             >
               {labels.cancel}
             </button>
            )}
            <button
              onClick={handleSave}
              disabled={!localKey.trim()}
              className="px-5 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 rounded-lg transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {labels.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
