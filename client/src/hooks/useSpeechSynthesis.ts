import { useState, useEffect, useCallback, useRef } from "react";
import type { AudioState, LanguageCode } from "@shared/schema";
import { getVoiceForLanguage } from "@/lib/wikipediaService";

export function useSpeechSynthesis() {
  const [audioState, setAudioState] = useState<AudioState>("idle");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSupported, setIsSupported] = useState(true);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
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
    };
  }, []);

  const findVoice = useCallback((lang: LanguageCode): SpeechSynthesisVoice | null => {
    const voiceLang = getVoiceForLanguage(lang);
    
    // Try to find exact match
    let voice = voices.find(v => v.lang === voiceLang);
    
    // Try partial match
    if (!voice) {
      voice = voices.find(v => v.lang.startsWith(lang));
    }
    
    // Fallback to any English voice for English
    if (!voice && lang === "en") {
      voice = voices.find(v => v.lang.startsWith("en"));
    }
    
    return voice || null;
  }, [voices]);

  const speak = useCallback((text: string, lang: LanguageCode) => {
    if (!window.speechSynthesis || !text) return;

    // Cancel any ongoing speech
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

  const pause = useCallback(() => {
    if (window.speechSynthesis && audioState === "playing") {
      window.speechSynthesis.pause();
    }
  }, [audioState]);

  const resume = useCallback(() => {
    if (window.speechSynthesis && audioState === "paused") {
      window.speechSynthesis.resume();
    }
  }, [audioState]);

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setAudioState("idle");
    }
  }, []);

  const togglePlayPause = useCallback((text: string, lang: LanguageCode) => {
    if (audioState === "idle") {
      speak(text, lang);
    } else if (audioState === "playing") {
      pause();
    } else if (audioState === "paused") {
      resume();
    }
  }, [audioState, speak, pause, resume]);

  return {
    audioState,
    isSupported,
    speak,
    pause,
    resume,
    stop,
    togglePlayPause,
    hasVoiceForLanguage: (lang: LanguageCode) => findVoice(lang) !== null,
  };
}
