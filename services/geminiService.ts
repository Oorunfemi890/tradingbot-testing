
import { GoogleGenAI, Type } from "@google/genai";
import { Direction, TradingSignal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseSignalWithAI = async (text: string): Promise<Partial<TradingSignal>> => {
  const prompt = `Extract trading signal information from this text. 
  Return exactly this JSON structure: 
  {
    "symbol": "string",
    "direction": "BUY" | "SELL",
    "entryMin": number,
    "entryMax": number,
    "stopLoss": number,
    "takeProfits": number[]
  }
  Text: "${text}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            symbol: { type: Type.STRING },
            direction: { type: Type.STRING, enum: ["BUY", "SELL"] },
            entryMin: { type: Type.NUMBER },
            entryMax: { type: Type.NUMBER },
            stopLoss: { type: Type.NUMBER },
            takeProfits: { 
              type: Type.ARRAY, 
              items: { type: Type.NUMBER } 
            }
          },
          required: ["symbol", "direction", "entryMin", "entryMax", "stopLoss", "takeProfits"]
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: Math.random().toString(36).substr(2, 9),
      symbol: parsed.symbol?.toUpperCase(),
      direction: parsed.direction as Direction,
      entryMin: parsed.entryMin,
      entryMax: parsed.entryMax,
      stopLoss: parsed.stopLoss,
      takeProfits: parsed.takeProfits,
      timestamp: Date.now(),
      rawText: text
    };
  } catch (error) {
    console.error("Signal parsing error:", error);
    throw new Error("Failed to parse signal text into structured data.");
  }
};
