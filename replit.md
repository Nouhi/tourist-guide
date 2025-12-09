# Tourist Guide PWA

A mobile-first Progressive Web App that tracks the user's location, identifies nearby historical monuments using Wikipedia's geosearch API, and provides an audio guide using the Web Speech API.

## Overview

Tourist Guide is a location-based PWA that helps users discover nearby points of interest. It uses:
- **OpenStreetMap** via react-leaflet for mapping
- **Wikipedia Geosearch API** to find nearby places within 500m radius
- **Web Speech API** for text-to-speech audio guides
- **Multi-language support** (English, French, Spanish)

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for bundling
- Tailwind CSS for styling
- react-leaflet 4.2.1 for maps
- Lucide React for icons
- shadcn/ui components

### Backend
- Express.js (minimal - most logic is client-side)

### External APIs
- Wikipedia REST API (geosearch endpoint)
- OpenStreetMap tiles
- Web Speech API (browser native)

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── ui/           # shadcn components
│   │   ├── AudioPlayer.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── LocationButton.tsx
│   │   ├── MapView.tsx
│   │   ├── MonumentBottomSheet.tsx
│   │   └── PermissionError.tsx
│   ├── hooks/
│   │   ├── useGeolocation.ts
│   │   └── useSpeechSynthesis.ts
│   ├── lib/
│   │   └── wikipediaService.ts
│   ├── pages/
│   │   └── home.tsx
│   └── App.tsx
shared/
└── schema.ts           # TypeScript types for monuments, etc.
server/
├── routes.ts
└── index.ts
```

## Key Features

1. **Live GPS Tracking** - Continuously tracks user location with debouncing
2. **Monument Discovery** - Finds Wikipedia articles within 500m radius
3. **Interactive Map** - Custom markers for monuments and user location
4. **Bottom Sheet** - Slide-up panel with monument details and image
5. **Audio Guide** - Text-to-speech with play/pause/stop controls
6. **Multi-language** - Switch between EN/FR/ES for content and speech
7. **Permission Handling** - Graceful error states for GPS issues

## User Preferences

- Font: Roboto (Google Fonts)
- Mobile-first design
- Full-screen map interface
- Floating UI controls

## Recent Changes

- 2024-12-09: Initial implementation of Tourist Guide PWA
  - Created geolocation hooks with debouncing
  - Implemented Wikipedia API service
  - Built MapView with react-leaflet
  - Created bottom sheet for monument details
  - Added audio player with Web Speech API
  - Implemented language selector (EN/FR/ES)
  - Added permission error handling
