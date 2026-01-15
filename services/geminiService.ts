
import { GoogleGenAI } from "@google/genai";

export class GeminiService {
  // Fix: Removed constructor-based initialization to follow the guideline of instantiating right before call
  async explainSubtitle(text: string, contextBefore?: string, contextAfter?: string) {
    // Fix: Always use new GoogleGenAI({ apiKey: process.env.API_KEY }) directly before making a request
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      As an expert English teacher, explain the following sentence from a speech: "${text}".
      Context before: "${contextBefore || 'None'}"
      Context after: "${contextAfter || 'None'}"
      
      Provide:
      1. Grammatical breakdown (if complex).
      2. Idioms or difficult vocabulary.
      3. Practical usage tips.
      Keep it concise and encouraging.
    `;

    try {
      // Fix: Used ai.models.generateContent with the correct model and prompt structure
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });
      // Fix: Accessed .text as a property, not a method
      return response.text;
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Sorry, I couldn't process that explanation right now. Please check your connection.";
    }
  }
}

export const geminiService = new GeminiService();
