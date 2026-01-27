import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MapPin, Compass, Route, Headphones } from "lucide-react";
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 overflow-hidden relative">
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 10 Q 30 5, 50 10 T 90 10' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 30 Q 40 25, 60 30 T 90 30' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 50 Q 25 45, 50 50 T 90 50' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 70 Q 35 65, 55 70 T 90 70' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 90 Q 30 85, 50 90 T 90 90' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3C/svg%3E")`,
      }} />

      <img 
        src={watercolorCompass} 
        alt="" 
        className="absolute top-4 right-4 w-24 h-24 opacity-40 dark:opacity-30 object-contain"
      />
      
      <img 
        src={watercolorMonument} 
        alt="" 
        className="absolute bottom-32 left-4 w-28 h-28 opacity-35 dark:opacity-25 object-contain"
      />

      <div className={`relative z-10 text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="relative inline-block mb-4">
          <img 
            src={watercolorLandmarks} 
            alt="World landmarks" 
            className="w-64 h-auto mx-auto opacity-90 dark:opacity-80"
          />
        </div>

        <h1 
          className="text-4xl md:text-5xl font-light tracking-wide mb-3 text-foreground"
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          Tourist Guide
        </h1>
        
        <p 
          className="text-lg text-muted-foreground mb-8 max-w-xs mx-auto"
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          Your personal walking companion
        </p>

        <div className={`grid grid-cols-2 gap-4 mb-10 max-w-xs mx-auto transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-border bg-muted/50">
            <MapPin className="w-8 h-8 text-primary mb-2" strokeWidth={1.5} />
            <span className="text-xs text-foreground" style={{ fontFamily: "'Caveat', cursive" }}>Discover</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-border bg-muted/50">
            <Compass className="w-8 h-8 text-primary mb-2" strokeWidth={1.5} />
            <span className="text-xs text-foreground" style={{ fontFamily: "'Caveat', cursive" }}>Explore</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-border bg-muted/50">
            <Route className="w-8 h-8 text-primary mb-2" strokeWidth={1.5} />
            <span className="text-xs text-foreground" style={{ fontFamily: "'Caveat', cursive" }}>Plan</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-border bg-muted/50">
            <Headphones className="w-8 h-8 text-primary mb-2" strokeWidth={1.5} />
            <span className="text-xs text-foreground" style={{ fontFamily: "'Caveat', cursive" }}>Listen</span>
          </div>
        </div>

        <div className={`transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Button
            onClick={handleStart}
            className="px-8 py-6 text-lg rounded-full shadow-lg"
            style={{ fontFamily: "'Caveat', cursive" }}
            data-testid="button-start-exploring"
          >
            Start Your Journey
          </Button>
        </div>

        <p 
          className={`mt-8 text-sm text-muted-foreground/70 transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          ~ discover stories around you ~
        </p>
      </div>

      <svg className="absolute bottom-0 left-0 w-full h-24 opacity-10" viewBox="0 0 400 80" preserveAspectRatio="none">
        <path 
          d="M0 60 Q 50 40, 100 55 T 200 50 T 300 60 T 400 45 L 400 80 L 0 80 Z" 
          className="fill-primary/50"
        />
        <path 
          d="M0 70 Q 60 55, 120 65 T 220 60 T 320 70 T 400 55 L 400 80 L 0 80 Z" 
          className="fill-primary"
        />
      </svg>
    </div>
  );
}
