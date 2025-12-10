import type { LanguageCode } from "@shared/schema";

const ELEVENLABS_API_URL = "https://api.elevenlabs.io/v1/text-to-speech";

const VOICE_IDS: Record<LanguageCode, string> = {
  en: "21m00Tcm4TlvDq8ikWAM", // Rachel - warm, natural English voice
  fr: "pFZP5JQG7iQjIQuC4Bku", // Lily - French voice
  es: "ThT5KcBeYPX3keUQqHPh", // Laura - Spanish voice
};

const MODEL_ID = "eleven_multilingual_v2";

export async function generateSpeech(
  text: string,
  language: LanguageCode
): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY is not configured");
  }

  const voiceId = VOICE_IDS[language] || VOICE_IDS.en;
  
  const response = await fetch(`${ELEVENLABS_API_URL}/${voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: text.substring(0, 5000), // Limit text length
      model_id: MODEL_ID,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        speed: 1.0,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("ElevenLabs API error:", response.status, errorText);
    throw new Error(`ElevenLabs API error: ${response.status}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export function isElevenLabsConfigured(): boolean {
  return !!process.env.ELEVENLABS_API_KEY;
}
