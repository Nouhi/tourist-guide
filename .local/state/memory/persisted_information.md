# Tourist Guide PWA - Context Handoff

## Current Status
Implemented viewport-based monument loading - monuments now load wherever user pans/zooms on the map.

## What Was Built
Mobile-first Tourist Guide PWA with:
1. Split layout: 75% map on top, 25% scrollable list at bottom
2. Viewport-based monument loading - loads historical places wherever you pan/zoom
3. Wikipedia Geosearch API filtering for tourist/historical places only
4. Custom monument markers with popups showing image + audio button
5. Monument list with thumbnails and play/pause buttons
6. Text-to-speech with ElevenLabs integration (falls back to Web Speech API)
7. Multi-language support (EN/FR/ES)
8. User GPS location tracking

## Key Changes Made This Session
1. Increased search radius from 500m to 5km
2. Added filtering for tourist/historical places (mosques, palaces, museums, etc.)
3. Created MonumentList component for bottom 25% of screen
4. Updated MapView with onViewportChange prop to load monuments when panning/zooming
5. Integrated ElevenLabs TTS API (server-side, secure)
6. Updated useSpeechSynthesis hook to use ElevenLabs with Web Speech fallback

## Key Files Modified
- `server/wikipediaService.ts` - Tourist keyword filtering, 5km radius
- `server/elevenlabsService.ts` - NEW: ElevenLabs TTS integration
- `server/routes.ts` - Added /api/speech/status and /api/speech/generate endpoints
- `client/src/components/MapView.tsx` - Added onViewportChange, popup with image/audio
- `client/src/components/MonumentList.tsx` - NEW: Scrollable list with thumbnails + audio
- `client/src/pages/home.tsx` - Split layout, handleViewportChange
- `client/src/hooks/useSpeechSynthesis.ts` - ElevenLabs with Web Speech fallback

## Pending Items
- User needs to provide ELEVENLABS_API_KEY secret (requested but may not be provided)
- App should be tested after changes

## Workflow Status
- "Start application" workflow is running

## Next Steps
1. Verify the viewport-based loading works correctly
2. Test the tourist filtering
3. Suggest deployment if user is satisfied
