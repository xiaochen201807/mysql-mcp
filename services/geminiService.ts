import { GoogleGenAI } from "@google/genai";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key not found in environment");
    return new GoogleGenAI({ apiKey });
};

export const chatWithGemini = async (
  prompt: string,
  currentCode: string,
  history: string[]
): Promise<string> => {
  const ai = getClient();
  
  const systemInstruction = `You are an expert Senior Backend Engineer and MCP (Model Context Protocol) specialist. 
  The user is building a MySQL MCP server using TypeScript.
  You have access to the current generated code.
  
  Your goal is to:
  1. Answer questions about the generated code.
  2. Help write SQL queries compatible with the schema found in the code comments.
  3. Suggest improvements to the MCP server implementation (e.g., adding write capabilities, better error handling).
  
  Be concise, professional, and code-focused.`;

  try {
    const model = "gemini-2.5-flash";
    const fullContext = `
    CURRENT GENERATED CODE:
    \`\`\`typescript
    ${currentCode}
    \`\`\`
    
    USER QUESTION:
    ${prompt}
    `;

    const response = await ai.models.generateContent({
        model,
        contents: fullContext,
        config: {
            systemInstruction
        }
    });

    return response.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error communicating with Gemini. Please check your API key.";
  }
};
