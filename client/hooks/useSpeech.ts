import { useState, useCallback, useEffect } from "react";
import * as Speech from "expo-speech";
import { AudioState, LanguageCode, VOICE_MAP } from "@/lib/types";

export function useSpeech() {
  const [audioState, setAudioState] = useState<AudioState>("idle");
  const [currentText, setCurrentText] = useState<string>("");

  const speak = useCallback(
    async (text: string, language: LanguageCode = "en") => {
      try {
        await Speech.stop();

        setCurrentText(text);
        setAudioState("playing");

        await Speech.speak(text, {
          language: VOICE_MAP[language],
          rate: 0.9,
          pitch: 1.0,
          onStart: () => setAudioState("playing"),
          onDone: () => {
            setAudioState("idle");
            setCurrentText("");
          },
          onStopped: () => {
            setAudioState("idle");
            setCurrentText("");
          },
          onError: () => {
            setAudioState("idle");
            setCurrentText("");
          },
        });
      } catch (error) {
        console.error("Error speaking:", error);
        setAudioState("idle");
        setCurrentText("");
      }
    },
    []
  );

  const stop = useCallback(async () => {
    try {
      await Speech.stop();
      setAudioState("idle");
      setCurrentText("");
    } catch (error) {
      console.error("Error stopping speech:", error);
    }
  }, []);

  const pause = useCallback(async () => {
    try {
      await Speech.pause();
      setAudioState("paused");
    } catch (error) {
      console.error("Error pausing speech:", error);
    }
  }, []);

  const resume = useCallback(async () => {
    try {
      await Speech.resume();
      setAudioState("playing");
    } catch (error) {
      console.error("Error resuming speech:", error);
    }
  }, []);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  return {
    audioState,
    currentText,
    speak,
    stop,
    pause,
    resume,
    isPlaying: audioState === "playing",
    isPaused: audioState === "paused",
    isIdle: audioState === "idle",
  };
}
