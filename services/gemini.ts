
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { Item, AgeGroup, Language, AIFeedbackStructured } from "../types";

export const getAIFeedback = async (
  items: Item[],
  ageGroup: AgeGroup,
  language: Language,
  scenario: string,
  budget: number
): Promise<AIFeedbackStructured | null> => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  
  const prompt = `
    You are an expert financial advisor for ${ageGroup}s. 
    Scenario: ${scenario}. 
    Initial Budget: ${budget}. 
    Language: ${language === 'id' ? 'Indonesian' : 'English'}.

    The user has chosen these items:
    ${items.map(i => `- ${i.name} (Price: ${i.price}, Quadrant: ${i.priority}, Category: ${i.category}, Urgency: ${i.urgency})`).join('\n')}

    Please provide a structured analysis in ${language === 'id' ? 'Indonesian' : 'English'}.
    - Tone: Friendly, encouraging, and educational. Use simple words.
    - Consequences: Explain what happens if they buy these items. Will they run out of money? Did they miss any important needs?
    - Suggestions: Give 2-3 practical tips to improve their choices.
    - Reflection Questions: 2 thought-provoking questions.

    Use Markdown formatting (bold, bullet points) for 'consequences' and 'suggestions' to make it very easy to read.
    Return ONLY a JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            consequences: { type: Type.STRING },
            suggestions: { type: Type.STRING },
            reflectionQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["consequences", "suggestions", "reflectionQuestions"]
        }
      }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Feedback error:", error);
    return null;
  }
};
