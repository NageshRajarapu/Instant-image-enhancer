
import React from 'react';
import { EnhancedImage } from '../types';
import { downloadImage } from '../utils/imageUtils';

interface EnhancementCardProps {
  image: EnhancedImage;
  onRemove: (id: string) => void;
  onEnhance: (id: string) => void;
}

const EnhancementCard: React.FC<EnhancementCardProps> = ({ image, onRemove, onEnhance }) => {
  return (
    <div className="bg-white rounded-[24px] shadow-sm border border-slate-100 overflow-hidden group transition-all duration-300 hover:shadow-xl hover:border-blue-100">
      <div className="p-4 flex items-center justify-between border-b border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center overflow-hidden border border-slate-100">
            <img src={image.originalUrl} alt="Thumbnail" className="w-full h-full object-cover" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-700 truncate max-w-[150px]">
              {image.file.name}
            </h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">
              {(image.file.size / (1024 * 1024)).toFixed(2)} MB • READY
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {image.status === 'completed' && (
            <button 
              onClick={() => image.enhancedUrl && downloadImage(image.enhancedUrl, `enhanced-${image.file.name}`)}
              className="p-2.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-xl transition-all shadow-sm"
              title="Download Enhanced"
            >
              <i className="fa-solid fa-download"></i>
            </button>
          )}
          <button 
            onClick={() => onRemove(image.id)}
            className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Remove"
          >
            <i className="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>

      <div className="relative min-h-[340px] bg-slate-50 flex overflow-hidden">
        {image.status === 'pending' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/10 backdrop-blur-[1px] group-hover:backdrop-blur-0 transition-all">
            <button 
              onClick={() => onEnhance(image.id)}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-blue-500/40 hover:scale-105 active:scale-95 transition-all flex flex-col items-center gap-1 group/btn"
            >
              <div className="flex items-center gap-2 text-xl">
                <i className="fa-solid fa-wand-magic-sparkles group-hover/btn:animate-spin"></i>
                <span>ENHANCE PORTRAIT</span>
              </div>
              <span className="text-[10px] opacity-70 font-black uppercase tracking-widest">Side-Combed Hair Restoration</span>
            </button>
          </div>
        )}

        {image.status === 'processing' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white/95 backdrop-blur-xl">
            <div className="relative mb-6">
              <div className="w-16 h-16 border-4 border-blue-50 border-t-blue-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <i className="fa-solid fa-bolt text-blue-600 animate-pulse"></i>
              </div>
            </div>
            <p className="text-xs font-black text-slate-900 tracking-[0.3em] uppercase">Processing Studio Logic</p>
            <p className="text-[11px] text-slate-500 mt-2 px-10 text-center leading-relaxed font-semibold">
              Restoring hair with a professional side-combed style and remastering lighting...
            </p>
          </div>
        )}

        {image.status === 'error' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-red-50/95 backdrop-blur-md p-8 text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-triangle-exclamation text-red-600 text-xl"></i>
            </div>
            <p className="text-sm font-black text-red-700 uppercase tracking-widest">Enhancement Failed</p>
            <p className="text-xs text-red-500 mt-2 mb-6 leading-relaxed font-bold">{image.error || 'Failed to process AI logic.'}</p>
            <button 
              onClick={() => onEnhance(image.id)}
              className="px-6 py-3 bg-red-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* The side-by-side comparison logic */}
        <div className="flex flex-row w-full h-full min-h-[340px]">
          {/* Left Side: Before */}
          <div className="relative flex-1 overflow-hidden">
            <img 
              src={image.originalUrl} 
              alt="Original" 
              className={`w-full h-full object-cover transition-all duration-700 ${image.status === 'processing' ? 'blur-sm grayscale opacity-30' : 'opacity-100'}`} 
            />
            <div className="absolute top-4 left-4 z-10">
              <span className="bg-black/60 backdrop-blur-md text-white text-[9px] font-black px-2 py-1 rounded-md tracking-tighter uppercase">Before</span>
            </div>
          </div>

          {/* Vertical Divider */}
          <div className="w-[2px] bg-white/20 z-10"></div>

          {/* Right Side: After / Loading State */}
          <div className="relative flex-1 overflow-hidden bg-slate-100">
            {image.status === 'completed' && image.enhancedUrl ? (
              <>
                <img 
                  src={image.enhancedUrl} 
                  alt="Enhanced" 
                  className="w-full h-full object-cover animate-in fade-in duration-1000" 
                />
                <div className="absolute top-4 right-4 z-10">
                  <span className="bg-blue-600 text-white text-[9px] font-black px-2 py-1 rounded-md tracking-tighter uppercase shadow-lg">After Studio</span>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {image.status === 'pending' ? (
                  <i className="fa-solid fa-eye-slash text-slate-200 text-3xl"></i>
                ) : image.status === 'processing' ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 bg-slate-50 flex justify-between items-center text-[10px] font-black text-slate-400 tracking-[0.1em]">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            image.status === 'completed' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 
            image.status === 'processing' ? 'bg-blue-500 animate-pulse' : 
            image.status === 'error' ? 'bg-red-500' : 'bg-slate-300'
          }`}></div>
          {image.status.toUpperCase()}
        </div>
        {image.status === 'completed' && (
          <span className="text-blue-600 flex items-center gap-1.5">
            <i className="fa-solid fa-check-double"></i>
            SIDE-COMBED LOGIC APPLIED
          </span>
        )}
      </div>
    </div>
  );
};

export default EnhancementCard;
