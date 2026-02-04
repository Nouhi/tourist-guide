import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInRight,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { ItineraryStop } from "@/lib/types";
import { formatDistance, formatWalkTime } from "@/lib/itineraryGenerator";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface ItineraryStopCardProps {
  stop: ItineraryStop;
  onPress: () => void;
  isLast: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ItineraryStopCard({
  stop,
  onPress,
  isLast,
}: ItineraryStopCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 200 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View
      entering={FadeInRight.delay(stop.order * 100).duration(400)}
      style={styles.wrapper}
    >
      <View style={styles.timeline}>
        <LinearGradient
          colors={[theme.markerStart, theme.markerEnd]}
          style={styles.orderBadge}
        >
          <ThemedText style={styles.orderText}>{stop.order}</ThemedText>
        </LinearGradient>
        {!isLast && (
          <View style={[styles.line, { backgroundColor: theme.border }]} />
        )}
      </View>

      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          { backgroundColor: theme.backgroundDefault },
          Shadows.card,
          animatedStyle,
        ]}
      >
        <ThemedText type="body" style={styles.title} numberOfLines={2}>
          {stop.monument.title}
        </ThemedText>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="navigation" size={12} color={theme.tabIconDefault} />
            <ThemedText type="small" style={{ color: theme.tabIconDefault }}>
              {formatDistance(stop.distanceFromPrevious)}
            </ThemedText>
          </View>
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={theme.tabIconDefault} />
            <ThemedText type="small" style={{ color: theme.tabIconDefault }}>
              {formatWalkTime(stop.estimatedWalkTimeMinutes)}
            </ThemedText>
          </View>
        </View>

        <ThemedText type="small" style={styles.reason} numberOfLines={2}>
          {stop.reason}
        </ThemedText>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  timeline: {
    width: 40,
    alignItems: "center",
  },
  orderBadge: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  orderText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  line: {
    flex: 1,
    width: 2,
    marginTop: Spacing.xs,
  },
  card: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginLeft: Spacing.sm,
  },
  title: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  metaRow: {
    flexDirection: "row",
    gap: Spacing.lg,
    marginBottom: Spacing.xs,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  reason: {
    opacity: 0.6,
    fontStyle: "italic",
  },
});
