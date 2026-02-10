
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AcademicInput, ContentType } from "../types";

// Create a helper to initialize the AI client
// Always use the API_KEY directly from process.env.API_KEY
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY as string });

/**
 * Helper to wrap functions with exponential backoff retry logic for 429 errors
 */
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3, initialDelay = 1000): Promise<T> {
  let lastError: any;
  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const isQuotaError = 
        error.message?.includes('429') || 
        error.status === 'RESOURCE_EXHAUSTED' || 
        error.message?.toLowerCase().includes('quota');

      if (isQuotaError && i < maxRetries) {
        const delay = initialDelay * Math.pow(2, i);
        console.warn(`Quota exceeded. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export const generateAcademicContent = async (input: AcademicInput) => {
  // Use gemini-3-pro-preview for high-quality academic reasoning
  const modelName = 'gemini-3-pro-preview';
  const ai = getAiClient();
  
  const systemInstruction = `
    As an AI-powered Secure Academic Content Generator, generate professional academic material.
    FORMATTING RULES:
    1. DO NOT use Markdown symbols like "**", "###", or "* " for bullets.
    2. Use standard plain text capitalization for headers (e.g., SESSION NOTES).
    3. Use standard numbering (1., 2., 3.) and bullet points (•) for lists.
    4. For the closing motivation line, wrap it EXACTLY like this: [MOTIVATION] your message here [/MOTIVATION].
  `;

  let prompt = `
    Teacher Name: ${input.teacherName}
    Contact: ${input.teacherContact}
    Subject: ${input.subject}
    Grade: ${input.grade}
  `;

  if (input.chapter) {
    prompt += `\n    Topic/Chapter Focus: ${input.chapter}`;
  }

  const config: any = {
    systemInstruction,
    temperature: 0.7,
    thinkingConfig: { thinkingBudget: 4000 }
  };

  if (input.link) {
    prompt += `\n\nREFERENCE LINK: ${input.link}\nPlease process this source.`;
    config.tools = [{ googleSearch: {} }];
  }

  if (input.fileContent) {
    prompt += `\n\nIMPORTANT: Use file (${input.fileContent.fileName}) as source.`;
    if (input.chapter) {
      prompt += `\nFOCUS EXCLUSIVELY on "${input.chapter}".`;
    }
  }

  // Set task-specific instructions
  if (input.contentType === ContentType.SESSION_NOTES) {
    prompt += `\n\nTask: Generate SESSION NOTES. Include Key Concepts, Explanations, and Practice Questions.`;
  } else if (input.contentType === ContentType.SESSION_PLAN) {
    prompt += `\n\nTask: Generate a SESSION PLAN. Include Objectives, Time, Delivery, and Assessment.`;
  } else {
    prompt += `\n\nTask: Generate a QUESTION PAPER. 
      Difficulty: ${input.difficulty}
      Question Types: ${input.questionTypes}
      Duration: ${input.duration}
      Include an Answer Key at the end.`;
  }

  const parts: any[] = [{ text: prompt }];
  
  if (input.fileContent) {
    const isSupportedInline = input.fileContent.mimeType.startsWith('image/') || input.fileContent.mimeType === 'application/pdf';
    if (isSupportedInline) {
      parts.unshift({
        inlineData: { data: input.fileContent.data, mimeType: input.fileContent.mimeType }
      });
    } else {
      parts[parts.length-1].text += `\n\nFile Content:\n${input.fileContent.data}`;
    }
  }

  try {
    // Wrap the API call with the retry logic and explicitly type the response to fix 'unknown' type errors
    const response: GenerateContentResponse = await withRetry(() => ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: config,
    }));

    // Safely extract grounding information from the response candidates
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Grounding Source',
      uri: chunk.web?.uri
    })).filter((s: any) => s.uri);

    return {
      text: response.text,
      sources: sources
    };
  } catch (error: any) {
    console.error("Content generation failed after retries:", error);
    
    if (error.message?.includes('429') || error.status === 'RESOURCE_EXHAUSTED' || error.message?.toLowerCase().includes('quota')) {
      throw new Error("QUOTA_EXHAUSTED: The AI service is currently at its limit. Please wait a minute before trying again.");
    }
    
    throw error;
  }
};
