import OpenAI from "openai";
import { AI_CONFIG, LANGUAGE_CONFIG, TOUR_GUIDE_PROMPT } from "@shared/config";

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    if (!isAIConfigured()) {
      throw new Error("OpenAI is not configured. Please set AI_INTEGRATIONS_OPENAI_API_KEY and AI_INTEGRATIONS_OPENAI_BASE_URL environment variables.");
    }
    openaiClient = new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    });
  }
  return openaiClient;
}

export async function generateTourGuideSummary(
  title: string,
  content: string,
  language: string = "en"
): Promise<string> {
  const targetLanguage = LANGUAGE_CONFIG.NAMES[language as keyof typeof LANGUAGE_CONFIG.NAMES] || "English";

  const openai = getOpenAIClient();
  const response = await openai.chat.completions.create({
    model: AI_CONFIG.MODEL,
    messages: [
      {
        role: "system",
        content: TOUR_GUIDE_PROMPT.SYSTEM,
      },
      {
        role: "user",
        content: `Create a tour guide narration in ${targetLanguage} for the following location:

Title: ${title}

Wikipedia excerpt:
${content}

Please generate an engaging tour guide script in ${targetLanguage}.`,
      },
    ],
    max_tokens: AI_CONFIG.MAX_TOKENS,
    temperature: AI_CONFIG.TEMPERATURE,
  });

  return response.choices[0]?.message?.content || content;
}

export function isAIConfigured(): boolean {
  return !!(
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY &&
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
  );
}
