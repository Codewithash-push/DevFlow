
import OpenAI from "openai";

import { env } from "../../config/env.js";

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
  timeout: 30_000,
  maxRetries: 2,
});

const AI_MODEL = "gpt-6-luna";

export interface AIResponse {
  success: true;
  answer: string;
}

export async function generateAIResponse(
  prompt: string,
  instructions?: string,
): Promise<AIResponse> {
  const trimmedPrompt = prompt.trim();

  if (!trimmedPrompt) {
    throw new Error("AI prompt cannot be empty");
  }

  if (trimmedPrompt.length > 12_000) {
    throw new Error("AI prompt cannot exceed 12000 characters");
  }

  try {
    const response = await openai.responses.create({
      model: AI_MODEL,

      instructions:
        instructions ??
        `You are DevFlow AI, an intelligent software development assistant.

Help developers with:
- Software development and architecture
- Debugging and error analysis
- Project management
- Task planning and breakdown
- Code explanations
- Issue analysis

Rules:
- Give technically accurate and practical answers.
- Explain complex concepts clearly.
- Use headings and bullet points when useful.
- Provide code examples when requested.
- Never invent project data.
- If information is missing, clearly mention it.
- Keep answers focused and useful.`,

      input: trimmedPrompt,

      max_output_tokens: 800,

      store: false,
    });

    const answer = response.output_text.trim();

    if (!answer) {
      throw new Error("AI returned an empty response");
    }

    return {
      success: true,
      answer,
    };
  } catch (error) {
    console.error("DevFlow AI Service Error:", error);

    if (error instanceof OpenAI.APIError) {
      throw new Error(
        `AI service request failed: ${error.message}`,
      );
    }

    throw error;
  }
}
