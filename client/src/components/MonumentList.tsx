import { useState, useEffect } from "react";
import { Play, Pause, Landmark, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";

interface MonumentListItemProps {
  monument: Monument;
  language: LanguageCode;
  audioState: AudioState;
  currentPlayingId: number | null;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, monumentId: number) => void;
  onClick: (monument: Monument) => void;
}

function MonumentListItem({
  monument,
  language,
  audioState,
  currentPlayingId,
  isAudioSupported,
  onTogglePlayPause,
  onClick,
}: MonumentListItemProps) {
  const [detail, setDetail] = useState<MonumentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchPlaceDetails(monument.pageid, language)
      .then((data) => setDetail(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [monument.pageid, language]);

  const isPlaying = audioState === "playing" && currentPlayingId === monument.pageid;
  const hasText = detail?.extract && detail.extract.trim().length > 0 && detail.extract !== "No description available.";

  return (
    <div
      className="flex items-center gap-3 p-3 border-b last:border-b-0 hover-elevate active-elevate-2 cursor-pointer"
      onClick={() => onClick(monument)}
      data-testid={`list-item-${monument.pageid}`}
    >
      <div className="w-16 h-16 flex-shrink-0 rounded-md overflow-hidden bg-muted">
        {loading ? (
          <Skeleton className="w-full h-full" />
        ) : detail?.thumbnail ? (
          <img
            src={detail.thumbnail.source}
            alt={monument.title}
            className="w-full h-full object-cover"
            data-testid={`img-list-${monument.pageid}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
            <Landmark className="w-6 h-6 text-primary/50" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4
          className="font-medium text-sm truncate"
          data-testid={`text-list-title-${monument.pageid}`}
        >
          {monument.title}
        </h4>
        {monument.dist && (
          <p className="text-xs text-muted-foreground">
            {monument.dist < 1000
              ? `${Math.round(monument.dist)}m away`
              : `${(monument.dist / 1000).toFixed(1)}km away`}
          </p>
        )}
      </div>

      {isAudioSupported && (
        <Button
          size="icon"
          variant={isPlaying ? "default" : "outline"}
          className={`flex-shrink-0 ${isPlaying ? "animate-pulse" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            if (hasText && detail?.extract) {
              onTogglePlayPause(detail.extract, language, monument.pageid);
            }
          }}
          disabled={loading || !hasText}
          data-testid={`button-list-audio-${monument.pageid}`}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4" />
          )}
        </Button>
      )}
    </div>
  );
}

interface MonumentListProps {
  monuments: Monument[];
  language: LanguageCode;
  audioState: AudioState;
  currentPlayingId: number | null;
  isAudioSupported: boolean;
  isLoading: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, monumentId: number) => void;
  onMonumentClick: (monument: Monument) => void;
}

export function MonumentList({
  monuments,
  language,
  audioState,
  currentPlayingId,
  isAudioSupported,
  isLoading,
  onTogglePlayPause,
  onMonumentClick,
}: MonumentListProps) {
  const top10 = monuments.slice(0, 10);

  return (
    <div className="h-full flex flex-col bg-background border-t">
      <div className="px-4 py-2 border-b bg-muted/30">
        <h3 className="font-semibold text-sm" data-testid="text-nearby-title">
          Nearby Places
        </h3>
        <p className="text-xs text-muted-foreground">
          {isLoading ? "Searching..." : `${top10.length} closest monuments`}
        </p>
      </div>

      <ScrollArea className="flex-1">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-16 h-16 rounded-md" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="w-9 h-9 rounded-md" />
              </div>
            ))}
          </div>
        ) : top10.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Landmark className="w-10 h-10 mb-2 opacity-50" />
            <p className="text-sm">No monuments found nearby</p>
          </div>
        ) : (
          <div>
            {top10.map((monument) => (
              <MonumentListItem
                key={monument.pageid}
                monument={monument}
                language={language}
                audioState={audioState}
                currentPlayingId={currentPlayingId}
                isAudioSupported={isAudioSupported}
                onTogglePlayPause={onTogglePlayPause}
                onClick={onMonumentClick}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
