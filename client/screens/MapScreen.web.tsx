import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { FloatingHeader } from "@/components/FloatingHeader";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { Spacing, BorderRadius } from "@/constants/theme";

export default function MapScreen() {
  const { theme } = useTheme();
  const {
    language,
    setLanguage,
    isItineraryMode,
    toggleItineraryMode,
    loadingMonuments,
  } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <FloatingHeader
        language={language}
        onLanguageChange={setLanguage}
        isItineraryMode={isItineraryMode}
        onToggleItinerary={toggleItineraryMode}
        loading={loadingMonuments}
      />

      <View style={styles.content}>
        <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="map" size={64} color={theme.link} />
          <ThemedText type="h3" style={styles.title}>
            Map View
          </ThemedText>
          <ThemedText type="body" style={styles.description}>
            The interactive map with GPS-powered monument discovery works best in the Expo Go app on your mobile device.
          </ThemedText>
          <ThemedText type="small" style={styles.instruction}>
            Scan the QR code from the menu to open in Expo Go
          </ThemedText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  card: {
    alignItems: "center",
    padding: Spacing["4xl"],
    borderRadius: BorderRadius.lg,
    maxWidth: 420,
  },
  title: {
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  description: {
    textAlign: "center",
    opacity: 0.8,
    marginBottom: Spacing.lg,
  },
  instruction: {
    textAlign: "center",
    opacity: 0.6,
  },
});
