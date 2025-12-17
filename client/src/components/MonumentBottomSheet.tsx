import { useEffect, useState } from "react";
import { X, Landmark, Loader2, ExternalLink, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { AudioPlayer } from "./AudioPlayer";
import { fetchPlaceDetails } from "@/lib/wikipediaService";
import type { Monument, MonumentDetail, LanguageCode, AudioState } from "@shared/schema";

interface MonumentBottomSheetProps {
  monument: Monument | null;
  language: LanguageCode;
  isOpen: boolean;
  onClose: () => void;
  audioState: AudioState;
  isAudioSupported: boolean;
  onTogglePlayPause: (text: string, lang: LanguageCode, title?: string) => void;
  onStopAudio: () => void;
}

export function MonumentBottomSheet({
  monument,
  language,
  isOpen,
  onClose,
  audioState,
  isAudioSupported,
  onTogglePlayPause,
  onStopAudio,
}: MonumentBottomSheetProps) {
  const [detail, setDetail] = useState<MonumentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDetails = () => {
    if (!monument) return;
    
    setLoading(true);
    setDetail(null);
    setError(null);
    
    fetchPlaceDetails(monument.pageid, language)
      .then((data) => {
        setDetail(data);
        setError(null);
      })
      .catch((err) => {
        setError(err.message || "Failed to load details");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (monument && isOpen) {
      loadDetails();
    }
  }, [monument?.pageid, language, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      onStopAudio();
    }
  }, [isOpen, onStopAudio]);

  const wikipediaUrl = monument 
    ? `https://${language}.wikipedia.org/wiki/${encodeURIComponent(monument.title.replace(/ /g, '_'))}`
    : '';

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 z-[1500] bg-black/20"
          aria-hidden="true"
        />
      )}
      
      <div
        className={`fixed bottom-0 left-0 right-0 z-[2000] bg-background rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ maxHeight: "65vh" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="monument-title"
      >
        <div 
          className="flex justify-center pt-3 pb-2 cursor-grab"
          onClick={onClose}
        >
          <div className="w-10 h-1 bg-muted-foreground/30 rounded-full" />
        </div>

        <div className="px-6 pb-2 flex items-center justify-between gap-4">
          <h2 
            id="monument-title" 
            className="text-2xl font-bold truncate flex-1"
            data-testid="text-monument-title"
          >
            {loading ? (
              <Skeleton className="h-8 w-48" />
            ) : (
              detail?.title || monument?.title || "Loading..."
            )}
          </h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            className="flex-shrink-0"
            aria-label="Close panel"
            data-testid="button-close-sheet"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="relative w-full aspect-video bg-muted overflow-hidden">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : detail?.thumbnail ? (
            <img
              src={detail.thumbnail.source}
              alt={detail.title}
              className="w-full h-full object-cover"
              data-testid="img-monument"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <Landmark className="w-16 h-16 text-primary/50 mb-2" />
              <span className="text-sm text-muted-foreground">No image available</span>
            </div>
          )}
        </div>

        <div className="p-6 space-y-4">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-6 gap-4">
              <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-destructive" />
              </div>
              <p className="text-sm text-muted-foreground text-center" data-testid="text-detail-error">
                {error}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={loadDetails}
                className="gap-2"
                data-testid="button-retry-details"
              >
                <RefreshCw className="w-4 h-4" />
                Try Again
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="max-h-32">
                <p 
                  className="text-base leading-relaxed text-foreground/90"
                  data-testid="text-monument-summary"
                >
                  {detail?.extract || "No description available."}
                </p>
              </ScrollArea>

              <AudioPlayer
                text={detail?.extract || ""}
                language={language}
                audioState={audioState}
                isSupported={isAudioSupported}
                onTogglePlayPause={onTogglePlayPause}
                onStop={onStopAudio}
                title={detail?.title || monument?.title}
              />

              <div className="pt-2 border-t">
                <a
                  href={wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-primary"
                  data-testid="link-wikipedia"
                >
                  <span>Read more on Wikipedia</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
