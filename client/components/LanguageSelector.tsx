import React from "react";
import { View, StyleSheet, Pressable, Modal } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { LanguageCode, SUPPORTED_LANGUAGES } from "@/lib/types";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface LanguageSelectorProps {
  currentLanguage: LanguageCode;
  onSelectLanguage: (lang: LanguageCode) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function LanguageSelector({
  currentLanguage,
  onSelectLanguage,
}: LanguageSelectorProps) {
  const { theme, isDark } = useTheme();
  const [isOpen, setIsOpen] = React.useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleOpen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsOpen(true);
  };

  const handleSelect = (lang: LanguageCode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectLanguage(lang);
    setIsOpen(false);
  };

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage);

  return (
    <>
      <AnimatedPressable
        onPress={handleOpen}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.button,
          { backgroundColor: theme.backgroundDefault },
          Shadows.floating,
          animatedStyle,
        ]}
      >
        <ThemedText style={styles.buttonText}>{currentLang?.flag}</ThemedText>
        <Feather name="chevron-down" size={14} color={theme.text} />
      </AnimatedPressable>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setIsOpen(false)}>
          <BlurView
            intensity={20}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={[
              styles.dropdown,
              { backgroundColor: theme.backgroundDefault },
              Shadows.card,
            ]}
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                onPress={() => handleSelect(lang.code)}
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: pressed ? theme.muted : "transparent" },
                  currentLanguage === lang.code && {
                    backgroundColor: theme.muted,
                  },
                ]}
              >
                <ThemedText style={styles.optionFlag}>{lang.flag}</ThemedText>
                <ThemedText style={styles.optionName}>{lang.name}</ThemedText>
                {currentLanguage === lang.code && (
                  <Feather name="check" size={18} color={theme.link} />
                )}
              </Pressable>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing["3xl"],
  },
  dropdown: {
    width: 200,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    paddingVertical: Spacing.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  optionFlag: {
    fontSize: 16,
    fontWeight: "600",
  },
  optionName: {
    flex: 1,
    fontSize: 16,
  },
});
