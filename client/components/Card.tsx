import React from "react";
import { StyleSheet, Pressable, ViewStyle, Platform, View } from "react-native";
import { BlurView } from "expo-blur";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  WithSpringConfig,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Animation, GlassEffect } from "@/constants/theme";

interface CardProps {
  elevation?: number;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  glass?: boolean;
  animated?: boolean;
}

const springConfig: WithSpringConfig = {
  damping: Animation.spring.damping,
  mass: Animation.spring.mass,
  stiffness: Animation.spring.stiffness,
};

const getBackgroundColorForElevation = (
  elevation: number,
  theme: any,
): string => {
  switch (elevation) {
    case 1:
      return theme.backgroundDefault;
    case 2:
      return theme.backgroundSecondary;
    case 3:
      return theme.backgroundTertiary;
    default:
      return theme.backgroundRoot;
  }
};

const getShadowForElevation = (elevation: number) => {
  switch (elevation) {
    case 1:
      return Shadows.soft;
    case 2:
      return Shadows.card;
    case 3:
      return Shadows.floating;
    default:
      return {};
  }
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  elevation = 1,
  title,
  description,
  children,
  onPress,
  style,
  glass = false,
  animated = true,
}: CardProps) {
  const { theme, isDark } = useTheme();
  const scale = useSharedValue(1);
  const pressed = useSharedValue(0);

  const cardBackgroundColor = glass
    ? theme.backgroundGlass
    : getBackgroundColorForElevation(elevation, theme);
  const shadow = getShadowForElevation(elevation);

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(pressed.value, [0, 1], [0, -2]);
    return {
      transform: [
        { scale: scale.value },
        { translateY: animated ? translateY : 0 },
      ],
    };
  });

  const handlePressIn = () => {
    if (animated) {
      scale.value = withSpring(0.98, springConfig);
      pressed.value = withTiming(1, { duration: Animation.fast });
    }
  };

  const handlePressOut = () => {
    if (animated) {
      scale.value = withSpring(1, springConfig);
      pressed.value = withTiming(0, { duration: Animation.fast });
    }
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const content = (
    <>
      {title ? (
        <ThemedText type="h4" style={styles.cardTitle}>
          {title}
        </ThemedText>
      ) : null}
      {description ? (
        <ThemedText type="small" style={[styles.cardDescription, { color: theme.textSecondary }]}>
          {description}
        </ThemedText>
      ) : null}
      {children}
    </>
  );

  if (glass && Platform.OS === "ios") {
    return (
      <AnimatedPressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.cardContainer, animatedStyle, style]}
      >
        <BlurView
          intensity={GlassEffect.blur * 4}
          tint={isDark ? "dark" : "light"}
          style={[
            styles.card,
            styles.glassCard,
            shadow,
          ]}
        >
          {content}
        </BlurView>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        {
          backgroundColor: cardBackgroundColor,
          borderColor: glass ? GlassEffect.borderColor : "transparent",
          borderWidth: glass ? GlassEffect.borderWidth : 0,
        },
        shadow,
        animatedStyle,
        style,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

export function GlassCard({
  children,
  style,
  ...props
}: Omit<CardProps, "glass">) {
  return (
    <Card glass {...props} style={style}>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    overflow: "hidden",
    borderRadius: BorderRadius.xl,
  },
  card: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
  },
  glassCard: {
    borderWidth: GlassEffect.borderWidth,
    borderColor: GlassEffect.borderColor,
  },
  cardTitle: {
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    marginBottom: Spacing.sm,
  },
});
