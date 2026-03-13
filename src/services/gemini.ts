import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function chatWithGemini(prompt: string, context?: string) {
  try {
    const model = "gemini-3.1-pro-preview";
    const systemInstruction = `你是一个专业的工业智能化助手。
    ${context ? `以下是用户提供的文档内容作为参考：\n${context}\n` : ''}
    请基于以上背景或你的专业知识，用简洁、专业的中文回答用户的问题。`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text || "抱歉，我无法生成回复。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "连接AI服务时出错，请检查网络或API配置。";
  }
}
