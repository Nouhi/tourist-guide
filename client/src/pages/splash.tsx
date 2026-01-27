import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MapPin, Headphones, Navigation, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import watercolorMonument from "../assets/images/watercolor-monument.png";
import watercolorCompass from "../assets/images/watercolor-compass.png";
import watercolorLandmarks from "../assets/images/watercolor-landmarks.png";

export default function Splash() {
  const [, setLocation] = useLocation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  const handleStart = () => {
    setLocation("/explore");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 flex flex-col overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className={`w-full max-w-sm transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          
          <div className="flex justify-center items-center gap-3 mb-4">
            <img 
              src={watercolorCompass} 
              alt="" 
              className="w-16 h-16 object-contain opacity-70"
            />
            <img 
              src={watercolorLandmarks} 
              alt="World landmarks" 
              className="w-32 h-auto object-contain"
            />
            <img 
              src={watercolorMonument} 
              alt="" 
              className="w-16 h-16 object-contain opacity-70"
            />
          </div>

          <div className="text-center mb-8">
            <h1 
              className="text-5xl font-light tracking-wide mb-1 text-foreground"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Tourist Guide
            </h1>
            
            <p 
              className="text-lg text-muted-foreground"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Discover history around every corner
            </p>
          </div>

          <div className={`space-y-3 mb-8 transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Find Nearby Monuments</p>
                <p className="text-xs text-muted-foreground">Discover places within walking distance</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Headphones className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Audio Guides</p>
                <p className="text-xs text-muted-foreground">Listen to stories as you explore</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Navigation className="w-4 h-4 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Smart Routes</p>
                <p className="text-xs text-muted-foreground">Get walking itineraries to see it all</p>
              </div>
            </div>
          </div>

          <div className={`transition-all duration-1000 delay-400 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Button
              onClick={handleStart}
              className="w-full rounded-xl gap-2"
              data-testid="button-start-exploring"
            >
              Start Exploring
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className={`pb-6 text-center transition-all duration-1000 delay-600 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
        <p 
          className="text-sm text-muted-foreground/60"
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          Your personal walking companion
        </p>
      </div>
    </div>
  );
}
