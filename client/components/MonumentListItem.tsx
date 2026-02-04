import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Image } from "expo-image";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeInRight,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Monument, MonumentDetail } from "@/lib/types";
import { formatDistance } from "@/lib/itineraryGenerator";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface MonumentListItemProps {
  monument: Monument;
  detail?: MonumentDetail | null;
  onPress: () => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function MonumentListItem({
  monument,
  detail,
  onPress,
  index,
}: MonumentListItemProps) {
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
    <Animated.View entering={FadeInRight.delay(index * 80).duration(400)}>
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.container,
          { backgroundColor: theme.backgroundDefault },
          Shadows.card,
          animatedStyle,
        ]}
      >
        {detail?.thumbnail ? (
          <Image
            source={{ uri: detail.thumbnail.source }}
            style={styles.thumbnail}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[styles.placeholder, { backgroundColor: theme.muted }]}>
            <Feather name="image" size={24} color={theme.tabIconDefault} />
          </View>
        )}

        <View style={styles.content}>
          <ThemedText type="body" style={styles.title} numberOfLines={2}>
            {monument.title}
          </ThemedText>
          <View style={styles.distanceRow}>
            <Feather name="navigation" size={12} color={theme.link} />
            <ThemedText type="small" style={{ color: theme.link }}>
              {monument.dist ? formatDistance(monument.dist) : "Nearby"}
            </ThemedText>
          </View>
        </View>

        <Feather
          name="chevron-right"
          size={20}
          color={theme.tabIconDefault}
          style={styles.arrow}
        />
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    overflow: "hidden",
  },
  thumbnail: {
    width: 72,
    height: 72,
  },
  placeholder: {
    width: 72,
    height: 72,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  title: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  distanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  arrow: {
    marginRight: Spacing.md,
  },
});
