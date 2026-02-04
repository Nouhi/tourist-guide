import { AlertCircle } from "lucide-react";

interface ApiErrorNotificationProps {
  error: string | null;
  isLoading: boolean;
  onRetry: () => void;
}

/**
 * API Error Notification Component
 * Displays an error message with retry button when API calls fail
 */
export function ApiErrorNotification({
  error,
  isLoading,
  onRetry,
}: ApiErrorNotificationProps) {
  if (!error || isLoading) {
    return null;
  }

  return (
    <div className="absolute top-4 right-4 z-[1000] bg-background/95 backdrop-blur-sm px-4 py-3 rounded-2xl shadow-lg flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-destructive" />
        <span className="text-sm text-destructive" data-testid="text-api-error">
          Connection issue
        </span>
      </div>
      <button
        onClick={onRetry}
        className="text-xs text-primary underline"
        data-testid="button-retry-fetch"
      >
        Tap to retry
      </button>
    </div>
  );
}
