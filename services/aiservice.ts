import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.EXPO_PUBLIC_API_KEY || "";

const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-lite",
});

export async function askGemini(message: string): Promise<string> {
  try {
    const result = await model.generateContent(message);
    const response = result.response;
    return response.text(); // return response in string
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI failed to respond.";
  }
}
