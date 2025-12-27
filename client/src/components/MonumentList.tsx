import { useState, useEffect } from "react";
import { Play, Pause, Landmark, MapPin, Navigation, MapPinned } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import type { Monument, MonumentDetail, LanguageCode, AudioState, CityInfo } from "@shared/schema";

interface MonumentListItemProps {
  monument: Monument;
  language: LanguageCode;
  audioState: AudioState;
  currentPlayingId: number | null;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, monumentId: number, title?: string) => void;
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

  const distanceText = monument.dist 
    ? monument.dist < 1000
      ? `${Math.round(monument.dist)}m`
      : `${(monument.dist / 1000).toFixed(1)}km`
    : null;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 hover-elevate active-elevate-2 cursor-pointer"
      onClick={() => onClick(monument)}
      data-testid={`list-item-${monument.pageid}`}
    >
      <div className="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-muted shadow-sm">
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
            <Landmark className="w-5 h-5 text-primary/50" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4
          className="font-medium text-sm truncate leading-tight"
          data-testid={`text-list-title-${monument.pageid}`}
        >
          {monument.title}
        </h4>
        {distanceText && (
          <div className="flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{distanceText}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 flex-shrink-0">
        <Button
          size="icon"
          variant="ghost"
          onClick={(e) => {
            e.stopPropagation();
            const url = `https://www.google.com/maps/dir/?api=1&destination=${monument.lat},${monument.lon}`;
            window.open(url, '_blank');
          }}
          data-testid={`button-list-directions-${monument.pageid}`}
        >
          <Navigation className="w-4 h-4" />
        </Button>
        {isAudioSupported && (
          <Button
            size="icon"
            variant={isPlaying ? "default" : "ghost"}
            className={isPlaying ? "animate-pulse" : ""}
            onClick={(e) => {
              e.stopPropagation();
              if (hasText && detail?.extract) {
                onTogglePlayPause(detail.extract, language, monument.pageid, monument.title);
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
  cityInfo: CityInfo | null;
  isCityLoading: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, monumentId: number, title?: string) => void;
  onMonumentClick: (monument: Monument) => void;
}

export function MonumentList({
  monuments,
  language,
  audioState,
  currentPlayingId,
  isAudioSupported,
  isLoading,
  cityInfo,
  isCityLoading,
  onTogglePlayPause,
  onMonumentClick,
}: MonumentListProps) {
  const top10 = monuments.slice(0, 10);

  return (
    <div className="h-full flex flex-col bg-background">
      <ScrollArea className="flex-1">
        {/* City Description Section */}
        {isCityLoading ? (
          <div className="px-4 py-3 border-b">
            <div className="flex items-center gap-2 mb-2">
              <Skeleton className="w-4 h-4 rounded" />
              <Skeleton className="h-4 w-32" />
            </div>
            <Skeleton className="h-3 w-full mb-1" />
            <Skeleton className="h-3 w-3/4" />
          </div>
        ) : cityInfo ? (
          <div className="px-4 py-3 border-b bg-muted/30">
            <div className="flex items-center gap-2 mb-2">
              <MapPinned className="w-4 h-4 text-primary" />
              <h3 className="font-semibold text-sm" data-testid="text-city-name">
                {cityInfo.name}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3" data-testid="text-city-description">
              {cityInfo.description}
            </p>
          </div>
        ) : null}

        {/* Monuments Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-2 bg-muted/50 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm" data-testid="text-nearby-title">
              Historical Sites
            </h3>
          </div>
          <Badge variant="secondary" className="text-xs">
            {isLoading ? "..." : top10.length}
          </Badge>
        </div>
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-14 h-14 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="w-9 h-9 rounded-md" />
              </div>
            ))}
          </div>
        ) : top10.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-6 text-muted-foreground">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Landmark className="w-6 h-6 opacity-50" />
            </div>
            <p className="text-sm font-medium">No monuments nearby</p>
            <p className="text-xs mt-1">Try exploring a different area</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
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
