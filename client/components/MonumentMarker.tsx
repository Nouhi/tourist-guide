import React, { useEffect } from "react";
import { View, StyleSheet, Pressable, Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
  Easing,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Monument, MONUMENT_TYPE_ICONS, MONUMENT_TYPE_COLORS } from "@/lib/types";
import { ThemedText } from "@/components/ThemedText";
import { BorderRadius, Animation } from "@/constants/theme";

interface MonumentMarkerProps {
  monument: Monument;
  onPress: () => void;
  orderNumber?: number;
  isSelected?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedView = Animated.createAnimatedComponent(View);

export function MonumentMarker({
  monument,
  onPress,
  orderNumber,
  isSelected = false,
}: MonumentMarkerProps) {
  const scale = useSharedValue(1);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);
  const glowOpacity = useSharedValue(0);

  useEffect(() => {
    if (isSelected) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.4, { duration: 1000, easing: Easing.out(Easing.ease) }),
          withTiming(1, { duration: 0 })
        ),
        -1,
        false
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0, { duration: 1000, easing: Easing.out(Easing.ease) }),
          withTiming(0.6, { duration: 0 })
        ),
        -1,
        false
      );
      glowOpacity.value = withTiming(1, { duration: Animation.normal });
    } else {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
      pulseScale.value = 1;
      pulseOpacity.value = 0.6;
      glowOpacity.value = withTiming(0, { duration: Animation.normal });
    }

    return () => {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
    };
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(1.15, {
      damping: Animation.springBouncy.damping,
      stiffness: Animation.springBouncy.stiffness,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {
      damping: Animation.spring.damping,
      stiffness: Animation.spring.stiffness,
    });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  const iconName = MONUMENT_TYPE_ICONS[monument.type] || "map-pin";
  const colors = MONUMENT_TYPE_COLORS[monument.type] || MONUMENT_TYPE_COLORS.default;
  const markerSize = isSelected ? 52 : 44;
  const iconSize = isSelected ? 24 : 20;

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.container, animatedStyle]}
    >
      {isSelected ? (
        <AnimatedView
          style={[
            styles.pulseRing,
            {
              width: markerSize + 24,
              height: markerSize + 24,
              backgroundColor: colors.primary,
              borderRadius: (markerSize + 24) / 2,
            },
            pulseStyle,
          ]}
        />
      ) : null}

      <AnimatedView
        style={[
          styles.glowRing,
          {
            width: markerSize + 12,
            height: markerSize + 12,
            backgroundColor: colors.secondary + "60",
            borderRadius: (markerSize + 12) / 2,
          },
          glowStyle,
        ]}
      />

      <View style={styles.shadowWrapper}>
        <LinearGradient
          colors={[colors.secondary, colors.primary]}
          style={[
            styles.marker,
            {
              width: markerSize,
              height: markerSize,
              borderRadius: markerSize / 2,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.innerHighlight}>
            {orderNumber !== undefined ? (
              <ThemedText style={[styles.orderNumber, isSelected && styles.orderNumberSelected]}>
                {orderNumber}
              </ThemedText>
            ) : (
              <Feather
                name={iconName as any}
                size={iconSize}
                color="#FFFFFF"
              />
            )}
          </View>
        </LinearGradient>
      </View>

      <View style={styles.pointerContainer}>
        <View
          style={[
            styles.pointerShadow,
            { borderTopColor: colors.primary + "40" },
          ]}
        />
        <View
          style={[
            styles.pointer,
            { borderTopColor: colors.primary },
          ]}
        />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  pulseRing: {
    position: "absolute",
  },
  glowRing: {
    position: "absolute",
  },
  shadowWrapper: {
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  marker: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    overflow: "hidden",
  },
  innerHighlight: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  pointerContainer: {
    alignItems: "center",
    marginTop: -4,
  },
  pointerShadow: {
    position: "absolute",
    top: 3,
    width: 0,
    height: 0,
    borderLeftWidth: 9,
    borderRightWidth: 9,
    borderTopWidth: 14,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderTopWidth: 12,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  orderNumber: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  orderNumberSelected: {
    fontSize: 18,
  },
});
