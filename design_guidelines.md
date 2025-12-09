# Tourist Guide PWA - Design Guidelines

## Design Approach

**Selected Approach**: Design System (Material Design) + Reference (Google Maps mobile patterns)

**Justification**: Mobile utility app requiring clear information hierarchy, map interactions, and floating UI components. Material Design provides robust elevation system for layered interfaces while Google Maps patterns inform best practices for location-based mobile experiences.

## Typography

**Font Family**: Roboto (Google Fonts CDN)
- Primary: Roboto 400 (body), 500 (emphasis), 700 (headings)

**Scale**:
- Monument title: text-2xl font-bold (24px)
- Section headers: text-lg font-medium (18px)
- Body text: text-base (16px)
- UI labels/controls: text-sm font-medium (14px)
- Helper text: text-xs (12px)

## Layout System

**Tailwind Spacing Units**: 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section gaps: gap-4, gap-6
- Icon margins: m-2, mr-3
- Card spacing: p-6, gap-4

**Screen Structure**:
- Full-screen map (h-screen w-screen)
- Floating controls: absolute positioning with safe area insets (top-4, right-4)
- Bottom sheet: fixed bottom positioning, slides up to 65% of viewport height

## Component Library

### Core Components

**Map Container**:
- Full bleed (w-full h-screen)
- Z-index base layer (z-0)
- Attribution: bottom-right, text-xs, semi-transparent background

**Floating Action Buttons (FABs)**:
- Size: 56px × 56px (w-14 h-14)
- Border radius: rounded-full
- Elevation: shadow-lg
- Position: Stack vertically in bottom-right (bottom-24 right-4)
- Icon size: w-6 h-6
- Background: Solid with 95% opacity

**Language Selector**:
- Position: top-4 left-4
- Compact pill button (px-4 py-2, rounded-full)
- Text: text-sm font-medium
- Dropdown: slides down below, shadow-xl, rounded-lg

**Re-center Button**:
- Position: bottom-24 right-4 (above bottom sheet)
- Circular FAB with compass/target icon
- Pulse animation when tracking active

### Bottom Sheet (Monument Info Panel)

**Structure**:
- Fixed bottom positioning, slides up via transform
- Max height: 65vh on open, collapsed to 80px when minimized
- Drag handle: 40px wide × 4px tall, rounded-full, centered top margin (mt-2)
- Border radius: rounded-t-3xl
- Backdrop blur when expanded

**Content Layout**:
- Monument image: w-full, aspect-video, rounded-t-3xl
- Content padding: p-6
- Title section: mb-4
- Summary text: max-h-48, overflow-y-auto, text-base, line-height relaxed

### Audio Player Controls

**Layout**:
- Horizontal flex container (flex items-center gap-4)
- Centered within bottom sheet, below summary
- Padding: py-4

**Components**:
- Primary Play button: w-16 h-16, rounded-full, centered icon (w-8 h-8)
- Secondary controls (Pause/Stop): w-12 h-12, rounded-full, icons w-5 h-5
- Progress indicator: Thin line above controls (h-1, rounded-full)

### Map Markers

**Monument Pins**:
- Custom marker size: 40px × 40px
- Icon: Landmark/monument glyph
- Active state: scale-110 transform, shadow-xl
- Cluster badges: rounded-full, min-w-8, text-center, text-sm font-bold

### Permission/Error States

**Message Card**:
- Centered overlay (absolute top-1/2 left-1/2 transform -translate)
- Max width: max-w-sm
- Padding: p-6
- Border radius: rounded-2xl
- Elevation: shadow-2xl
- Icon size: w-16 h-16, centered, mb-4
- Message text: text-center, text-base
- Action button: full width (w-full), mt-6

## Interaction Patterns

**Bottom Sheet Behavior**:
- Swipe up to expand, swipe down to collapse
- Click outside to minimize (not close)
- Smooth spring animation (duration-300, ease-out)

**Map Interactions**:
- Tap marker: Open bottom sheet with monument data
- Pinch zoom: Standard map controls
- Pan: Stops auto-tracking until re-center pressed

**Audio Controls**:
- Play: Begins speech synthesis, shows pause/stop controls
- Pause: Suspends speech, shows resume option
- Stop: Ends speech, resets to play state
- Visual feedback: Pulsing animation on active speaker

## Accessibility

**Touch Targets**: Minimum 44px × 44px for all interactive elements
**Focus States**: 2px outline offset for keyboard navigation
**Screen Reader Labels**: aria-labels on all icon-only buttons
**Text Contrast**: Ensure WCAG AA compliance for overlaid text on images

## Images

**Monument Photos**:
- Source: Wikipedia article's main image
- Placement: Top of bottom sheet, full-width
- Aspect ratio: 16:9 (aspect-video)
- Loading: Skeleton placeholder (bg-gray-200 animate-pulse)
- Fallback: Default monument icon on gradient background if no image available

**No large hero image** - Map serves as primary visual background

## Performance Considerations

- Lazy load monument images as bottom sheet opens
- Debounce geolocation updates (max every 3 seconds)
- Limit monument markers on map to 20 maximum, cluster beyond that
- Preload speech synthesis voices on app mount