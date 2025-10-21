
import { GoogleGenAI, Type } from "@google/genai";
import { Difficulty, Topic, MathProblem } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const problemSchema = {
  type: Type.OBJECT,
  properties: {
    problem: {
      type: Type.STRING,
      description: "A word problem or equation appropriate for a child. Be creative and fun!",
    },
    answer: {
      type: Type.NUMBER,
      description: "The numerical solution to the problem.",
    },
  },
  required: ['problem', 'answer'],
};

export const generateMathProblem = async (difficulty: Difficulty, topic: Topic): Promise<MathProblem> => {
  try {
    const prompt = `
      You are a fun and encouraging math tutor for children aged 6-10.
      Generate a math problem based on the following criteria:
      Difficulty: ${difficulty}
      Topic: ${topic}

      - For 'Easy' difficulty, use single-digit numbers and simple, direct questions.
      - For 'Medium' difficulty, use double-digit numbers and introduce simple word problems.
      - For 'Hard' difficulty, use larger numbers or multi-step word problems.

      Make the problems engaging and relatable for a child. For example, use scenarios with toys, animals, or candy.
      Provide the output in a JSON format.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: problemSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedProblem = JSON.parse(jsonString);
    
    // Basic validation to ensure the response matches the expected structure.
    if (typeof parsedProblem.problem === 'string' && typeof parsedProblem.answer === 'number') {
        return parsedProblem as MathProblem;
    } else {
        throw new Error("Received malformed problem data from API.");
    }

  } catch (error) {
    console.error("Error generating math problem:", error);
    // Fallback to a simple problem in case of API error
    return {
      problem: "The AI is thinking... Let's try this one: What is 2 + 2?",
      answer: 4,
    };
  }
};
