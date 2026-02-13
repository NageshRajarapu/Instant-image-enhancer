
import React, { useState, useRef, useEffect } from 'react';

interface ComparisonSliderProps {
  original: string;
  enhanced: string;
}

const ComparisonSlider: React.FC<ComparisonSliderProps> = ({ original, enhanced }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (event: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in event ? event.touches[0].clientX : (event as React.MouseEvent).clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    
    setSliderPosition(Math.max(0, Math.min(100, position)));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[400px] bg-slate-100 rounded-xl overflow-hidden cursor-col-resize select-none"
      onMouseMove={(e) => e.buttons === 1 && handleMove(e)}
      onTouchMove={handleMove}
      onMouseDown={handleMove}
    >
      {/* Enhanced Image (Background) */}
      <img 
        src={enhanced} 
        alt="Enhanced" 
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Original Image (Clip) */}
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden border-r-2 border-white shadow-xl"
        style={{ width: `${sliderPosition}%` }}
      >
        <img 
          src={original} 
          alt="Original" 
          className="absolute inset-0 h-full object-cover"
          style={{ width: `${100 / (sliderPosition / 100)}%` }}
        />
        <div className="absolute top-4 left-4 bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-md">
          BEFORE
        </div>
      </div>

      <div className="absolute top-4 right-4 bg-black/40 text-white text-xs px-2 py-1 rounded backdrop-blur-md">
        AFTER
      </div>

      {/* Slider Handle */}
      <div 
        className="absolute top-0 bottom-0 w-1 bg-white cursor-col-resize flex items-center justify-center z-10"
        style={{ left: `${sliderPosition}%` }}
      >
        <div className="w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center -ml-px">
          <i className="fa-solid fa-arrows-left-right text-slate-600 text-xs"></i>
        </div>
      </div>
    </div>
  );
};

export default ComparisonSlider;
