import React, { useEffect } from 'react';
import { GeneratedImage } from '../types';
import { SparklesIcon, AlertCircleIcon } from './Icons';

interface ImagePreviewModalProps {
  image: GeneratedImage | null;
  isOpen: boolean;
  onClose: () => void;
  onGenerateAgain: (prompt: string) => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  image,
  isOpen,
  onClose,
  onGenerateAgain,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen || !image) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-emerald-950/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-white/50">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/20 text-white hover:bg-black/30 transition-colors backdrop-blur-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {/* Image Area */}
        <div className="flex-1 overflow-hidden bg-emerald-50/50 flex items-center justify-center relative min-h-[300px]">
           {image.status === 'success' ? (
              <img 
                src={image.url} 
                alt={image.prompt}
                className="max-w-full max-h-[70vh] object-contain shadow-lg"
              />
           ) : (
              <div className="text-center p-8 text-emerald-800/60">
                  <AlertCircleIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Image not available</p>
              </div>
           )}
        </div>

        {/* Footer / Controls */}
        <div className="p-6 bg-white/80 border-t border-emerald-100/50 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            
            {/* Prompt Text */}
            <div className="flex-1 space-y-2 min-w-0">
               <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-widest">Prompt</h4>
               <p className="text-sm text-emerald-900/80 font-serif italic line-clamp-3 overflow-y-auto max-h-[100px] scrollbar-thin scrollbar-thumb-emerald-200">
                 "{image.prompt}"
               </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 shrink-0">
               {/* Generate Again Button */}
               <button
                 onClick={() => onGenerateAgain(image.prompt)}
                 className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-medium shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 hover:scale-105 transition-all"
               >
                 <SparklesIcon className="w-4 h-4" />
                 <span>Generate Again</span>
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
