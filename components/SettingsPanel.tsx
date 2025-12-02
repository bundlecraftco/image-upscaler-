import React from 'react';
import { Settings, Zap, Printer, Layers, Aperture, User, Image as ImageIcon } from 'lucide-react';
import { UpscaleConfig } from '../types';

interface SettingsPanelProps {
  config: UpscaleConfig;
  onChange: (config: UpscaleConfig) => void;
  disabled?: boolean;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ config, onChange, disabled }) => {
  const handleChange = (key: keyof UpscaleConfig, value: any) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm p-6 h-full ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="flex items-center space-x-2 mb-6 text-slate-800">
        <Settings className="w-5 h-5 text-indigo-600" />
        <h2 className="font-bold text-lg">Enhancement Settings</h2>
      </div>

      <div className="space-y-6">
        {/* Scale */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700">
            <Zap className="w-4 h-4 mr-2 text-amber-500" />
            Upscaling Factor
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[2, 3, 4].map((scale) => (
              <button
                key={scale}
                onClick={() => handleChange('scale', scale)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                  config.scale === scale
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {scale}00%
              </button>
            ))}
          </div>
        </div>

        {/* DPI */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700">
            <Printer className="w-4 h-4 mr-2 text-blue-500" />
            Target DPI
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[72, 150, 300, 600].map((dpi) => (
              <button
                key={dpi}
                onClick={() => handleChange('dpi', dpi)}
                className={`py-2 px-1 rounded-lg text-xs font-medium transition-all ${
                  config.dpi === dpi
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {dpi}
              </button>
            ))}
          </div>
        </div>

        {/* Noise Reduction */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700">
            <Layers className="w-4 h-4 mr-2 text-green-500" />
            Noise Reduction
          </label>
          <select
            value={config.noiseReduction}
            onChange={(e) => handleChange('noiseReduction', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2.5 outline-none"
          >
            <option value="low">Low (Preserve Grain)</option>
            <option value="medium">Medium (Balanced)</option>
            <option value="high">High (Smooth)</option>
          </select>
        </div>

        {/* Sharpening */}
        <div className="space-y-3">
          <label className="flex items-center text-sm font-medium text-slate-700">
            <Aperture className="w-4 h-4 mr-2 text-purple-500" />
            AI Sharpening
          </label>
          <div className="flex bg-slate-100 rounded-lg p-1">
             {['soft', 'balanced', 'strong'].map((mode) => (
               <button
                 key={mode}
                 onClick={() => handleChange('sharpening', mode)}
                 className={`flex-1 py-1.5 text-xs rounded-md capitalize transition-all ${
                   config.sharpening === mode
                     ? 'bg-white text-indigo-700 shadow-sm font-semibold'
                     : 'text-slate-500 hover:text-slate-700'
                 }`}
               >
                 {mode}
               </button>
             ))}
          </div>
        </div>

        {/* Mode */}
        <div className="space-y-3">
           <label className="text-sm font-medium text-slate-700 block">Processing Mode</label>
           <div className="grid grid-cols-2 gap-3">
             <button
                onClick={() => handleChange('mode', 'photo')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                  config.mode === 'photo' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                }`}
             >
               <ImageIcon className="w-6 h-6 mb-1" />
               <span className="text-xs font-medium">Photo</span>
             </button>
             <button
                onClick={() => handleChange('mode', 'illustration')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                  config.mode === 'illustration' ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                }`}
             >
               <Layers className="w-6 h-6 mb-1" />
               <span className="text-xs font-medium">Artwork</span>
             </button>
           </div>
        </div>

        {/* Face Toggle */}
        <div className="pt-2 border-t border-slate-100">
          <label className="flex items-center justify-between cursor-pointer group">
            <div className="flex items-center">
              <User className="w-4 h-4 mr-2 text-pink-500" />
              <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">Face Enhancement</span>
            </div>
            <div className="relative">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={config.enhanceFace}
                onChange={(e) => handleChange('enhanceFace', e.target.checked)}
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-100 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </div>
          </label>
          <p className="text-xs text-slate-400 mt-1 pl-6">Restores eyes and skin texture</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
