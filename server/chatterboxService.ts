import { CHATTERBOX_CONFIG } from "@shared/config";

export interface ChatterboxResult {
  buffer: Buffer;
  contentType: string;
}

export function isChatterboxConfigured(): boolean {
  return !!process.env.SEGMIND_API_KEY;
}

export async function generateChatterboxSpeech(
  text: string,
  language: string = "en"
): Promise<ChatterboxResult> {
  const apiKey = process.env.SEGMIND_API_KEY;
  
  if (!apiKey) {
    throw new Error("Segmind API key not configured");
  }

  // Note: Chatterbox via Segmind is primarily English-focused
  // The model may not accurately reproduce non-English languages
  // We log a warning but proceed with the request
  if (language !== "en") {
    console.log(`Chatterbox: Requested language '${language}' - note that output quality may vary for non-English text`);
  }

  const response = await fetch(CHATTERBOX_CONFIG.API_URL, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      reference_audio: CHATTERBOX_CONFIG.DEFAULT_REFERENCE_AUDIO,
      ...CHATTERBOX_CONFIG.PARAMS,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Chatterbox API error:", response.status, errorText);
    throw new Error(`Chatterbox API error: ${response.status}`);
  }

  // Segmind returns JSON with the audio URL or base64
  const result = await response.json();
  
  // The API returns an audio URL - fetch and return the buffer
  if (result.audio_url) {
    const audioResponse = await fetch(result.audio_url);
    if (!audioResponse.ok) {
      throw new Error("Failed to fetch generated audio");
    }
    const arrayBuffer = await audioResponse.arrayBuffer();
    // Determine content type from URL or response
    const contentType = audioResponse.headers.get("content-type") || "audio/mpeg";
    return { 
      buffer: Buffer.from(arrayBuffer), 
      contentType 
    };
  }
  
  // Or it might return base64 audio directly (typically MP3)
  if (result.audio) {
    return { 
      buffer: Buffer.from(result.audio, "base64"), 
      contentType: "audio/mpeg" 
    };
  }

  throw new Error("Unexpected Chatterbox API response format");
}
