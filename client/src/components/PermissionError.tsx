import { MapPin, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface PermissionErrorProps {
  error: string;
  onRetry: () => void;
}

export function PermissionError({ error, onRetry }: PermissionErrorProps) {
  const isPermissionDenied = error.includes("permission denied");

  return (
    <div className="absolute inset-0 z-[2000] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <Card className="max-w-sm w-full shadow-2xl">
        <CardContent className="p-6 text-center">
          <div className="mb-4 flex justify-center">
            {isPermissionDenied ? (
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
                <MapPin className="w-8 h-8 text-destructive" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
              </div>
            )}
          </div>
          
          <h2 className="text-lg font-bold mb-2" data-testid="text-error-title">
            {isPermissionDenied ? "Location Access Required" : "Location Error"}
          </h2>
          
          <p className="text-muted-foreground text-base mb-6" data-testid="text-error-message">
            {error}
          </p>
          
          {isPermissionDenied ? (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                To use Tourist Guide, please enable location access in your browser settings and reload the page.
              </p>
              <Button 
                onClick={() => window.location.reload()} 
                className="w-full"
                data-testid="button-reload"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Reload Page
              </Button>
            </div>
          ) : (
            <Button 
              onClick={onRetry} 
              className="w-full"
              data-testid="button-retry-location"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
