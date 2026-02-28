import { GoogleGenAI, Type } from "@google/genai";

const getApiKey = () => {
  // In AI Studio/Vite, process.env.GEMINI_API_KEY is defined via vite.config.ts
  try {
    // @ts-ignore - process might not be defined in all environments
    const key = (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || "";
    return key;
  } catch {
    return "";
  }
};

const apiKey = getApiKey();
if (!apiKey) {
  console.warn("GEMINI_API_KEY is not defined. AI services will not work. Please set it in your environment or .env file.");
}

const ai = new GoogleGenAI({ apiKey });

export const analyzeProfile = async (profileText: string, targetRole: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this user profile: "${profileText}" for the target role: "${targetRole}". 
    Extract current skills, missing high-impact skills, and calculate a Future-Proof Score (0-100) based on:
    (0.4 * Skill Match) + (0.3 * Market Demand) + (0.2 * Projects) + (0.1 * Learning Progress).
    Return JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          currentSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          strengthAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
          futureProofScore: { type: Type.NUMBER },
          insights: { type: Type.STRING }
        },
        required: ["currentSkills", "missingSkills", "strengthAreas", "futureProofScore", "insights"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateRoadmap = async (missingSkills: string[], targetRole: string, timelineMonths: number = 6) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a ${timelineMonths}-month learning roadmap for a user wanting to become a ${targetRole}. 
    Focus on these missing skills: ${missingSkills.join(", ")}.
    Include weekly milestones, recommended certifications, and project ideas.
    Return JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                month: { type: Type.NUMBER },
                focus: { type: Type.STRING },
                milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                projects: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          },
          certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
          resources: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const fetchAITrends = async () => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: "Generate a list of 10 high-growth technical skills for 2026-2027. For each skill, provide: name, demand percentage (0-100), growth rate percentage (0-100), category, and forecast (Rising, Stable, or Declining). Return as JSON.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            skill_name: { type: Type.STRING },
            demand_pct: { type: Type.NUMBER },
            growth_rate: { type: Type.NUMBER },
            category: { type: Type.STRING },
            forecast: { type: Type.STRING }
          },
          required: ["skill_name", "demand_pct", "growth_rate", "category", "forecast"]
        }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};

export const parseResume = async (resumeText: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract professional details from this resume text: "${resumeText}". 
    Focus on extracting:
    1. A concise professional profile/summary.
    2. A list of technical and soft skills.
    3. The most recent or intended job title.
    Return JSON format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          profile: { type: Type.STRING },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedRole: { type: Type.STRING }
        },
        required: ["profile", "skills", "suggestedRole"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const chatWithCopilot = async (message: string) => {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are EVOSKILL AI Copilot, a friendly and expert career mentor. Provide data-driven insights, interview guidance, and motivational advice."
    }
  });
  const response = await chat.sendMessage({ message });
  return response.text;
};
