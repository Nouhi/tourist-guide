import type { LanguageCode } from "@shared/schema";

const ELEVENLABS_API_URL = "https://api.elevenlabs.io/v1";

const MODEL_ID = "eleven_multilingual_v2";

export interface Voice {
  voice_id: string;
  name: string;
  category: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

const DEFAULT_VOICES: Voice[] = [
  { voice_id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Calm" } },
  { voice_id: "EXAVITQu4vr4xnSDxMaL", name: "Bella", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Soft" } },
  { voice_id: "ErXwobaYiN019PkySvjV", name: "Antoni", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Well-rounded" } },
  { voice_id: "MF3mGyEYCl7XYWbV9V6O", name: "Elli", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Emotional" } },
  { voice_id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Deep" } },
  { voice_id: "VR6AewLTigWG4xSOukaG", name: "Arnold", category: "premade", labels: { accent: "American", gender: "Male", age: "Middle-aged", description: "Crisp" } },
  { voice_id: "pNInz6obpgDQGcFmaJgB", name: "Adam", category: "premade", labels: { accent: "American", gender: "Male", age: "Middle-aged", description: "Deep" } },
  { voice_id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Raspy" } },
];

export async function getVoices(): Promise<Voice[]> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  
  if (!apiKey) {
    return DEFAULT_VOICES;
  }

  try {
    const response = await fetch(`${ELEVENLABS_API_URL}/voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
    });

    if (!response.ok) {
      console.error(`ElevenLabs voices API returned ${response.status}, using default voices`);
      return DEFAULT_VOICES;
    }

    const data = await response.json();
    return data.voices || DEFAULT_VOICES;
  } catch (error) {
    console.error("Failed to fetch voices from ElevenLabs, using defaults:", error);
    return DEFAULT_VOICES;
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

  const selectedVoiceId = voiceId || "21m00Tcm4TlvDq8ikWAM"; // Default to Rachel
  
  const response = await fetch(`${ELEVENLABS_API_URL}/text-to-speech/${selectedVoiceId}`, {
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
