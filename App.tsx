import React, { useState, useCallback, useEffect } from 'react';
import { Sparkles, Trash2, Download, AlertTriangle, Plus, Github } from 'lucide-react';
import Dropzone from './components/Dropzone';
import SettingsPanel from './components/SettingsPanel';
import ProcessingItem from './components/ProcessingItem';
import ComparisonView from './components/ComparisonView';
import { ProcessedImage, UpscaleConfig, DEFAULT_CONFIG } from './types';
import { fileToDataURL, getImageDimensions, simulateUpscale, formatBytes, fileToBase64 } from './utils/imageUtils';
import { analyzeImageQuality } from './services/geminiService';

const App: React.FC = () => {
  const [queue, setQueue] = useState<ProcessedImage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [globalConfig, setGlobalConfig] = useState<UpscaleConfig>(DEFAULT_CONFIG);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Computed
  const selectedItem = queue.find(item => item.id === selectedId);

  const handleFilesSelected = async (files: File[]) => {
    const newItems: ProcessedImage[] = [];

    for (const file of files) {
      const url = await fileToDataURL(file);
      const dims = await getImageDimensions(url);
      
      const id = Math.random().toString(36).substring(7);
      
      newItems.push({
        id,
        originalUrl: url,
        processedUrl: null,
        name: file.name,
        originalSize: file.size,
        processedSize: null,
        originalDimensions: dims,
        processedDimensions: null,
        status: 'pending',
        progress: 0,
        config: { ...globalConfig } // Snapshot current config
      });
    }

    setQueue(prev => [...prev, ...newItems]);
    // Auto-select first new item if none selected
    if (!selectedId && newItems.length > 0) {
      setSelectedId(newItems[0].id);
    }
  };

  const processQueue = useCallback(async () => {
    if (isProcessing) return;
    
    const pendingItems = queue.filter(item => item.status === 'pending');
    if (pendingItems.length === 0) return;

    setIsProcessing(true);

    for (const item of pendingItems) {
      // 1. Start Analysis
      setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'analyzing', progress: 10 } : i));
      
      try {
        // AI Analysis Phase (Gemini)
        // Extract base64 (without prefix) for Gemini API
        const base64Data = item.originalUrl.split(',')[1]; 
        const analysis = await analyzeImageQuality(base64Data, 'image/jpeg'); // Assuming mimeType or extracting it
        
        setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'processing', progress: 30, analysisReport: analysis } : i));

        // 2. Simulated Processing Steps (to mimic backend AI delay)
        const steps = [
            { p: 45, msg: "Detecting edges..." },
            { p: 60, msg: "Applying noise reduction..." },
            { p: 75, msg: "Enhancing textures..." },
            { p: 90, msg: "Reconstructing details..." }
        ];

        for (const step of steps) {
            await new Promise(r => setTimeout(r, 600)); // Artificial delay
            setQueue(prev => prev.map(i => i.id === item.id ? { ...i, progress: step.p } : i));
        }

        // 3. "Upscale" (Canvas Simulation)
        const result = await simulateUpscale(item.originalUrl, item.config.scale, item.config.dpi);
        
        setQueue(prev => prev.map(i => i.id === item.id ? { 
          ...i, 
          status: 'completed', 
          progress: 100, 
          processedUrl: result.url,
          processedDimensions: { width: result.width, height: result.height },
          processedSize: result.size
        } : i));

      } catch (error) {
        console.error("Processing failed", error);
        setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'failed', progress: 0 } : i));
      }
    }

    setIsProcessing(false);
  }, [queue, isProcessing]);

  // Auto-start queue
  useEffect(() => {
    if (queue.some(i => i.status === 'pending') && !isProcessing) {
      processQueue();
    }
  }, [queue, isProcessing, processQueue]);

  const handleDelete = (id: string) => {
    setQueue(prev => prev.filter(i => i.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleDownload = (item: ProcessedImage) => {
    if (!item.processedUrl) return;
    const link = document.createElement('a');
    link.href = item.processedUrl;
    
    // Determine extension based on mime type in data url
    const mimeType = item.processedUrl.split(';')[0].split(':')[1];
    const ext = mimeType === 'image/jpeg' ? '.jpg' : '.png';
    
    // Strip original extension if present
    const originalName = item.name;
    const nameWithoutExt = originalName.lastIndexOf('.') !== -1 
      ? originalName.substring(0, originalName.lastIndexOf('.')) 
      : originalName;

    link.download = `upscaled_${nameWithoutExt}${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">AI Upscaler <span className="text-indigo-600">Pro</span></h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
             <div className="text-xs text-slate-500 hidden sm:block">
                Powered by Gemini 2.5 Analysis
             </div>
             <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors">
               <Github className="w-5 h-5" />
             </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Controls & List */}
        <div className="lg:col-span-4 space-y-6 flex flex-col h-[calc(100vh-8rem)]">
          
          {/* Config Panel */}
          <div className="flex-shrink-0">
            <SettingsPanel 
              config={globalConfig} 
              onChange={setGlobalConfig} 
              disabled={isProcessing}
            />
          </div>

          {/* Queue List */}
          <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-semibold text-slate-700 flex items-center">
                Processing Queue
                <span className="ml-2 bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full">{queue.length}</span>
              </h3>
              {queue.length > 0 && (
                <button onClick={() => setQueue([])} className="text-xs text-red-500 hover:text-red-700 flex items-center">
                  <Trash2 className="w-3 h-3 mr-1" /> Clear All
                </button>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {queue.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center space-y-3 opacity-60">
                    <Plus className="w-10 h-10" />
                    <p className="text-sm">No images in queue</p>
                 </div>
              ) : (
                queue.map(item => (
                  <div key={item.id} className="relative group">
                    <ProcessingItem 
                      item={item} 
                      onSelect={() => setSelectedId(item.id)}
                      isActive={selectedId === item.id}
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md border border-slate-200 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Workspace */}
        <div className="lg:col-span-8 h-[calc(100vh-8rem)] flex flex-col">
          
          {selectedItem ? (
            <div className="h-full flex flex-col space-y-4">
              {selectedItem.status === 'completed' && selectedItem.processedUrl ? (
                <div className="flex-1 relative">
                  <ComparisonView 
                    beforeUrl={selectedItem.originalUrl}
                    afterUrl={selectedItem.processedUrl}
                    onDownload={() => handleDownload(selectedItem)}
                    onClose={() => setSelectedId(null)}
                  />
                </div>
              ) : (
                // Processing State View
                <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                   <div className="relative z-10 max-w-md w-full">
                     <div className="w-24 h-24 mx-auto bg-indigo-50 rounded-full flex items-center justify-center mb-6 relative">
                        {selectedItem.status === 'failed' ? (
                          <AlertTriangle className="w-10 h-10 text-red-500" />
                        ) : (
                          <>
                           <div className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
                           <Sparkles className="w-8 h-8 text-indigo-600" />
                          </>
                        )}
                     </div>
                     
                     <h2 className="text-2xl font-bold text-slate-900 mb-2">
                       {selectedItem.status === 'analyzing' ? 'Analyzing Image...' : 'Enhancing Resolution...'}
                     </h2>
                     <p className="text-slate-500 mb-8">
                       {selectedItem.analysisReport 
                          ? <span className="italic">"{selectedItem.analysisReport}"</span> 
                          : "Our AI is detecting edges and restoring details."}
                     </p>

                     <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
                       <div 
                         className="h-full bg-indigo-600 transition-all duration-500 ease-out rounded-full"
                         style={{ width: `${selectedItem.progress}%` }}
                       ></div>
                     </div>
                     <p className="text-xs text-slate-400 font-mono">{selectedItem.progress}% Complete</p>
                   </div>

                   {/* Background blurry preview */}
                   <div 
                     className="absolute inset-0 opacity-5 blur-3xl pointer-events-none"
                     style={{ backgroundImage: `url(${selectedItem.originalUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                   ></div>
                </div>
              )}

              {/* Stats Bar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-4 md:gap-8 justify-between items-center text-sm">
                 <div>
                   <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Original Size</p>
                   <p className="font-medium text-slate-700">{formatBytes(selectedItem.originalSize)}</p>
                 </div>
                 <div>
                   <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Dimensions</p>
                   <p className="font-medium text-slate-700">{selectedItem.originalDimensions.width} x {selectedItem.originalDimensions.height} px</p>
                 </div>
                 {selectedItem.processedDimensions && (
                   <div className="hidden md:block">
                     <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Target Size</p>
                     <p className="font-medium text-indigo-600">{selectedItem.processedDimensions.width} x {selectedItem.processedDimensions.height} px</p>
                   </div>
                 )}
                 <div>
                   <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold mb-1">Config</p>
                   <div className="flex space-x-2">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-xs border border-slate-200">{selectedItem.config.scale}x</span>
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-xs border border-slate-200">{selectedItem.config.dpi} DPI</span>
                   </div>
                 </div>
              </div>
            </div>
          ) : (
            // Empty State / Dropzone
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
               <div className="max-w-xl w-full text-center space-y-8">
                 <div className="space-y-2">
                   <h2 className="text-3xl font-bold text-slate-900">Upload Images to Upscale</h2>
                   <p className="text-slate-500 text-lg">
                     Drag & drop or select images to enhance resolution up to 400% with AI.
                   </p>
                 </div>
                 
                 <Dropzone onFilesSelected={handleFilesSelected} isProcessing={isProcessing} />
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                    {[
                      { title: "4x Super Res", desc: "Increase resolution without losing quality." },
                      { title: "Face Restoration", desc: "Refine facial details automatically." },
                      { title: "Smart De-Noise", desc: "Remove grain from low-light photos." }
                    ].map((feature, idx) => (
                      <div key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-100">
                        <h4 className="font-semibold text-slate-800 mb-1">{feature.title}</h4>
                        <p className="text-xs text-slate-500">{feature.desc}</p>
                      </div>
                    ))}
                 </div>
               </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;