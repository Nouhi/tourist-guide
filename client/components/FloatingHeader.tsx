import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface FloatingHeaderProps {
  onMenuPress: () => void;
  isItineraryMode: boolean;
  onExitRoute: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FloatingHeader({
  onMenuPress,
  isItineraryMode,
  onExitRoute,
}: FloatingHeaderProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const menuScale = useSharedValue(1);
  const exitScale = useSharedValue(1);

  const menuAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: menuScale.value }],
  }));

  const exitAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: exitScale.value }],
  }));

  const handleMenuPressIn = () => {
    menuScale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  };

  const handleMenuPressOut = () => {
    menuScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleMenuPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onMenuPress();
  };

  const handleExitPressIn = () => {
    exitScale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
  };

  const handleExitPressOut = () => {
    exitScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleExitPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onExitRoute();
  };

  return (
    <View style={[styles.container, { top: insets.top + Spacing.md }]}>
      <View style={styles.row}>
        <AnimatedPressable
          onPress={handleMenuPress}
          onPressIn={handleMenuPressIn}
          onPressOut={handleMenuPressOut}
          style={[
            styles.menuButton,
            { backgroundColor: theme.backgroundDefault },
            Shadows.floating,
            menuAnimatedStyle,
          ]}
        >
          <Feather name="menu" size={22} color={theme.text} />
        </AnimatedPressable>

        {isItineraryMode && (
          <AnimatedPressable
            onPress={handleExitPress}
            onPressIn={handleExitPressIn}
            onPressOut={handleExitPressOut}
            style={[
              styles.exitButton,
              { backgroundColor: theme.link },
              Shadows.floating,
              exitAnimatedStyle,
            ]}
          >
            <Feather name="x" size={18} color="#FFFFFF" />
          </AnimatedPressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 100,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  menuButton: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  exitButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    justifyContent: "center",
  },
});
