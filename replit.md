# Tourist Guide PWA

A mobile-first Progressive Web App that tracks the user's location, identifies nearby historical monuments using Wikipedia's geosearch API, and provides an audio guide using the Web Speech API.

## Overview

Tourist Guide is a location-based PWA that helps users discover nearby points of interest. It uses:
- **Google Maps** via @react-google-maps/api for mapping
- **Wikipedia Geosearch API** to find nearby places within 500m radius
- **Web Speech API** for text-to-speech audio guides (browser native)
- **Multi-language support** (English, French, Spanish)

## API Keys
Required:
- **VITE_GOOGLE_MAPS_API_KEY** - Google Maps API key for map display

Optional enhancements:
- **ELEVENLABS_API_KEY** - For premium text-to-speech voices
- **AI_INTEGRATIONS_OPENAI_API_KEY** - For AI-generated tour guide summaries

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite for bundling
- Tailwind CSS for styling
- @react-google-maps/api for maps
- Lucide React for icons
- shadcn/ui components

### Backend
- Express.js (minimal - most logic is client-side)

### External APIs
- Google Maps JavaScript API
- Wikipedia REST API (geosearch endpoint)
- Web Speech API (browser native)

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── ui/           # shadcn components
│   │   ├── AudioPlayer.tsx
│   │   ├── ItineraryPanel.tsx
│   │   ├── LanguageSelector.tsx
│   │   ├── LocationButton.tsx
│   │   ├── MapView.tsx
│   │   ├── MonumentBottomSheet.tsx
│   │   └── PermissionError.tsx
│   ├── hooks/
│   │   ├── useGeolocation.ts
│   │   └── useSpeechSynthesis.ts
│   ├── lib/
│   │   ├── itineraryGenerator.ts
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
8. **Smart Itineraries** - Generates efficient walking routes through nearby monuments using nearest-neighbor algorithm with cohesive connections between stops

## User Preferences

- Font: Roboto (Google Fonts)
- Mobile-first design
- Full-screen map interface
- Floating UI controls

## Recent Changes

- 2026-01-20: Added Smart Itinerary Feature
  - Created itineraryGenerator.ts with nearest-neighbor routing algorithm
  - Added Itinerary and ItineraryStop types to schema
  - Updated MapView with Polyline route display and numbered markers
  - Built ItineraryPanel component for viewing route details
  - Added "Plan Route" toggle button on map
  - Includes walk time estimates, distances, and "Open in Google Maps" integration

- 2024-12-09: Initial implementation of Tourist Guide PWA
  - Created geolocation hooks with debouncing
  - Implemented Wikipedia API service
  - Built MapView with react-leaflet
  - Created bottom sheet for monument details
  - Added audio player with Web Speech API
  - Implemented language selector (EN/FR/ES)
  - Added permission error handling
