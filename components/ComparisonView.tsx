import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Download, Minimize2, Maximize2, ZoomIn } from 'lucide-react';

interface ComparisonViewProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel?: string;
  afterLabel?: string;
  onDownload: () => void;
  onClose: () => void;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({
  beforeUrl,
  afterUrl,
  beforeLabel = "Original",
  afterLabel = "Upscaled AI",
  onDownload,
  onClose
}) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleMouseDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    setIsResizing(true);
  }, []);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isResizing || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;

    setSliderPosition(Math.min(Math.max(position, 0), 100));
  }, [isResizing]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleMouseMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const toggleZoom = () => {
    setZoomLevel(prev => prev === 1 ? 2 : 1);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden shadow-2xl border border-slate-700">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center space-x-4">
          <span className="text-white font-medium text-sm flex items-center">
            <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
            Comparsion Mode
          </span>
          <button 
            onClick={toggleZoom}
            className="flex items-center space-x-1 text-slate-300 hover:text-white text-xs bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded transition-colors"
          >
            <ZoomIn className="w-3 h-3" />
            <span>{zoomLevel}x</span>
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-2"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Image Area */}
      <div className="relative flex-1 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] bg-slate-900 overflow-hidden flex items-center justify-center">
        <div 
          ref={containerRef}
          className="relative w-full h-full max-h-[80vh] flex items-center justify-center overflow-hidden cursor-col-resize select-none"
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
        >
          {/* Container for Images */}
          <div 
             className="relative max-w-full max-h-full"
             style={{ 
               transform: `scale(${zoomLevel})`,
               transition: 'transform 0.2s ease-out',
               cursor: isResizing ? 'col-resize' : 'default'
             }}
          >
            {/* After Image (Background) */}
            <img 
              src={afterUrl} 
              alt="After" 
              className="block max-h-[600px] w-auto object-contain select-none"
              draggable={false}
            />

            {/* Before Image (Foreground - Clipped) */}
            <div 
              className="absolute top-0 left-0 h-full w-full overflow-hidden select-none"
              style={{ width: `${sliderPosition}%` }}
            >
              <img 
                src={beforeUrl} 
                alt="Before" 
                className="block max-h-[600px] w-auto object-contain select-none"
                draggable={false}
              />
            </div>

            {/* Slider Handle */}
            <div 
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] cursor-col-resize z-10"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                <Maximize2 className="w-4 h-4 text-indigo-600 rotate-45" />
              </div>
            </div>

            {/* Labels */}
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-semibold border border-white/20 pointer-events-none">
              {beforeLabel}
            </div>
            <div className="absolute top-4 right-4 bg-indigo-600/80 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-semibold border border-indigo-400/50 pointer-events-none">
              {afterLabel}
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="p-4 bg-slate-800 border-t border-slate-700 flex justify-between items-center">
         <div className="text-slate-400 text-sm">
            Drag slider to compare details
         </div>
         <button 
           onClick={onDownload}
           className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-semibold flex items-center space-x-2 shadow-lg shadow-indigo-600/20 transition-all hover:scale-105"
         >
            <Download className="w-4 h-4" />
            <span>Download HD Image</span>
         </button>
      </div>
    </div>
  );
};

export default ComparisonView;
