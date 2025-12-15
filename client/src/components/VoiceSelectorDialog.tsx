import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Loader2, Volume2, Check, Mic } from "lucide-react";

export interface Voice {
  voice_id: string;
  name: string;
  category: string;
  labels?: Record<string, string>;
  preview_url?: string;
}

interface VoiceSelectorDialogProps {
  open: boolean;
  onClose: () => void;
  onSelectVoice: (voice: Voice) => void;
  selectedVoiceId?: string;
}

export function VoiceSelectorDialog({
  open,
  onClose,
  onSelectVoice,
  selectedVoiceId,
}: VoiceSelectorDialogProps) {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewingId, setPreviewingId] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setLoading(true);
      setError(null);
      fetch("/api/speech/voices")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch voices");
          return res.json();
        })
        .then((data) => {
          setVoices(data);
        })
        .catch((err) => {
          setError(err.message);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open]);

  const handlePreview = (voice: Voice) => {
    if (voice.preview_url) {
      setPreviewingId(voice.voice_id);
      const audio = new Audio(voice.preview_url);
      audio.onended = () => setPreviewingId(null);
      audio.onerror = () => setPreviewingId(null);
      audio.play();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Mic className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg">Choose a Narrator</DialogTitle>
              <DialogDescription className="text-sm">
                Select a voice for your audio guide
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Loading voices...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-3">
              <Volume2 className="w-6 h-6 text-destructive" />
            </div>
            <p className="text-sm text-destructive font-medium">{error}</p>
            <Button variant="outline" className="mt-4" onClick={onClose}>
              Close
            </Button>
          </div>
        )}

        {!loading && !error && (
          <ScrollArea className="h-[350px] -mx-2 px-2">
            <div className="space-y-2 py-1">
              {voices.map((voice) => {
                const isSelected = selectedVoiceId === voice.voice_id;
                return (
                  <div
                    key={voice.voice_id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border hover-elevate"
                    }`}
                    onClick={() => onSelectVoice(voice)}
                    data-testid={`voice-option-${voice.voice_id}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isSelected ? "bg-primary text-primary-foreground" : "bg-muted"
                    }`}>
                      {isSelected ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <span className="text-sm font-semibold">{voice.name.charAt(0)}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{voice.name}</span>
                        {voice.labels?.gender && (
                          <Badge variant="secondary" className="text-xs">
                            {voice.labels.gender}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {voice.labels?.accent || ""} {voice.labels?.description ? `- ${voice.labels.description}` : ""}
                      </p>
                    </div>
                    {voice.preview_url && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePreview(voice);
                        }}
                        disabled={previewingId === voice.voice_id}
                        data-testid={`button-preview-${voice.voice_id}`}
                      >
                        {previewingId === voice.voice_id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
