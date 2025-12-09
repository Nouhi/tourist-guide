import { Crosshair, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LocationButtonProps {
  onClick: () => void;
  isLoading: boolean;
  isTracking: boolean;
}

export function LocationButton({ onClick, isLoading, isTracking }: LocationButtonProps) {
  return (
    <div className="absolute bottom-28 right-4 z-[1000]">
      <Button
        size="icon"
        variant="secondary"
        onClick={onClick}
        disabled={isLoading}
        className={`w-14 h-14 rounded-full shadow-lg bg-background/95 backdrop-blur-sm ${
          isTracking ? 'ring-2 ring-primary ring-offset-2' : ''
        }`}
        aria-label="Re-center on my location"
        data-testid="button-recenter"
      >
        {isLoading ? (
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        ) : (
          <Crosshair className={`w-6 h-6 ${isTracking ? 'text-primary' : 'text-foreground'}`} />
        )}
      </Button>
    </div>
  );
}
