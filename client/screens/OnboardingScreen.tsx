import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Image,
  Platform,
  Linking,
  Dimensions,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Location from "expo-location";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { setOnboardingComplete } from "@/lib/storage";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

const { width, height } = Dimensions.get("window");

interface OnboardingScreenProps {
  onComplete: () => void;
}

const splashContent = {
  image: require("../../assets/images/onboarding-splash.png"),
  subtitle: "Explore. Discover. Listen.",
  description: "Uncover fascinating stories behind monuments near you with GPS-powered discovery and audio tours in multiple languages",
};

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const buttonScale = useSharedValue(1);

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleStart = async () => {
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();

      if (status === "granted") {
        await setOnboardingComplete();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onComplete();
      } else if (!canAskAgain) {
        setPermissionDenied(true);
      }
    } catch (error) {
      console.error("Error requesting permission:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSettings = async () => {
    if (Platform.OS !== "web") {
      try {
        await Linking.openSettings();
      } catch (error) {
        console.error("Error opening settings:", error);
      }
    }
  };

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.96, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  return (
    <View style={styles.container}>
      <Image
        source={splashContent.image}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={[
          "transparent",
          "transparent",
          "rgba(0,0,0,0.15)",
          "rgba(0,0,0,0.5)",
          "rgba(0,0,0,0.8)",
        ]}
        style={styles.gradient}
        locations={[0, 0.35, 0.5, 0.7, 1]}
      />

      <View style={styles.textContainer}>
        <ThemedText style={styles.subtitle}>
          {splashContent.subtitle}
        </ThemedText>
        <ThemedText style={styles.description}>
          {splashContent.description}
        </ThemedText>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.xl }]}>
        {permissionDenied ? (
          <View style={styles.permissionDenied}>
            <ThemedText style={styles.deniedText}>
              Location access is required to discover monuments near you.
            </ThemedText>
            <View style={styles.buttonRow}>
              {Platform.OS !== "web" && (
                <Pressable
                  onPress={handleOpenSettings}
                  style={[styles.secondaryButton, { borderColor: "rgba(255,255,255,0.3)" }]}
                >
                  <ThemedText style={styles.secondaryButtonText}>Settings</ThemedText>
                </Pressable>
              )}
              <Pressable
                onPress={handleStart}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
              >
                <Animated.View style={buttonAnimatedStyle}>
                  <LinearGradient
                    colors={["#38b2ac", "#319795"]}
                    style={styles.primaryButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <ThemedText style={styles.buttonText}>Try Again</ThemedText>
                  </LinearGradient>
                </Animated.View>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={handleStart}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={loading}
            testID="onboarding-start-button"
          >
            <Animated.View style={buttonAnimatedStyle}>
              <LinearGradient
                colors={["#38b2ac", "#319795"]}
                style={[styles.primaryButton, loading && styles.buttonDisabled]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                {loading ? (
                  <ThemedText style={styles.buttonText}>Getting Location...</ThemedText>
                ) : (
                  <>
                    <ThemedText style={styles.buttonText}>Start Exploring</ThemedText>
                    <Feather name="map-pin" size={18} color="#FFFFFF" />
                  </>
                )}
              </LinearGradient>
            </Animated.View>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  heroImage: {
    width: width,
    height: height + 50,
    position: "absolute",
    top: -25,
    left: 0,
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    width: width,
    height: height,
  },
  textContainer: {
    position: "absolute",
    bottom: 200,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "JosefinSans_500Medium",
    letterSpacing: 2,
    marginBottom: Spacing.md,
    textAlign: "center",
    color: "#81e6d9",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  description: {
    fontSize: 16,
    fontFamily: "JosefinSans_300Light",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 340,
    color: "rgba(255, 255, 255, 0.95)",
    textShadowColor: "rgba(0, 0, 0, 0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing["2xl"],
    paddingTop: Spacing.xl,
    alignItems: "center",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
    borderRadius: BorderRadius.full,
    minWidth: 220,
    ...Shadows.floating,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontFamily: "JosefinSans_600SemiBold",
    letterSpacing: 1,
  },
  secondaryButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  secondaryButtonText: {
    color: "#FFFFFF",
    fontFamily: "JosefinSans_500Medium",
    fontSize: 15,
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  permissionDenied: {
    alignItems: "center",
  },
  deniedText: {
    textAlign: "center",
    marginBottom: Spacing.lg,
    color: "rgba(255, 255, 255, 0.8)",
    maxWidth: 280,
    fontFamily: "JosefinSans_400Regular",
  },
});
