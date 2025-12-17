import { GoogleGenAI } from "@google/genai";

// Initialize Gemini client
// Note: API key is expected to be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Generates an image based on a text prompt using Gemini.
 * Uses the 'gemini-2.5-flash-image' model for efficiency.
 * Returns a base64 string of the image.
 */
export const generateImageContent = async (prompt: string): Promise<string | null> => {
  try {
    const model = 'gemini-2.5-flash-image';
    
    // We request the model to generate an image based on the prompt.
    // Since 'gemini-2.5-flash-image' generates images as inline data in the response parts.
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        // We do not set responseMimeType for image generation models like nano banana
      }
    });

    // Iterate through parts to find the image data
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data;
        }
      }
    }

    console.warn("No image data found in Gemini response");
    return null;
  } catch (error) {
    console.error("Error generating image with Gemini:", error);
    throw error;
  }
};
