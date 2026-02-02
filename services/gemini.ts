
import { GoogleGenAI } from "@google/genai";

export const getLuckyAdvice = async (balance: number, tickets: number, merchants: string[]) => {
  // Always initialize with the apiKey named parameter using process.env.API_KEY.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `I am a user of "Who Pays", a rewards app. 
      My current wallet balance is $${balance.toFixed(2)}. 
      I have ${tickets} sweepstakes tickets.
      I often spend at: ${merchants.join(', ')}.
      Give me a short (2-sentence) "Lucky Tip" on how to maximize my rewards and sweepstakes entries this week. 
      Keep it high energy and fun! Avoid generic financial advice, focus on the gamification aspect.`,
      config: {
        temperature: 0.8,
        topP: 0.9,
      }
    });
    // Extract text using the .text property directly from the response object.
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Keep spending to keep winning! Fortune favors the bold.";
  }
};
