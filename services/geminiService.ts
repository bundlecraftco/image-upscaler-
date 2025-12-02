import { GoogleGenAI } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in process.env.API_KEY");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeImageQuality = async (
  base64Image: string, 
  mimeType: string
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "AI Analysis unavailable (Missing API Key).";

  try {
    const modelId = "gemini-2.5-flash"; // Efficient for analysis
    const prompt = "Analyze this image for technical quality. Briefly describe: 1. Sharpness/Blur levels. 2. Visible noise or artifacts. 3. Suggestions for upscaling (e.g., needs strong noise reduction?). Keep it under 50 words.";

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    return response.text || "Analysis completed.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Could not complete AI analysis.";
  }
};
