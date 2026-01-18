import { GoogleGenAI } from "@google/genai";
import { Question, Answer } from '../types';

// We do NOT initialize global client to allow user-provided keys.
// We create a new instance on every request if the key is provided.

const getClient = (apiKey: string) => {
  if (!apiKey) throw new Error("API Key is missing. Please configure it in Settings.");
  return new GoogleGenAI({ apiKey });
};

export const getLoveAdvisorAnalysis = async (
  apiKey: string,
  question: Question,
  currentAnswer: string,
  partnerName: string,
  userName: string
): Promise<string> => {
  try {
    const ai = getClient(apiKey);
    const prompt = `
      Context: A couple is answering 100 daily questions to deepen their relationship.
      Role: You are a warm, empathetic relationship expert (Love Advisor).
      Users: ${userName} (answering) and ${partnerName} (partner).
      
      The Question: "${question.text}"
      ${userName}'s Answer (Draft): "${currentAnswer}"

      Task: Provide a short, warm, and insightful comment on this answer. 
      - If the answer is short, encourage them to elaborate gently.
      - If it's deep, validate their feelings.
      - Mention how ${partnerName} might feel hearing this (in a positive way).
      - Keep it under 100 words.
      - Tone: Supportive, romantic, gentle.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      contents: prompt,
    });

    return response.text || "AI 正在思考中...";
  } catch (error) {
    console.error("Gemini Advisor Error:", error);
    return "抱歉，你的恋爱顾问暂时掉线了。请检查你的 API Key 是否正确。";
  }
};

export const parseCustomQuestions = async (apiKey: string, textContent: string): Promise<string[]> => {
  try {
    const ai = getClient(apiKey);
    const prompt = `
      Task: Extract a list of relationship questions from the provided text.
      Format: Return ONLY a JSON array of strings. No markdown, no code blocks, just the raw JSON array.
      Input Text:
      ${textContent}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview', // Faster model for utility tasks
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const cleanJson = response.text?.trim() || "[]";
    // Sanity check to remove code blocks if model ignores instructions
    const jsonStr = cleanJson.replace(/```json/g, '').replace(/```/g, '');
    
    return JSON.parse(jsonStr) as string[];
  } catch (error) {
    console.error("Gemini Parser Error:", error);
    throw new Error("无法解析题目，请确保 API Key 正确或文件内容清晰。");
  }
};
