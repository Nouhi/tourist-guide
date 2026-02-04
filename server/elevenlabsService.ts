import type { LanguageCode } from "@shared/schema";
import { ELEVENLABS_CONFIG, DEFAULT_ELEVENLABS_VOICES } from "@shared/config";

export interface Voice {
  voice_id: string;
  name: string;
  category: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

export async function getVoices(): Promise<Voice[]> {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return DEFAULT_ELEVENLABS_VOICES as unknown as Voice[];
  }

  try {
    const response = await fetch(`${ELEVENLABS_CONFIG.API_URL}/voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
    });

    if (!response.ok) {
      console.error(`ElevenLabs voices API returned ${response.status}, using default voices`);
      return DEFAULT_ELEVENLABS_VOICES as unknown as Voice[];
    }

    const data = await response.json();
    return data.voices || DEFAULT_ELEVENLABS_VOICES;
  } catch (error) {
    console.error("Failed to fetch voices from ElevenLabs, using defaults:", error);
    return DEFAULT_ELEVENLABS_VOICES as unknown as Voice[];
  }
}

export async function generateSpeech(
  text: string,
  language: LanguageCode,
  voiceId?: string
): Promise<Buffer> {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY is not configured");
  }

  const selectedVoiceId = voiceId || ELEVENLABS_CONFIG.DEFAULT_VOICE_ID;

  const response = await fetch(`${ELEVENLABS_CONFIG.API_URL}/text-to-speech/${selectedVoiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: text.substring(0, ELEVENLABS_CONFIG.MAX_TEXT_LENGTH),
      model_id: ELEVENLABS_CONFIG.MODEL_ID,
      voice_settings: ELEVENLABS_CONFIG.VOICE_SETTINGS,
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
