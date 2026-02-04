import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Image, Switch, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, { FadeInUp } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { SUPPORTED_LANGUAGES, LanguageCode } from "@/lib/types";
import { getWalkingSpeed, setWalkingSpeed, resetOnboarding } from "@/lib/storage";
import { reloadAppAsync } from "expo";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

export default function SettingsScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { language, setLanguage } = useApp();
  const [walkingSpeed, setSpeed] = useState(4.5);

  useEffect(() => {
    getWalkingSpeed().then(setSpeed);
  }, []);

  const handleLanguageSelect = (lang: LanguageCode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLanguage(lang);
  };

  const handleSpeedChange = (increase: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newSpeed = increase
      ? Math.min(6, walkingSpeed + 0.5)
      : Math.max(2, walkingSpeed - 0.5);
    setSpeed(newSpeed);
    setWalkingSpeed(newSpeed);
  };

  const handleResetOnboarding = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await resetOnboarding();
    reloadAppAsync();
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
        },
      ]}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Animated.View entering={FadeInUp.delay(100).duration(400)}>
        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Language
          </ThemedText>
          <ThemedText type="small" style={styles.sectionDescription}>
            Choose your preferred language for audio tours and descriptions
          </ThemedText>

          <View style={styles.languageOptions}>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                onPress={() => handleLanguageSelect(lang.code)}
                style={({ pressed }) => [
                  styles.languageOption,
                  {
                    backgroundColor:
                      language === lang.code ? theme.link : theme.backgroundDefault,
                    opacity: pressed ? 0.8 : 1,
                  },
                  Shadows.card,
                ]}
              >
                <ThemedText
                  style={[
                    styles.languageFlag,
                    { color: language === lang.code ? "#FFFFFF" : theme.text },
                  ]}
                >
                  {lang.flag}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.languageName,
                    { color: language === lang.code ? "#FFFFFF" : theme.text },
                  ]}
                >
                  {lang.name}
                </ThemedText>
                {language === lang.code && (
                  <Feather name="check" size={18} color="#FFFFFF" />
                )}
              </Pressable>
            ))}
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(200).duration(400)}>
        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            Walking Speed
          </ThemedText>
          <ThemedText type="small" style={styles.sectionDescription}>
            Adjust to get more accurate time estimates for your routes
          </ThemedText>

          <View style={[styles.speedControl, { backgroundColor: theme.backgroundDefault }]}>
            <Pressable
              onPress={() => handleSpeedChange(false)}
              style={({ pressed }) => [
                styles.speedButton,
                { backgroundColor: theme.muted, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="minus" size={20} color={theme.text} />
            </Pressable>

            <View style={styles.speedValue}>
              <ThemedText type="h3" style={{ color: theme.link }}>
                {walkingSpeed.toFixed(1)}
              </ThemedText>
              <ThemedText type="small" style={{ opacity: 0.6 }}>
                km/h
              </ThemedText>
            </View>

            <Pressable
              onPress={() => handleSpeedChange(true)}
              style={({ pressed }) => [
                styles.speedButton,
                { backgroundColor: theme.muted, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="plus" size={20} color={theme.text} />
            </Pressable>
          </View>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(300).duration(400)}>
        <View style={styles.section}>
          <ThemedText type="h4" style={styles.sectionTitle}>
            About
          </ThemedText>

          <View style={[styles.aboutCard, { backgroundColor: theme.backgroundDefault }]}>
            <Image
              source={require("../../assets/images/icon.png")}
              style={styles.aboutIcon}
              resizeMode="contain"
            />
            <ThemedText type="h4">Tourist Guide</ThemedText>
            <ThemedText type="small" style={{ opacity: 0.6 }}>
              Version 1.0.0
            </ThemedText>
            <ThemedText type="body" style={styles.aboutDescription}>
              Discover the history around you with GPS-powered monument discovery and
              personalized audio walking tours.
            </ThemedText>
            <ThemedText type="small" style={{ opacity: 0.5, marginTop: Spacing.md }}>
              Data provided by Wikipedia
            </ThemedText>

            <Pressable
              onPress={handleResetOnboarding}
              style={({ pressed }) => [
                styles.resetButton,
                { backgroundColor: theme.link, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Feather name="refresh-cw" size={16} color="#FFFFFF" />
              <ThemedText style={styles.resetButtonText}>
                View Splash Screen
              </ThemedText>
            </Pressable>
          </View>
        </View>
      </Animated.View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing["3xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.xs,
  },
  sectionDescription: {
    opacity: 0.6,
    marginBottom: Spacing.lg,
  },
  languageOptions: {
    gap: Spacing.md,
  },
  languageOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.md,
  },
  languageFlag: {
    fontSize: 16,
    fontWeight: "700",
  },
  languageName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  speedControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  speedButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  speedValue: {
    alignItems: "center",
  },
  aboutCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
  },
  aboutIcon: {
    width: 60,
    height: 60,
    marginBottom: Spacing.md,
  },
  aboutDescription: {
    textAlign: "center",
    marginTop: Spacing.md,
    opacity: 0.8,
    lineHeight: 22,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
  },
  resetButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
