import { Route, Clock, MapPin, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { formatDistance, formatDuration } from "@/lib/itineraryGenerator";
import type { Itinerary, Monument } from "@shared/schema";

interface ItineraryPanelProps {
  itinerary: Itinerary;
  onClose: () => void;
  onStopClick: (monument: Monument) => void;
}

export function ItineraryPanel({ itinerary, onClose, onStopClick }: ItineraryPanelProps) {
  return (
    <div className="absolute bottom-4 right-4 z-[1000] w-80 max-h-[calc(100%-2rem)] bg-background/95 backdrop-blur-sm rounded-2xl shadow-lg border flex flex-col overflow-hidden" data-testid="panel-itinerary">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-primary/5">
        <div className="flex items-center gap-2">
          <Route className="w-5 h-5 text-primary" />
          <div>
            <h3 className="font-semibold text-sm" data-testid="text-itinerary-theme">{itinerary.theme}</h3>
            <p className="text-xs text-muted-foreground">{itinerary.stops.length} stops</p>
          </div>
        </div>
        <Button size="icon" variant="ghost" onClick={onClose} data-testid="button-close-itinerary">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50">
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="w-3 h-3" />
            {formatDistance(itinerary.totalDistanceMeters)}
          </span>
          <span className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-3 h-3" />
            {formatDuration(itinerary.totalWalkTimeMinutes)}
          </span>
        </div>
        <Badge variant="secondary" className="text-xs">Walking</Badge>
      </div>

      <ScrollArea className="flex-1 max-h-[400px]">
        <div className="p-2">
          {itinerary.stops.map((stop, index) => (
            <div key={stop.monument.pageid} className="relative">
              {index < itinerary.stops.length - 1 && (
                <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-primary/20" />
              )}
              <button
                onClick={() => onStopClick(stop.monument)}
                className="w-full flex items-start gap-3 p-2 rounded-lg hover-elevate text-left"
                data-testid={`button-itinerary-stop-${stop.order}`}
              >
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center flex-shrink-0 text-primary-foreground font-bold text-xs">
                  {stop.order}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm line-clamp-1" data-testid={`text-stop-title-${stop.order}`}>
                    {stop.monument.title}
                  </h4>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                    {stop.reason}
                  </p>
                  {stop.distanceFromPrevious > 0 && (
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span>{formatDistance(stop.distanceFromPrevious)}</span>
                      <span className="text-muted-foreground/50">|</span>
                      <span>{formatDuration(stop.estimatedWalkTimeMinutes)} walk</span>
                    </div>
                  )}
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
              </button>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="px-4 py-3 border-t bg-muted/30">
        <Button
          className="w-full gap-2"
          onClick={() => {
            if (itinerary.stops.length > 0) {
              const waypoints = itinerary.stops.slice(1, -1).map(stop => 
                `${stop.monument.lat},${stop.monument.lon}`
              ).join('|');
              const origin = `${itinerary.stops[0].monument.lat},${itinerary.stops[0].monument.lon}`;
              const destination = itinerary.stops.length > 1 
                ? `${itinerary.stops[itinerary.stops.length - 1].monument.lat},${itinerary.stops[itinerary.stops.length - 1].monument.lon}`
                : origin;
              
              let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=walking`;
              if (waypoints) {
                url += `&waypoints=${waypoints}`;
              }
              window.open(url, '_blank');
            }
          }}
          data-testid="button-open-google-maps"
        >
          <Route className="w-4 h-4" />
          Open in Google Maps
        </Button>
      </div>
    </div>
  );
}
