/**
 * Centralized configuration constants for the Tourist Guide application
 * All hardcoded values should be defined here for easy maintenance
 */

/**
 * Wikipedia API Configuration
 */
export const WIKIPEDIA_CONFIG = {
  /** Search radius in meters for nearby places */
  SEARCH_RADIUS: 5000,
  /** Maximum number of results to fetch from Wikipedia API */
  MAX_RESULTS: 100,
  /** Maximum number of results to return to client */
  MAX_CLIENT_RESULTS: 30,
  /** Cache time-to-live in milliseconds (5 minutes) */
  CACHE_TTL: 5 * 60 * 1000,
  /** Minimum interval between API requests in milliseconds (rate limiting) */
  MIN_REQUEST_INTERVAL: 500,
  /** Number of retry attempts for failed requests */
  RETRY_ATTEMPTS: 4,
  /** Initial delay before retry in milliseconds */
  RETRY_DELAY: 2000,
  /** City search radius in meters */
  CITY_SEARCH_RADIUS: 10000,
  /** Maximum city search results */
  CITY_SEARCH_LIMIT: 20,
} as const;

/**
 * AI/OpenAI Configuration
 */
export const AI_CONFIG = {
  /** OpenAI model to use for tour guide summaries */
  MODEL: "gpt-4o-mini",
  /** Maximum tokens for AI responses */
  MAX_TOKENS: 400,
  /** Temperature for AI responses (0-1, higher = more creative) */
  TEMPERATURE: 0.7,
  /** Target word count for tour guide summaries */
  TARGET_WORD_COUNT: {
    MIN: 100,
    MAX: 200,
  },
} as const;

/**
 * ElevenLabs Text-to-Speech Configuration
 */
export const ELEVENLABS_CONFIG = {
  /** API base URL */
  API_URL: "https://api.elevenlabs.io/v1",
  /** Model ID for multilingual voice synthesis */
  MODEL_ID: "eleven_multilingual_v2",
  /** Default voice ID (Rachel - American Female) */
  DEFAULT_VOICE_ID: "21m00Tcm4TlvDq8ikWAM",
  /** Maximum text length for TTS (characters) */
  MAX_TEXT_LENGTH: 5000,
  /** Voice synthesis settings */
  VOICE_SETTINGS: {
    stability: 0.5,
    similarity_boost: 0.75,
    speed: 1.0,
  },
} as const;

/**
 * Default ElevenLabs voices
 */
export const DEFAULT_ELEVENLABS_VOICES = [
  { voice_id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Calm" } },
  { voice_id: "EXAVITQu4vr4xnSDxMaL", name: "Bella", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Soft" } },
  { voice_id: "ErXwobaYiN019PkySvjV", name: "Antoni", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Well-rounded" } },
  { voice_id: "MF3mGyEYCl7XYWbV9V6O", name: "Elli", category: "premade", labels: { accent: "American", gender: "Female", age: "Young", description: "Emotional" } },
  { voice_id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Deep" } },
  { voice_id: "VR6AewLTigWG4xSOukaG", name: "Arnold", category: "premade", labels: { accent: "American", gender: "Male", age: "Middle-aged", description: "Crisp" } },
  { voice_id: "pNInz6obpgDQGcFmaJgB", name: "Adam", category: "premade", labels: { accent: "American", gender: "Male", age: "Middle-aged", description: "Deep" } },
  { voice_id: "yoZ06aMxZJJ28mfd3POQ", name: "Sam", category: "premade", labels: { accent: "American", gender: "Male", age: "Young", description: "Raspy" } },
] as const;

/**
 * Chatterbox/Segmind TTS Configuration
 */
export const CHATTERBOX_CONFIG = {
  /** API URL */
  API_URL: "https://api.segmind.com/v1/chatterbox-tts",
  /** Default reference audio for consistent voice */
  DEFAULT_REFERENCE_AUDIO: "https://segmind-resources.s3.amazonaws.com/input/ef2a2b5c-3e3a-4051-a437-20a72bf175de-sample_audio.mp3",
  /** TTS generation parameters */
  PARAMS: {
    exaggeration: 0.5,
    temperature: 0.8,
    seed: 42,
    cfg_weight: 0.5,
    min_p: 0.05,
    top_p: 1,
    repetition_penalty: 1.2,
  },
} as const;

/**
 * Language Configuration
 */
export const LANGUAGE_CONFIG = {
  /** Supported languages */
  SUPPORTED: ["en", "fr", "es"] as const,
  /** Default language */
  DEFAULT: "en" as const,
  /** Language display names */
  NAMES: {
    en: "English",
    fr: "French",
    es: "Spanish",
  } as const,
  /** Voice mappings for browser speech synthesis */
  VOICE_MAP: {
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
  } as const,
} as const;

/**
 * API Rate Limiting Configuration
 */
export const RATE_LIMIT_CONFIG = {
  /** HTTP 429 (Too Many Requests) status code */
  TOO_MANY_REQUESTS: 429,
  /** Exponential backoff multiplier */
  BACKOFF_MULTIPLIER: 2,
} as const;

/**
 * Cache Configuration
 */
export const CACHE_CONFIG = {
  /** Coordinate rounding precision (decimal places) */
  COORDINATE_PRECISION: {
    NEARBY: 2,     // ~1km precision
    CITY: 1,       // ~10km precision
    DETAILED: 3,   // ~100m precision
  },
} as const;

/**
 * Tour Guide Prompt Configuration
 */
export const TOUR_GUIDE_PROMPT = {
  SYSTEM: `You are an enthusiastic and knowledgeable tour guide. Your job is to transform Wikipedia article excerpts into engaging, conversational tour guide narrations.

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
- Exceed 200 words`,
} as const;
