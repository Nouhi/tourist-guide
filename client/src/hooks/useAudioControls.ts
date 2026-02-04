import { useState, useCallback } from "react";
import { useSpeechSynthesis, type VoiceProvider, type ProvidersStatus } from "@/hooks/useSpeechSynthesis";
import type { Voice } from "@/components/VoiceSelectorDialog";
import type { LanguageCode, AudioState } from "@shared/schema";

interface PendingPlayText {
  text: string;
  lang: LanguageCode;
  monumentId?: number;
}

interface UseAudioControlsReturn {
  // Audio state
  audioState: AudioState;
  isSupported: boolean;
  isLoading: boolean;
  currentPlayingId: number | null;

  // Voice selection
  selectedVoice: Voice | null;
  showVoiceSelector: boolean;
  providers: ProvidersStatus;
  selectedProvider: VoiceProvider;

  // Actions
  setShowVoiceSelector: (show: boolean) => void;
  setSelectedProvider: (provider: VoiceProvider) => void;
  handleVoiceSelect: (voice: Voice) => void;
  handleListPlayPause: (text: string, lang: LanguageCode, monumentId: number, title?: string) => void;
  handleMapPlayPause: (text: string, lang: LanguageCode, title?: string) => void;
  handleStopAudio: () => void;
  stopAudioAndReset: () => void;
}

/**
 * Custom hook for managing audio playback controls
 * Handles voice selection, play/pause, and audio state
 */
export function useAudioControls(): UseAudioControlsReturn {
  const [currentPlayingId, setCurrentPlayingId] = useState<number | null>(null);
  const [showVoiceSelector, setShowVoiceSelector] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<Voice | null>(null);
  const [pendingPlayText, setPendingPlayText] = useState<PendingPlayText | null>(null);

  const {
    audioState,
    isSupported: isAudioSupported,
    isLoading: isAudioLoading,
    providers,
    selectedProvider,
    setSelectedProvider,
    togglePlayPause,
    stop: stopAudio,
  } = useSpeechSynthesis();

  // Handle play/pause from monument list
  const handleListPlayPause = useCallback(
    (text: string, lang: LanguageCode, monumentId: number, title?: string) => {
      if (currentPlayingId === monumentId && audioState === "playing") {
        togglePlayPause(text, lang, selectedVoice?.voice_id, title);
      } else if (currentPlayingId === monumentId && audioState === "paused") {
        togglePlayPause(text, lang, selectedVoice?.voice_id, title);
      } else {
        stopAudio();
        setCurrentPlayingId(monumentId);
        setTimeout(() => togglePlayPause(text, lang, selectedVoice?.voice_id, title), 50);
      }
    },
    [currentPlayingId, audioState, togglePlayPause, stopAudio, selectedVoice]
  );

  // Handle play/pause from map or bottom sheet
  const handleMapPlayPause = useCallback(
    (text: string, lang: LanguageCode, title?: string) => {
      if (audioState === "playing" || audioState === "paused") {
        togglePlayPause(text, lang, selectedVoice?.voice_id, title);
      } else {
        setCurrentPlayingId(null);
        togglePlayPause(text, lang, selectedVoice?.voice_id, title);
      }
    },
    [togglePlayPause, selectedVoice, audioState]
  );

  // Handle voice selection
  const handleVoiceSelect = useCallback(
    (voice: Voice) => {
      setSelectedVoice(voice);
      setShowVoiceSelector(false);
      if (pendingPlayText) {
        stopAudio();
        if (pendingPlayText.monumentId !== undefined) {
          setCurrentPlayingId(pendingPlayText.monumentId);
        }
        setTimeout(() => {
          togglePlayPause(pendingPlayText.text, pendingPlayText.lang, voice.voice_id);
          setPendingPlayText(null);
        }, 50);
      }
    },
    [pendingPlayText, togglePlayPause, stopAudio]
  );

  // Stop audio and reset state
  const handleStopAudio = useCallback(() => {
    stopAudio();
    setCurrentPlayingId(null);
  }, [stopAudio]);

  // Stop audio and reset current playing ID (used on language change)
  const stopAudioAndReset = useCallback(() => {
    stopAudio();
    setCurrentPlayingId(null);
  }, [stopAudio]);

  return {
    audioState,
    isSupported: isAudioSupported,
    isLoading: isAudioLoading,
    currentPlayingId,
    selectedVoice,
    showVoiceSelector,
    providers,
    selectedProvider,
    setShowVoiceSelector,
    setSelectedProvider,
    handleVoiceSelect,
    handleListPlayPause,
    handleMapPlayPause,
    handleStopAudio,
    stopAudioAndReset,
  };
}
