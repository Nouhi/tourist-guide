import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { AudioState } from "@/lib/types";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface AudioControlsProps {
  audioState: AudioState;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AudioControls({
  audioState,
  onPlay,
  onPause,
  onResume,
  onStop,
}: AudioControlsProps) {
  const { theme } = useTheme();
  const playScale = useSharedValue(1);
  const stopScale = useSharedValue(1);

  const playAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playScale.value }],
  }));

  const stopAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: stopScale.value }],
  }));

  const handlePlayPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    playScale.value = withSequence(
      withSpring(0.9, { damping: 15, stiffness: 300 }),
      withSpring(1, { damping: 15, stiffness: 300 })
    );

    if (audioState === "idle") {
      onPlay();
    } else if (audioState === "playing") {
      onPause();
    } else if (audioState === "paused") {
      onResume();
    }
  };

  const handleStopPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    stopScale.value = withSequence(
      withSpring(0.9, { damping: 15, stiffness: 300 }),
      withSpring(1, { damping: 15, stiffness: 300 })
    );
    onStop();
  };

  const getPlayIcon = (): keyof typeof Feather.glyphMap => {
    if (audioState === "playing") return "pause";
    return "play";
  };

  const getStatusText = () => {
    switch (audioState) {
      case "playing":
        return "Playing audio tour...";
      case "paused":
        return "Paused";
      default:
        return "Listen to audio guide";
    }
  };

  return (
    <View style={styles.container}>
      <ThemedText type="small" style={styles.statusText}>
        {getStatusText()}
      </ThemedText>

      <View style={styles.controls}>
        <AnimatedPressable
          onPress={handlePlayPress}
          style={[playAnimatedStyle]}
        >
          <LinearGradient
            colors={[theme.markerStart, theme.markerEnd]}
            style={[styles.playButton, Shadows.floating]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Feather name={getPlayIcon()} size={28} color="#FFFFFF" />
          </LinearGradient>
        </AnimatedPressable>

        {audioState !== "idle" && (
          <AnimatedPressable
            onPress={handleStopPress}
            style={[
              styles.stopButton,
              { backgroundColor: theme.backgroundSecondary },
              stopAnimatedStyle,
            ]}
          >
            <Feather name="square" size={20} color={theme.text} />
          </AnimatedPressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
  },
  statusText: {
    marginBottom: Spacing.md,
    opacity: 0.7,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  stopButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
