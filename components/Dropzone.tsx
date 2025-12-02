import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, FileWarning } from 'lucide-react';

interface DropzoneProps {
  onFilesSelected: (files: File[]) => void;
  isProcessing: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFilesSelected, isProcessing }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isProcessing) return;
    
    const files = Array.from(e.dataTransfer.files).filter((file: File) => 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((file: File) => 
        file.type.startsWith('image/')
      );
      onFilesSelected(files);
    }
  };

  return (
    <div
      className={`relative group w-full cursor-pointer transition-all duration-300 ease-in-out border-2 border-dashed rounded-2xl p-10 text-center ${
        isDragOver
          ? 'border-indigo-500 bg-indigo-50 scale-[1.01]'
          : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
      } ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/png, image/jpeg, image/jpg"
        onChange={handleFileInput}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full transition-colors ${isDragOver ? 'bg-indigo-100' : 'bg-slate-100 group-hover:bg-indigo-50'}`}>
          <Upload className={`w-10 h-10 ${isDragOver ? 'text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
        </div>
        
        <div>
          <p className="text-xl font-semibold text-slate-700">
            {isDragOver ? 'Drop images here' : 'Click or Drag & Drop'}
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Supports JPG, PNG (Max 50MB)
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-200">
          <ImageIcon className="w-3 h-3" />
          <span>Upscale up to 400%</span>
        </div>
      </div>
    </div>
  );
};

export default Dropzone;