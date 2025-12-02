export interface ProcessedImage {
  id: string;
  originalUrl: string;
  processedUrl: string | null;
  name: string;
  originalSize: number; // in bytes
  processedSize: number | null; // in bytes
  originalDimensions: { width: number; height: number };
  processedDimensions: { width: number; height: number } | null;
  status: 'pending' | 'analyzing' | 'processing' | 'completed' | 'failed';
  progress: number;
  analysisReport?: string;
  config: UpscaleConfig;
}

export interface UpscaleConfig {
  scale: 2 | 3 | 4;
  dpi: 72 | 150 | 300 | 600;
  noiseReduction: 'low' | 'medium' | 'high';
  sharpening: 'soft' | 'balanced' | 'strong';
  mode: 'photo' | 'illustration';
  enhanceFace: boolean;
}

export const DEFAULT_CONFIG: UpscaleConfig = {
  scale: 2,
  dpi: 300,
  noiseReduction: 'medium',
  sharpening: 'balanced',
  mode: 'photo',
  enhanceFace: false,
};
