import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supportedLanguages, type LanguageCode } from "@shared/schema";

interface LanguageSelectorProps {
  currentLanguage: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  compact?: boolean;
}

export function LanguageSelector({ currentLanguage, onLanguageChange, compact }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  
  const currentLangData = supportedLanguages.find(l => l.code === currentLanguage);

  if (compact) {
    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-1"
            data-testid="button-language-selector"
          >
            <Globe className="w-4 h-4" />
            <span className="uppercase text-xs font-semibold">{currentLanguage}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="end" 
          className="w-40 rounded-lg"
          sideOffset={8}
        >
          {supportedLanguages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => {
                onLanguageChange(lang.code);
                setOpen(false);
              }}
              className={`cursor-pointer ${currentLanguage === lang.code ? 'bg-accent' : ''}`}
              data-testid={`menu-item-lang-${lang.code}`}
            >
              <span>{lang.name}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div className="absolute top-4 left-4 z-[1000]">
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="secondary"
            className="rounded-full px-4 py-2 shadow-lg bg-background/95 backdrop-blur-sm gap-2"
            data-testid="button-language-selector"
          >
            <Globe className="w-4 h-4" />
            <span className="text-sm font-medium">{currentLangData?.name}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent 
          align="start" 
          className="w-48 rounded-lg shadow-xl"
          sideOffset={8}
        >
          {supportedLanguages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => {
                onLanguageChange(lang.code);
                setOpen(false);
              }}
              className={`cursor-pointer ${currentLanguage === lang.code ? 'bg-accent' : ''}`}
              data-testid={`menu-item-lang-${lang.code}`}
            >
              <span className="text-base">{lang.name}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
