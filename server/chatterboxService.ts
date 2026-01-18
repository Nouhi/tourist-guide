const SEGMIND_API_URL = "https://api.segmind.com/v1/chatterbox-tts";

// Default reference audio for consistent voice
const DEFAULT_REFERENCE_AUDIO = "https://segmind-resources.s3.amazonaws.com/input/ef2a2b5c-3e3a-4051-a437-20a72bf175de-sample_audio.mp3";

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

  const response = await fetch(SEGMIND_API_URL, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      reference_audio: DEFAULT_REFERENCE_AUDIO,
      exaggeration: 0.5,
      temperature: 0.8,
      seed: 42,
      cfg_weight: 0.5,
      min_p: 0.05,
      top_p: 1,
      repetition_penalty: 1.2,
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
