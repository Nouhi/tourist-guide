import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Volume2, Check } from "lucide-react";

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

  const getVoiceDescription = (voice: Voice) => {
    if (!voice.labels) return voice.category;
    const parts: string[] = [];
    if (voice.labels.accent) parts.push(voice.labels.accent);
    if (voice.labels.gender) parts.push(voice.labels.gender);
    if (voice.labels.age) parts.push(voice.labels.age);
    if (voice.labels.description) parts.push(voice.labels.description);
    return parts.length > 0 ? parts.join(" - ") : voice.category;
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Choose a Narrator</DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        )}

        {error && (
          <div className="text-center py-8 text-destructive">
            <p>{error}</p>
            <Button variant="outline" className="mt-4" onClick={onClose}>
              Close
            </Button>
          </div>
        )}

        {!loading && !error && (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-2">
              {voices.map((voice) => (
                <div
                  key={voice.voice_id}
                  className={`flex items-center gap-3 p-3 rounded-md border cursor-pointer transition-colors ${
                    selectedVoiceId === voice.voice_id
                      ? "border-primary bg-primary/5"
                      : "border-border hover-elevate"
                  }`}
                  onClick={() => onSelectVoice(voice)}
                  data-testid={`voice-option-${voice.voice_id}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{voice.name}</span>
                      {selectedVoiceId === voice.voice_id && (
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {getVoiceDescription(voice)}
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
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
