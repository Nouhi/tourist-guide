import { useState, useEffect, useCallback, useRef } from "react";
import type { AudioState, LanguageCode } from "@shared/schema";
import { getVoiceForLanguage } from "@/lib/wikipediaService";

export type VoiceProvider = "elevenlabs" | "chatterbox";

export interface ProvidersStatus {
  elevenlabs: boolean;
  chatterbox: boolean;
}

async function checkProvidersAvailable(): Promise<ProvidersStatus> {
  try {
    const response = await fetch("/api/speech/status");
    const data = await response.json();
    return data.providers || { elevenlabs: false, chatterbox: false };
  } catch {
    return { elevenlabs: false, chatterbox: false };
  }
}

async function generateSpeech(
  text: string, 
  language: LanguageCode, 
  provider: VoiceProvider,
  voiceId?: string
): Promise<Blob> {
  const response = await fetch("/api/speech/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, language, voiceId, provider }),
  });

  if (!response.ok) {
    throw new Error("Failed to generate speech");
  }

  return await response.blob();
}

async function generateTourGuideSummary(title: string, content: string, language: LanguageCode): Promise<string> {
  try {
    const response = await fetch("/api/ai/tour-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, language }),
    });

    if (!response.ok) {
      console.log("AI summary not available, using original content");
      return content;
    }

    const data = await response.json();
    return data.summary || content;
  } catch (error) {
    console.log("AI summary error, using original content:", error);
    return content;
  }
}

export function useSpeechSynthesis() {
  const [audioState, setAudioState] = useState<AudioState>("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const [providers, setProviders] = useState<ProvidersStatus>({ elevenlabs: false, chatterbox: false });
  const [selectedProvider, setSelectedProvider] = useState<VoiceProvider>("elevenlabs");
  const [isLoading, setIsLoading] = useState(false);
  
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    checkProvidersAvailable().then((status) => {
      setProviders(status);
      // Default to first available provider
      if (status.elevenlabs) {
        setSelectedProvider("elevenlabs");
      } else if (status.chatterbox) {
        setSelectedProvider("chatterbox");
      }
    });

    if (!window.speechSynthesis) {
      setIsSupported(false);
      return;
    }

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  const findVoice = useCallback((lang: LanguageCode): SpeechSynthesisVoice | null => {
    const voiceLang = getVoiceForLanguage(lang);
    let voice = voices.find(v => v.lang === voiceLang);
    if (!voice) {
      voice = voices.find(v => v.lang.startsWith(lang));
    }
    if (!voice && lang === "en") {
      voice = voices.find(v => v.lang.startsWith("en"));
    }
    return voice || null;
  }, [voices]);

  const speakWithWebSpeech = useCallback((text: string, lang: LanguageCode) => {
    if (!window.speechSynthesis || !text) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = findVoice(lang);
    
    if (voice) {
      utterance.voice = voice;
    }
    
    utterance.lang = getVoiceForLanguage(lang);
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => setAudioState("playing");
    utterance.onend = () => setAudioState("idle");
    utterance.onerror = () => setAudioState("idle");
    utterance.onpause = () => setAudioState("paused");
    utterance.onresume = () => setAudioState("playing");

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [findVoice]);

  const speakWithProvider = useCallback(async (text: string, lang: LanguageCode, provider: VoiceProvider, voiceId?: string, title?: string) => {
    if (!text) return;

    // Clean up previous audio
    if (audioRef.current) {
      audioRef.current.pause();
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
    }

    setIsLoading(true);
    setAudioState("playing");

    try {
      // Generate AI tour guide summary if title is provided
      let speechText = text;
      if (title) {
        console.log("Generating AI tour guide summary for:", title);
        speechText = await generateTourGuideSummary(title, text, lang);
        console.log("AI summary generated");
      }

      const blob = await generateSpeech(speechText, lang, provider, voiceId);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;

      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setAudioState("idle");
        setIsLoading(false);
      };
      audio.onerror = () => {
        setAudioState("idle");
        setIsLoading(false);
      };
      audio.onpause = () => {
        if (!audio.ended) {
          setAudioState("paused");
        }
      };
      audio.onplay = () => setAudioState("playing");

      setIsLoading(false);
      await audio.play();
    } catch (error) {
      console.error(`${provider} error, falling back to Web Speech:`, error);
      setIsLoading(false);
      speakWithWebSpeech(text, lang);
    }
  }, [speakWithWebSpeech]);

  const speak = useCallback((text: string, lang: LanguageCode, voiceId?: string, title?: string) => {
    const hasProvider = providers.elevenlabs || providers.chatterbox;
    if (hasProvider) {
      speakWithProvider(text, lang, selectedProvider, voiceId, title);
    } else {
      speakWithWebSpeech(text, lang);
    }
  }, [providers, selectedProvider, speakWithProvider, speakWithWebSpeech]);

  const pause = useCallback(() => {
    if (audioState === "playing") {
      const hasProvider = providers.elevenlabs || providers.chatterbox;
      if (hasProvider && audioRef.current) {
        audioRef.current.pause();
      } else if (window.speechSynthesis) {
        window.speechSynthesis.pause();
      }
    }
  }, [audioState, providers]);

  const resume = useCallback(() => {
    if (audioState === "paused") {
      const hasProvider = providers.elevenlabs || providers.chatterbox;
      if (hasProvider && audioRef.current) {
        audioRef.current.play();
      } else if (window.speechSynthesis) {
        window.speechSynthesis.resume();
      }
    }
  }, [audioState, providers]);

  const stop = useCallback(() => {
    const hasProvider = providers.elevenlabs || providers.chatterbox;
    if (hasProvider && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setAudioState("idle");
    setIsLoading(false);
  }, [providers]);

  const togglePlayPause = useCallback((text: string, lang: LanguageCode, voiceId?: string, title?: string) => {
    if (isLoading) return;
    
    if (audioState === "idle") {
      speak(text, lang, voiceId, title);
    } else if (audioState === "playing") {
      pause();
    } else if (audioState === "paused") {
      resume();
    }
  }, [audioState, isLoading, speak, pause, resume]);

  return {
    audioState,
    isSupported: isSupported || providers.elevenlabs || providers.chatterbox,
    isLoading,
    providers,
    selectedProvider,
    setSelectedProvider,
    speak,
    pause,
    resume,
    stop,
    togglePlayPause,
    hasVoiceForLanguage: (lang: LanguageCode) => providers.elevenlabs || providers.chatterbox || findVoice(lang) !== null,
  };
}
