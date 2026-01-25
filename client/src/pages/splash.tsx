import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { MapPin, Compass, Route, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div className="min-h-screen bg-amber-50 dark:bg-stone-900 flex flex-col items-center justify-center p-6 overflow-hidden relative">
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M10 10 Q 30 5, 50 10 T 90 10' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 30 Q 40 25, 60 30 T 90 30' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 50 Q 25 45, 50 50 T 90 50' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 70 Q 35 65, 55 70 T 90 70' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3Cpath d='M10 90 Q 30 85, 50 90 T 90 90' stroke='%23000' fill='none' stroke-width='0.5'/%3E%3C/svg%3E")`,
      }} />

      <div className={`relative z-10 text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="relative inline-block mb-6">
          <svg className="w-32 h-32 mx-auto" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path 
              d="M60 15 C 75 20, 90 35, 95 55 C 100 75, 90 95, 60 105 C 30 95, 20 75, 25 55 C 30 35, 45 20, 60 15" 
              className="stroke-amber-800 dark:stroke-amber-200" 
              strokeWidth="2" 
              fill="none"
              strokeLinecap="round"
              strokeDasharray="3 2"
            />
            <path 
              d="M60 25 L 60 45 M 50 35 L 70 35" 
              className="stroke-amber-700 dark:stroke-amber-300" 
              strokeWidth="2.5" 
              strokeLinecap="round"
            />
            <circle cx="60" cy="60" r="8" className="stroke-amber-800 dark:stroke-amber-200" strokeWidth="2" fill="none" />
            <path 
              d="M60 52 L 60 40" 
              className="stroke-amber-700 dark:stroke-amber-300" 
              strokeWidth="2" 
              strokeLinecap="round"
            />
            <path 
              d="M60 60 L 68 55" 
              className="stroke-amber-600 dark:stroke-amber-400" 
              strokeWidth="1.5" 
              strokeLinecap="round"
            />
            <path 
              d="M35 80 Q 45 75, 55 80 T 75 78 T 90 82" 
              className="stroke-amber-700 dark:stroke-amber-300" 
              strokeWidth="1.5" 
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="42" cy="78" r="3" className="fill-amber-600 dark:fill-amber-400" />
            <circle cx="65" cy="80" r="2.5" className="fill-amber-500 dark:fill-amber-500" />
            <circle cx="82" cy="81" r="2" className="fill-amber-700 dark:fill-amber-300" />
          </svg>
        </div>

        <h1 
          className="text-4xl md:text-5xl font-light tracking-wide mb-3 text-amber-900 dark:text-amber-100"
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          Tourist Guide
        </h1>
        
        <p 
          className="text-lg text-amber-700 dark:text-amber-300 mb-8 max-w-xs mx-auto"
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          Your personal walking companion
        </p>

        <div className={`grid grid-cols-2 gap-4 mb-10 max-w-xs mx-auto transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-100/50 dark:bg-amber-900/20">
            <MapPin className="w-8 h-8 text-amber-700 dark:text-amber-300 mb-2" strokeWidth={1.5} />
            <span className="text-xs text-amber-800 dark:text-amber-200" style={{ fontFamily: "'Caveat', cursive" }}>Discover</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-100/50 dark:bg-amber-900/20">
            <Compass className="w-8 h-8 text-amber-700 dark:text-amber-300 mb-2" strokeWidth={1.5} />
            <span className="text-xs text-amber-800 dark:text-amber-200" style={{ fontFamily: "'Caveat', cursive" }}>Explore</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-100/50 dark:bg-amber-900/20">
            <Route className="w-8 h-8 text-amber-700 dark:text-amber-300 mb-2" strokeWidth={1.5} />
            <span className="text-xs text-amber-800 dark:text-amber-200" style={{ fontFamily: "'Caveat', cursive" }}>Plan</span>
          </div>
          <div className="flex flex-col items-center p-4 rounded-xl border-2 border-dashed border-amber-300 dark:border-amber-700 bg-amber-100/50 dark:bg-amber-900/20">
            <Headphones className="w-8 h-8 text-amber-700 dark:text-amber-300 mb-2" strokeWidth={1.5} />
            <span className="text-xs text-amber-800 dark:text-amber-200" style={{ fontFamily: "'Caveat', cursive" }}>Listen</span>
          </div>
        </div>

        <div className={`transition-all duration-1000 delay-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <Button
            onClick={handleStart}
            className="px-8 py-6 text-lg bg-amber-800 hover:bg-amber-900 dark:bg-amber-200 dark:hover:bg-amber-100 dark:text-amber-900 text-amber-50 rounded-full shadow-lg border-2 border-amber-900 dark:border-amber-100"
            style={{ fontFamily: "'Caveat', cursive" }}
            data-testid="button-start-exploring"
          >
            Start Your Journey
          </Button>
        </div>

        <p 
          className={`mt-8 text-sm text-amber-600/70 dark:text-amber-400/70 transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
          style={{ fontFamily: "'Caveat', cursive" }}
        >
          ~ discover stories around you ~
        </p>
      </div>

      <svg className="absolute bottom-0 left-0 w-full h-24 opacity-20 dark:opacity-10" viewBox="0 0 400 80" preserveAspectRatio="none">
        <path 
          d="M0 60 Q 50 40, 100 55 T 200 50 T 300 60 T 400 45 L 400 80 L 0 80 Z" 
          className="fill-amber-700 dark:fill-amber-300"
        />
        <path 
          d="M0 70 Q 60 55, 120 65 T 220 60 T 320 70 T 400 55 L 400 80 L 0 80 Z" 
          className="fill-amber-800 dark:fill-amber-200"
        />
      </svg>

      <div className="absolute top-8 right-8 opacity-30 dark:opacity-20">
        <svg width="60" height="60" viewBox="0 0 60 60">
          <path d="M30 5 L32 25 L50 30 L32 35 L30 55 L28 35 L10 30 L28 25 Z" className="stroke-amber-700 dark:stroke-amber-300" strokeWidth="1" fill="none" />
        </svg>
      </div>
      
      <div className="absolute bottom-24 left-8 opacity-20 dark:opacity-15">
        <svg width="40" height="40" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="15" className="stroke-amber-700 dark:stroke-amber-300" strokeWidth="1" fill="none" strokeDasharray="4 3" />
          <path d="M20 8 L20 15 M20 25 L20 32 M8 20 L15 20 M25 20 L32 20" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}
