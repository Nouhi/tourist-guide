import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const TOUR_GUIDE_SYSTEM_PROMPT = `You are an enthusiastic and knowledgeable tour guide. Your job is to transform Wikipedia article excerpts into engaging, conversational tour guide narrations.

Guidelines:
- Speak directly to the visitor as if you're standing next to them at the location
- Be warm, welcoming, and passionate about the history and significance
- Highlight the most interesting facts and stories
- Keep it concise (2-3 short paragraphs, about 100-150 words)
- Make it sound natural for audio playback - avoid complex sentences
- Start with a welcoming phrase like "Welcome to..." or "Here we are at..."
- End with an interesting fact or invitation to explore

Do NOT:
- Include citations or references
- Use academic or dry language
- Include section headers or bullet points
- Exceed 200 words`;

export async function generateTourGuideSummary(
  title: string,
  content: string,
  language: string = "en"
): Promise<string> {
  const languageNames: Record<string, string> = {
    en: "English",
    fr: "French",
    es: "Spanish",
  };

  const targetLanguage = languageNames[language] || "English";

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: TOUR_GUIDE_SYSTEM_PROMPT,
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
    max_tokens: 400,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content || content;
}

export function isAIConfigured(): boolean {
  return !!(
    process.env.AI_INTEGRATIONS_OPENAI_API_KEY &&
    process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
  );
}
