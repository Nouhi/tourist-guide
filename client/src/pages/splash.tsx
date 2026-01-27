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
    <div className="min-h-screen bg-background flex flex-col overflow-hidden relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
      
      <div className="absolute top-0 left-0 right-0 h-64 overflow-hidden">
        <img 
          src={watercolorLandmarks} 
          alt="" 
          className="w-full h-full object-cover object-center opacity-40 dark:opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/70 to-background" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 relative z-10">
        <div className={`w-full max-w-sm transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          
          <div className="flex justify-center items-end gap-6 mb-2">
            <img 
              src={watercolorCompass} 
              alt="" 
              className={`w-20 h-20 object-contain transition-all duration-1000 delay-100 ${isVisible ? 'opacity-100 -rotate-6' : 'opacity-0 rotate-0'}`}
            />
            <img 
              src={watercolorMonument} 
              alt="" 
              className={`w-20 h-20 object-contain transition-all duration-1000 delay-200 ${isVisible ? 'opacity-100 rotate-6' : 'opacity-0 rotate-0'}`}
            />
          </div>

          <div className="text-center mb-10">
            <h1 
              className="text-6xl font-light tracking-wide text-foreground"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Tourist Guide
            </h1>
            
            <p 
              className="text-xl text-muted-foreground mt-1"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              Discover history around every corner
            </p>
          </div>

          <div className={`space-y-3 mb-10 transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-card/60 backdrop-blur-sm border border-border shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Find Nearby Monuments</p>
                <p className="text-xs text-muted-foreground">Discover places within walking distance</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-card/60 backdrop-blur-sm border border-border shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <Headphones className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Audio Guides</p>
                <p className="text-xs text-muted-foreground">Listen to stories as you explore</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-2xl bg-card/60 backdrop-blur-sm border border-border shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
                <Navigation className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Smart Routes</p>
                <p className="text-xs text-muted-foreground">Get walking itineraries to see it all</p>
              </div>
            </div>
          </div>

          <div className={`transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Button
              onClick={handleStart}
              className="w-full rounded-xl shadow-lg gap-2"
              data-testid="button-start-exploring"
            >
              Start Exploring
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className={`pb-8 text-center transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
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
