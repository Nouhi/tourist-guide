import React from "react";
import { Platform, View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { Feather } from "@expo/vector-icons";

interface MapViewWrapperProps {
  children?: React.ReactNode;
}

export function MapViewWrapper({ children }: MapViewWrapperProps) {
  const { theme } = useTheme();

  if (Platform.OS === "web") {
    return (
      <View style={[styles.webFallback, { backgroundColor: theme.backgroundSecondary }]}>
        <View style={[styles.webContent, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="map" size={48} color={theme.link} />
          <ThemedText type="h4" style={styles.webTitle}>
            Map View
          </ThemedText>
          <ThemedText type="body" style={styles.webDescription}>
            Open this app in Expo Go on your phone to use the interactive map and discover nearby monuments.
          </ThemedText>
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  webFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  webContent: {
    alignItems: "center",
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.lg,
    maxWidth: 400,
  },
  webTitle: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  webDescription: {
    textAlign: "center",
    opacity: 0.7,
  },
});
