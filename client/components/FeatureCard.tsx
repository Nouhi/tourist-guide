import React from "react";
import { View, StyleSheet, Image, ImageSourcePropType } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface FeatureCardProps {
  image: ImageSourcePropType;
  title: string;
  description: string;
  index: number;
}

export function FeatureCard({ image, title, description, index }: FeatureCardProps) {
  const { theme } = useTheme();

  return (
    <Animated.View
      entering={FadeInUp.delay(index * 150).duration(500).springify()}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        Shadows.card,
      ]}
    >
      <Image source={image} style={styles.image} resizeMode="cover" />
      <View style={styles.content}>
        <ThemedText type="h4" style={styles.title}>
          {title}
        </ThemedText>
        <ThemedText type="small" style={styles.description}>
          {description}
        </ThemedText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    marginBottom: Spacing.lg,
  },
  image: {
    width: 80,
    height: 80,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: "center",
  },
  title: {
    marginBottom: Spacing.xs,
  },
  description: {
    opacity: 0.7,
  },
});
