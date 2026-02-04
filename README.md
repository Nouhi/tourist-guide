# Tourist Guide - React Native Mobile App

## Overview

A GPS-powered mobile app that discovers nearby historical monuments and generates personalized audio walking tours. Built with React Native (Expo) and Express.js backend.

## Current State

The app is fully functional with the following features:
- GPS location tracking to find user position
- Wikipedia API integration for discovering nearby monuments
- Interactive map with type-specific marker icons (temple, museum, park, palace, etc.)
- Text-to-speech audio guides in 8 languages (EN/FR/ES/DE/IT/PT/ZH/JA)
- Smart itinerary generation based on visible map area with tourist-priority scoring
- Teal color palette (#38b2ac, #4fd1c5, #81e6d9) with modern design

## Project Architecture

### Client (React Native - Expo)
- `/client/App.tsx` - Main app entry with providers
- `/client/navigation/` - Navigation structure (tabs + stacks)
- `/client/screens/` - Screen components
- `/client/components/` - Reusable UI components
- `/client/hooks/` - Custom hooks (useLocation, useSpeech)
- `/client/lib/` - Utilities and services
- `/client/context/` - App-wide state management
- `/client/constants/` - Theme and design tokens

### Server (Express.js)
- `/server/index.ts` - Server entry point
- `/server/routes.ts` - API routes
- `/server/templates/` - Static landing page

## Key Files

- `app.json` - Expo configuration
- `design_guidelines.md` - Design specifications
- `package.json` - Dependencies

## Design System

**Color Palette:**
- Deep Teal: #006D77 (primary)
- Coral: #FF6B6B (accent)
- Cream: #FFF8E1 (background)
- Charcoal: #2D3436 (text)

**Typography:** Inter + Josefin Sans (Google Fonts)

**Visual Style:**
- Glassmorphism cards with 12px backdrop blur
- Micro-animations (0.2s ease transitions)
- Pulse animation on selected markers
- Haptic feedback on all interactions
- 8px spacing grid system

**Monument Types:**
- Temple, Mosque, Church, Palace, Museum, Gallery
- Park, Garden, Viewpoint, Tower, Gate, Bridge
- Square, Ruins, Monument, Historic Site

**Key Components:**
- GlassCard component with blur effect
- SkeletonLoader for loading states
- Animated markers with pulse/glow effects

## Recent Changes

- January 2026: Sandwich menu navigation
  - Added hamburger menu icon in FloatingHeader
  - SandwichMenu slide-out drawer with all app controls
  - Plan Route button with current filter applied
  - Language selection with 8 language options
  - Monument category filtering (Religious, Cultural, Nature, Architecture, Historical)
  - Category counts show number of monuments per type
  - Collapsible accordion sections for clean UI

- January 2026: Major UI/UX overhaul
  - New color palette: Deep Teal (#006D77), Coral (#FF6B6B), Cream (#FFF8E1)
  - Glassmorphism card components with blur effects
  - Redesigned markers with pulse animation and glow effects
  - Added skeleton loading states
  - Haptic feedback on all interactive elements
  - Micro-animations for cards, markers, and transitions
  - Updated design_guidelines.md with comprehensive design system
  - Added Inter font for improved typography

- January 2026: Google Places API integration
  - Added Google Places as third data source alongside Wikipedia and Wikidata
  - Backend endpoint `/api/places/nearby` securely proxies Google Places requests
  - Searches for tourist attractions, museums, temples, churches, parks, galleries
  - Results merged and deduplicated with Wikipedia/Wikidata data
  - Map now searches for POIs when panned to any location worldwide

- January 2026: Route type selection interface
  - RouteTypeSelector modal with 4 grouped categories (Cultural & Religious, Arts & History, Architecture, Nature & Views)
  - Radio button selection for single monument type filtering
  - Monument counts per type displayed in selector
  - Color-coded polylines matching selected monument type
  - "All Types (Best Mix)" option for diverse routes

- January 2026: Comprehensive POI discovery update
  - Multi-point grid search (9 points) for thorough area coverage
  - Wikidata SPARQL integration for finding attractions by category
  - Expanded keywords: 100+ tourist terms in 8 languages
  - Smart deduplication merging Wikipedia + Wikidata results
  - Discovers temples, viewpoints, markets, museums, parks, and more

- January 2026: Major update - Type-based markers and smart routing
  - Added monument type classification (16 types: temple, museum, park, palace, etc.)
  - Type-specific marker icons displayed on map
  - Routes now planned based on visible map area, not just user location
  - Tourist-priority scoring: palaces and temples ranked higher than generic landmarks
  - Variety in route: avoids repeating same monument types
  - Expanded to 8 languages (EN/FR/ES/DE/IT/PT/ZH/JA)
  - Updated theme to teal palette (#38b2ac, #4fd1c5, #81e6d9)
  - Itinerary panel moved to top to avoid overlaying monument details

- January 2026: Initial build of Tourist Guide app
  - Implemented onboarding flow with location permission
  - Built map screen with monument markers
  - Added Wikipedia API integration
  - Implemented text-to-speech audio tours
  - Created itinerary generation with walking routes
  - Built explore list and settings screens

## Running the App

- Frontend (Expo): Port 8081
- Backend (Express): Port 5000

## User Preferences

- Teal color palette with modern design
- Type-specific landmark icons
- Routes based on visible map monuments (not user location)
- Tourist-friendly itineraries prioritizing major attractions
- Mobile-first navigation
- Audio tour functionality in 8 languages
