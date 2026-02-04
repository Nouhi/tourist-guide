# Tourist Guide - Design Guidelines

## Brand Identity

**Purpose**: A GPS-powered walking tour app that discovers nearby historical monuments and generates personalized audio itineraries.

**Aesthetic Direction**: Premium travel app combining glassmorphism with warm, inviting colors. Feels like Google Maps meets Tripadvisor with polished modern design.

**Visual Style**: Glassmorphism cards with subtle blur, micro-animations, and a cohesive Deep Teal + Coral color palette.

---

## Color Palette

### Primary Colors
| Color | Hex | Usage |
|-------|-----|-------|
| Deep Teal | `#006D77` | Primary brand color, key actions |
| Coral | `#FF6B6B` | Accent, highlights, CTAs |
| Cream | `#FFF8E1` | Background, warm and inviting |
| Charcoal | `#2D3436` | Text and dark elements |

### Secondary Colors
| Color | Hex | Usage |
|-------|-----|-------|
| Teal Light | `#00B894` | Gradients, hover states |
| Coral Light | `#FF8787` | Secondary accents |
| Success | `#00B894` | Positive actions |
| Warning | `#FDCB6E` | Caution indicators |
| Error | `#FF6B6B` | Error states |

### Light Mode
- Background Root: `#FFF8E1` (cream)
- Background Card: `#FFFFFF` (white)
- Background Secondary: `#FFF3D0`
- Background Glass: `rgba(255, 255, 255, 0.75)`
- Text Primary: `#2D3436`
- Text Secondary: `#636E72`
- Border: `#E0D5C1`

### Dark Mode
- Background Root: `#1E272E`
- Background Card: `#2D3436`
- Background Secondary: `#3D4447`
- Background Glass: `rgba(45, 52, 54, 0.85)`
- Text Primary: `#F5F5F5`
- Text Secondary: `#B2BEC3`
- Accent: `#00B894`

---

## Typography

### Font Stack
- **Primary**: Inter (Google Font)
- **Display**: Josefin Sans
- **Fallback**: SF Pro Display, system-ui, sans-serif

### Type Scale
| Style | Size | Weight | Line Height | Letter Spacing |
|-------|------|--------|-------------|----------------|
| Hero | 36px | Bold (700) | 44px | -0.5px |
| H1 | 32px | Bold (700) | 40px | -0.3px |
| H2 | 24px | SemiBold (600) | 32px | 0 |
| H3 | 20px | SemiBold (600) | 28px | 0 |
| H4 | 18px | SemiBold (600) | 26px | 0 |
| Body | 16px | Regular (400) | 24px | 0 |
| Small | 14px | Regular (400) | 20px | 0 |
| Caption | 12px | Medium (500) | 16px | 0 |
| Label | 14px | Medium (500) | 18px | 0.3px |

---

## Spacing System (8px Grid)

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Tight spacing |
| sm | 8px | Small gaps |
| md | 12px | Component padding |
| lg | 16px | Standard spacing |
| xl | 20px | Card padding |
| 2xl | 24px | Section spacing |
| 3xl | 32px | Large gaps |
| 4xl | 40px | Major sections |
| 5xl | 48px | Hero spacing |

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| xs | 8px | Chips, tags |
| sm | 12px | Buttons, inputs |
| md | 16px | Small cards |
| lg | 20px | Standard cards |
| xl | 24px | Large cards |
| 2xl | 32px | Feature cards |
| 3xl | 40px | Modal headers |
| full | 9999px | Circular elements |

---

## Shadows

### Soft (Elevation 1)
```javascript
{
  shadowColor: "#2D3436",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.06,
  shadowRadius: 8,
  elevation: 2
}
```

### Card (Elevation 2)
```javascript
{
  shadowColor: "#2D3436",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 3
}
```

### Floating (Elevation 3)
```javascript
{
  shadowColor: "#2D3436",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.12,
  shadowRadius: 16,
  elevation: 6
}
```

### Elevated
```javascript
{
  shadowColor: "#2D3436",
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.15,
  shadowRadius: 24,
  elevation: 10
}
```

### Glow (for selected markers)
```javascript
{
  shadowColor: "#006D77",
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.3,
  shadowRadius: 12,
  elevation: 6
}
```

---

## Glassmorphism Effect

For glass cards (optimal on iOS):
- **Blur Intensity**: 12px (BlurView intensity: 48)
- **Background Opacity**: 75%
- **Border**: 1px `rgba(255, 255, 255, 0.2)`

```javascript
GlassEffect = {
  blur: 12,
  opacity: 0.75,
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.2)"
}
```

---

## Animation

### Timing
| Type | Duration | Usage |
|------|----------|-------|
| Fast | 150ms | Micro-interactions |
| Normal | 200ms | Standard transitions |
| Slow | 300ms | Complex animations |

### Spring Configurations
```javascript
// Standard spring
spring: {
  damping: 15,
  stiffness: 150,
  mass: 0.5
}

// Bouncy spring (for markers, buttons)
springBouncy: {
  damping: 12,
  stiffness: 200,
  mass: 0.4
}
```

### Micro-Animations
- **Card Press**: Scale 0.98 + translateY -2px
- **Marker Hover**: Scale 1.15 + glow
- **Route Generate**: Path drawing animation
- **Card Expand**: Smooth height transition + content fade-in
- **Marker Pulse**: Scale 1.0 → 1.4 with opacity fade (1s loop)

---

## Monument Marker Colors

Each monument type has distinct gradient colors:

| Type | Primary | Secondary |
|------|---------|-----------|
| Temple | `#E17055` | `#FAB1A0` |
| Mosque | `#00B894` | `#55EFC4` |
| Church | `#6C5CE7` | `#A29BFE` |
| Museum | `#E17055` | `#FDCB6E` |
| Gallery | `#FD79A8` | `#FDCBDC` |
| Palace | `#FDCB6E` | `#FFEAA7` |
| Park | `#00B894` | `#55EFC4` |
| Garden | `#00CEC9` | `#81ECEC` |
| Viewpoint | `#0984E3` | `#74B9FF` |
| Tower | `#636E72` | `#B2BEC3` |
| Gate | `#E17055` | `#FAB1A0` |
| Bridge | `#2D3436` | `#636E72` |
| Square | `#006D77` | `#00B894` |
| Ruins | `#C69963` | `#E1C699` |
| Monument | `#006D77` | `#00B894` |
| Historic | `#A17851` | `#C69963` |
| Default | `#006D77` | `#00B894` |

---

## Components

### Cards
- Use `Card` component with `elevation` prop (1-3)
- Glass effect: `<Card glass>` or `<GlassCard>`
- Default padding: 20px (xl)
- Border radius: 24px (xl)
- Haptic feedback on press

### Map Markers
- **Size**: 44px default, 52px selected
- **Gradient**: secondary → primary color
- **Border**: 3px white
- **Pointer**: Triangle with shadow
- **Selection**: Pulse animation + glow ring
- **Press**: Scale 1.15 + haptic feedback

### Skeleton Loaders
- Use `Skeleton`, `SkeletonCard`, `SkeletonList` components
- Shimmer animation: 1.5s duration
- Light mode: `#E8E0D0` → `#F5EFE0`
- Dark mode: `#3D4447` → `#4D5558`

### Buttons
- **Primary**: Deep Teal (`#006D77`) background, white text
- **Secondary**: Coral (`#FF6B6B`) background, white text
- **Height**: 52px
- **Border Radius**: 12px (sm)
- **Haptic**: Light impact on press

---

## Navigation Architecture

**Root Navigation**: Tab Bar (3 tabs)
- Map (primary, home)
- Explore (list view)
- Settings

**Modal Overlays**:
- Monument bottom sheet (slides up from map)
- Route type selector (modal)
- Itinerary panel (slides from top)
- Language selector (bottom sheet)

---

## Accessibility (WCAG 2.2 AA)

- Minimum contrast ratio: 4.5:1
- Touch targets: minimum 44×44px
- Haptic feedback for all interactions
- Support for reduced motion preferences
- Clear focus states for keyboard navigation
- ARIA labels on interactive elements

---

## Performance Optimizations

- Lazy load markers outside viewport
- 60fps animations using Reanimated worklets
- Image optimization: WebP format
- Virtual scrolling for long lists
- Skeleton loading states
- Debounced map searches (500ms)

---

## Assets

**App Icon**: Teal compass with coral accents, clean geometric style

**Splash Icon**: Compass with landmark silhouettes on teal sky

**Onboarding Illustrations**:
- Traveler at ancient temple
- GPS discovery scene
- Audio tour with landmarks

**Style**: Clean flat illustrations with Deep Teal sky, soft Coral accents, premium travel app aesthetic
