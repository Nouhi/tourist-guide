import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#2D3436",
    textSecondary: "#636E72",
    buttonText: "#FFFFFF",
    tabIconDefault: "#B2BEC3",
    tabIconSelected: "#006D77",
    link: "#006D77",
    linkHover: "#004E57",
    backgroundRoot: "#FFF8E1",
    backgroundDefault: "#FFFFFF",
    backgroundSecondary: "#FFF3D0",
    backgroundTertiary: "#FFEEBA",
    backgroundGlass: "rgba(255, 255, 255, 0.75)",
    border: "#E0D5C1",
    muted: "#F5EFE0",
    success: "#00B894",
    error: "#FF6B6B",
    warning: "#FDCB6E",
    userLocation: "#0984E3",
    markerStart: "#006D77",
    markerEnd: "#004E57",
    coral: "#FF6B6B",
    coralLight: "#FF8787",
    teal: "#006D77",
    tealLight: "#008891",
    cream: "#FFF8E1",
    charcoal: "#2D3436",
    accent: "#FF6B6B",
  },
  dark: {
    text: "#F5F5F5",
    textSecondary: "#B2BEC3",
    buttonText: "#FFFFFF",
    tabIconDefault: "#636E72",
    tabIconSelected: "#00B894",
    link: "#00B894",
    linkHover: "#00CEC9",
    backgroundRoot: "#1E272E",
    backgroundDefault: "#2D3436",
    backgroundSecondary: "#3D4447",
    backgroundTertiary: "#4D5558",
    backgroundGlass: "rgba(45, 52, 54, 0.85)",
    border: "#4D5558",
    muted: "#3D4447",
    success: "#00B894",
    error: "#FF6B6B",
    warning: "#FDCB6E",
    userLocation: "#74B9FF",
    markerStart: "#00B894",
    markerEnd: "#00CEC9",
    coral: "#FF6B6B",
    coralLight: "#FF8787",
    teal: "#00B894",
    tealLight: "#00CEC9",
    cream: "#FFF8E1",
    charcoal: "#2D3436",
    accent: "#FF6B6B",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  "2xl": 32,
  "3xl": 40,
  full: 9999,
};

export const Typography = {
  hero: {
    fontSize: 36,
    lineHeight: 44,
    fontWeight: "700" as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500" as const,
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "500" as const,
    letterSpacing: 0.3,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500" as const,
  },
};

export const Shadows = {
  soft: {
    shadowColor: "#2D3436",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    shadowColor: "#2D3436",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: "#2D3436",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  elevated: {
    shadowColor: "#2D3436",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  glow: {
    shadowColor: "#006D77",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const GlassEffect = {
  blur: 12,
  opacity: 0.75,
  borderWidth: 1,
  borderColor: "rgba(255, 255, 255, 0.2)",
};

export const Animation = {
  fast: 150,
  normal: 200,
  slow: 300,
  spring: {
    damping: 15,
    stiffness: 150,
    mass: 0.5,
  },
  springBouncy: {
    damping: 12,
    stiffness: 200,
    mass: 0.4,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "SF Pro Display",
    sansRounded: "SF Pro Rounded",
    serif: "New York",
    mono: "SF Mono",
  },
  default: {
    sans: "Inter_400Regular",
    sansMedium: "Inter_500Medium",
    sansSemiBold: "Inter_600SemiBold",
    sansBold: "Inter_700Bold",
    serif: "serif",
    mono: "monospace",
  },
  web: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    mono: "'SF Mono', 'Fira Code', Consolas, monospace",
  },
});
