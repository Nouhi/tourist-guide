import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MapPin, Headphones, Navigation, Sparkles } from "lucide-react";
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
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30 flex flex-col overflow-hidden relative">
      <img 
        src={watercolorCompass} 
        alt="" 
        className="absolute -top-6 -right-6 w-40 h-40 opacity-25 dark:opacity-15 object-contain rotate-12"
      />
      
      <img 
        src={watercolorMonument} 
        alt="" 
        className="absolute -bottom-4 -left-4 w-36 h-36 opacity-20 dark:opacity-10 object-contain -rotate-12"
      />

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <div className={`w-full max-w-sm transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="relative mb-6">
            <img 
              src={watercolorLandmarks} 
              alt="World landmarks" 
              className="w-full h-auto rounded-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
          </div>

          <div className="text-center mb-8">
            <h1 
              className="text-5xl md:text-6xl font-light tracking-wide mb-2 text-foreground"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Tourist Guide
            </h1>
            
            <p 
              className="text-xl text-muted-foreground"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Discover history around every corner
            </p>
          </div>

          <div className={`space-y-3 mb-8 transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center gap-4 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Find Nearby Monuments</p>
                <p className="text-xs text-muted-foreground">Discover places within walking distance</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Headphones className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Audio Guides</p>
                <p className="text-xs text-muted-foreground">Listen to stories as you explore</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-3 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Navigation className="w-5 h-5 text-primary" />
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
              size="lg"
              className="w-full py-6 text-lg rounded-xl shadow-lg gap-2"
              data-testid="button-start-exploring"
            >
              <Sparkles className="w-5 h-5" />
              Start Exploring
            </Button>
          </div>
        </div>
      </div>

      <div className={`pb-8 text-center transition-all duration-1000 delay-600 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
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
