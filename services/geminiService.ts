import { GoogleGenAI } from "@google/genai";
import { supabaseService } from "./supabaseService";

// Initialize Gemini Client
// Requires process.env.API_KEY to be set
const apiKey = process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const geminiService = {
  async sendMessage(message: string): Promise<string> {
    if (!ai) {
      return "I'm sorry, I can't connect to my brain right now (Missing API Key). However, I can tell you that you are looking financially sharp today!";
    }

    try {
      // 1. Fetch context data to make the AI smart about the user's data
      const contextData = await supabaseService.getFinancialContext();

      // 2. Construct the prompt with context
      const systemInstruction = `
        You are Plati, an intelligent, professional, and slightly witty financial assistant for Plati Bank.
        You have access to the user's financial data JSON below.
        
        USER DATA CONTEXT:
        ${contextData}
        
        GUIDELINES:
        - Keep answers concise and helpful (max 3-4 sentences unless asked for detail).
        - Use emojis sparingly but effectively.
        - If the user asks about their balance, transactions, or card status, use the provided context.
        - If the user asks for advice, give sound, general financial advice based on their spending patterns in the context.
        - Maintain a modern, premium banking tone (Apple/Yandex style).
        - Do not expose sensitive IDs or full numbers.
      `;

      // 3. Call the model
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          systemInstruction,
        }
      });

      return response.text || "I processed that, but couldn't generate a text response.";

    } catch (error: any) {
      console.error("Gemini Error:", error);
      
      // Check for common blocking errors
      if (error.message && (error.message.includes('fetch') || error.message.includes('network'))) {
          return "Соединение с ИИ недоступно. Возможно, требуется VPN или прокси, так как сервисы Google могут быть ограничены в вашем регионе.";
      }
      
      return "I'm having trouble analyzing your finances right now. Please try again later.";
    }
  }
};