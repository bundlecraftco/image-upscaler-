import React from 'react';
import { Loader2, CheckCircle2, AlertCircle, Wand2, FileImage } from 'lucide-react';
import { ProcessedImage } from '../types';

interface ProcessingItemProps {
  item: ProcessedImage;
  onSelect: () => void;
  isActive: boolean;
}

const ProcessingItem: React.FC<ProcessingItemProps> = ({ item, onSelect, isActive }) => {
  const getStatusIcon = () => {
    switch (item.status) {
      case 'completed': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'failed': return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'processing': 
      case 'analyzing':
        return <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />;
      default: return <div className="w-5 h-5 rounded-full border-2 border-slate-300" />;
    }
  };

  const getStatusText = () => {
    switch (item.status) {
      case 'analyzing': return 'AI Analysis...';
      case 'processing': return `Upscaling ${item.progress}%`;
      case 'completed': return 'Ready';
      case 'failed': return 'Error';
      default: return 'Pending';
    }
  };

  return (
    <div 
      onClick={onSelect}
      className={`relative overflow-hidden rounded-xl border transition-all cursor-pointer group ${
        isActive 
          ? 'border-indigo-500 bg-indigo-50/50 shadow-md ring-1 ring-indigo-200' 
          : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm'
      }`}
    >
      <div className="p-3 flex items-start space-x-3">
        {/* Thumbnail */}
        <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200 relative">
          <img src={item.originalUrl} alt={item.name} className="w-full h-full object-cover" />
          {item.status === 'processing' && (
             <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <Wand2 className="w-6 h-6 text-white animate-pulse" />
             </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h4 className="font-medium text-slate-900 truncate pr-2 text-sm">{item.name}</h4>
            {getStatusIcon()}
          </div>
          
          <div className="mt-1 flex items-center text-xs text-slate-500 space-x-2">
            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-mono">
              {item.originalDimensions.width}x{item.originalDimensions.height}
            </span>
            <span>&rarr;</span>
            <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono font-bold">
              {item.config.scale}00%
            </span>
          </div>
          
          <div className="mt-2 text-xs font-medium text-indigo-600">
             {getStatusText()}
          </div>
        </div>
      </div>
      
      {/* Progress Bar */}
      {(item.status === 'processing' || item.status === 'analyzing') && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300 ease-out"
            style={{ width: `${item.progress}%` }}
          />
        </div>
      )}
    </div>
  );
};

export default ProcessingItem;
