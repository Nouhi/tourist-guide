import React from "react";
import { View, StyleSheet, Pressable, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Itinerary, Monument } from "@/lib/types";
import { formatDistance, formatWalkTime, getGoogleMapsDirectionsUrl } from "@/lib/itineraryGenerator";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface ItineraryPanelProps {
  itinerary: Itinerary;
  onClose: () => void;
  onSelectMonument: (monument: Monument) => void;
}

export function ItineraryPanel({
  itinerary,
}: ItineraryPanelProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const handleOpenMaps = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const url = getGoogleMapsDirectionsUrl(itinerary);
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error("Error opening maps:", error);
    }
  };

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={[
        styles.container,
        { top: insets.top + 60 },
      ]}
    >
      <BlurView
        intensity={90}
        tint={isDark ? "dark" : "light"}
        style={[StyleSheet.absoluteFill, styles.blur]}
      />

      <View style={styles.content}>
        <View style={styles.row}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Feather name="map-pin" size={14} color={theme.link} />
              <ThemedText type="small" style={{ color: theme.text, fontWeight: "600" }}>
                {itinerary.stops.length} stops
              </ThemedText>
            </View>
            <View style={[styles.dot, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Feather name="navigation" size={14} color={theme.link} />
              <ThemedText type="small" style={{ color: theme.text }}>
                {formatDistance(itinerary.totalDistanceMeters)}
              </ThemedText>
            </View>
            <View style={[styles.dot, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Feather name="clock" size={14} color={theme.link} />
              <ThemedText type="small" style={{ color: theme.text }}>
                {formatWalkTime(itinerary.totalWalkTimeMinutes)}
              </ThemedText>
            </View>
          </View>

          <Pressable onPress={handleOpenMaps} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
            <LinearGradient
              colors={[theme.markerStart, theme.markerEnd]}
              style={[styles.navButton, Shadows.floating]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather name="navigation" size={14} color="#FFFFFF" />
              <ThemedText style={styles.navButtonText}>
                Navigate
              </ThemedText>
            </LinearGradient>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 150,
  },
  blur: {
    borderRadius: BorderRadius.md,
    overflow: "hidden",
  },
  content: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    flex: 1,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  navButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
