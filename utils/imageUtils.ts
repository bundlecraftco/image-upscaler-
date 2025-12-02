// Utility to convert File to Base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data url prefix for API
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
};

export const fileToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });
};

export const getImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    img.src = url;
  });
};

export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

// SIMULATED UPSCALING logic (Browser-side Canvas)
// In a real app, this would upload to a Python server with Real-ESRGAN
export const simulateUpscale = async (
  imageUrl: string, 
  scale: number, 
  dpi: number
): Promise<{ url: string; width: number; height: number; size: number }> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      // Upscale dimensions
      const newWidth = img.width * scale;
      const newHeight = img.height * scale;
      
      canvas.width = newWidth;
      canvas.height = newHeight;

      // Enable basic smoothing
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Clear canvas to ensure transparency
      ctx.clearRect(0, 0, newWidth, newHeight);

      // Draw scaled image
      ctx.drawImage(img, 0, 0, newWidth, newHeight);

      // Simulate "enhancement" by applying a slight filter (sharpening simulation via composite)
      // This is just a visual trick for the demo to look "better" than raw nearest-neighbor
      // Real AI happens on the server.
      
      // Export as PNG to preserve transparency
      const format = 'image/png';
      
      // Simulating DPI is metadata-only in JPEG headers usually, 
      // but here we just return the high-res pixels.
      
      const newUrl = canvas.toDataURL(format);
      
      // Calculate approximate size
      // Head is data:image/png;base64, which is 22 chars
      const head = 'data:image/png;base64,';
      const size = Math.round((newUrl.length - head.length) * 3 / 4);

      resolve({
        url: newUrl,
        width: newWidth,
        height: newHeight,
        size: size
      });
    };
  });
};