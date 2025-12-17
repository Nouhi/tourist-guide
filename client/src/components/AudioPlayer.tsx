import { Play, Pause, Square, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AudioState, LanguageCode } from "@shared/schema";

interface AudioPlayerProps {
  text: string;
  language: LanguageCode;
  audioState: AudioState;
  isSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, title?: string) => void;
  onStop: () => void;
  title?: string;
}

export function AudioPlayer({
  text,
  language,
  audioState,
  isSupported,
  onTogglePlayPause,
  onStop,
  title,
}: AudioPlayerProps) {
  const hasText = text && text.trim().length > 0 && text !== "No description available.";

  if (!isSupported) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-muted-foreground">
        <Volume2 className="w-5 h-5" />
        <span className="text-sm">Audio not supported in this browser</span>
      </div>
    );
  }

  if (!hasText) {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-muted-foreground">
        <VolumeX className="w-5 h-5" />
        <span className="text-sm">No audio available for this content</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-4 py-4">
      {audioState !== "idle" && (
        <Button
          size="icon"
          variant="outline"
          onClick={onStop}
          className="w-12 h-12 rounded-full"
          aria-label="Stop audio"
          data-testid="button-audio-stop"
        >
          <Square className="w-5 h-5" />
        </Button>
      )}
      
      <Button
        size="icon"
        variant="default"
        onClick={() => onTogglePlayPause(text, language, title)}
        className={`w-16 h-16 rounded-full shadow-lg ${
          audioState === "playing" ? "animate-pulse" : ""
        }`}
        aria-label={audioState === "playing" ? "Pause audio" : "Play audio guide"}
        data-testid="button-audio-play"
      >
        {audioState === "playing" ? (
          <Pause className="w-8 h-8" />
        ) : (
          <Play className="w-8 h-8 ml-1" />
        )}
      </Button>

      {audioState === "playing" && (
        <div className="flex items-center gap-1">
          <div className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: "0ms" }} />
          <div className="w-1 h-6 bg-primary rounded-full animate-pulse" style={{ animationDelay: "150ms" }} />
          <div className="w-1 h-5 bg-primary rounded-full animate-pulse" style={{ animationDelay: "300ms" }} />
          <div className="w-1 h-7 bg-primary rounded-full animate-pulse" style={{ animationDelay: "450ms" }} />
          <div className="w-1 h-4 bg-primary rounded-full animate-pulse" style={{ animationDelay: "600ms" }} />
        </div>
      )}
    </div>
  );
}
