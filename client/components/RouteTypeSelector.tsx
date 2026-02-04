import React, { useState } from "react";
import { View, StyleSheet, Pressable, ScrollView, Modal } from "react-native";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  FadeIn,
  FadeOut,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { MonumentType, MONUMENT_TYPE_COLORS } from "@/lib/types";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface RouteCategory {
  title: string;
  emoji: string;
  types: { type: MonumentType; label: string; emoji: string }[];
}

const ROUTE_CATEGORIES: RouteCategory[] = [
  {
    title: "Cultural & Religious",
    emoji: "🏛️",
    types: [
      { type: "temple", label: "Temples", emoji: "🛕" },
      { type: "mosque", label: "Mosques", emoji: "🕌" },
      { type: "church", label: "Churches", emoji: "⛪" },
    ],
  },
  {
    title: "Arts & History",
    emoji: "🎨",
    types: [
      { type: "museum", label: "Museums", emoji: "🏛️" },
      { type: "gallery", label: "Galleries", emoji: "🎨" },
      { type: "historic", label: "Historic Sites", emoji: "📜" },
    ],
  },
  {
    title: "Architecture",
    emoji: "👑",
    types: [
      { type: "palace", label: "Palaces", emoji: "👑" },
      { type: "tower", label: "Towers", emoji: "🗼" },
      { type: "monument", label: "Monuments", emoji: "🗽" },
    ],
  },
  {
    title: "Nature & Views",
    emoji: "🌳",
    types: [
      { type: "park", label: "Parks/Gardens", emoji: "🌳" },
      { type: "viewpoint", label: "Viewpoints", emoji: "🏔️" },
      { type: "square", label: "Squares", emoji: "⛲" },
    ],
  },
];

interface RouteTypeSelectorProps {
  visible: boolean;
  onClose: () => void;
  onGenerateRoute: (selectedType: MonumentType | null) => void;
  monumentCounts: Record<string, number>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function RouteTypeSelector({
  visible,
  onClose,
  onGenerateRoute,
  monumentCounts,
}: RouteTypeSelectorProps) {
  const { theme, isDark } = useTheme();
  const [selectedType, setSelectedType] = useState<MonumentType | null>(null);
  const generateScale = useSharedValue(1);

  const generateAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: generateScale.value }],
  }));

  const handleTypeSelect = (type: MonumentType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedType(selectedType === type ? null : type);
  };

  const handleGenerate = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onGenerateRoute(selectedType);
  };

  const handleClose = () => {
    setSelectedType(null);
    onClose();
  };

  const totalCount = Object.values(monumentCounts).reduce((a, b) => a + b, 0);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={styles.overlayBackground}
        />
      </Pressable>

      <View style={styles.centeredContainer}>
        <Animated.View
          entering={FadeIn.duration(250).springify()}
          style={[
            styles.panel,
            { backgroundColor: theme.backgroundDefault },
            Shadows.elevated,
          ]}
        >
          <View style={styles.header}>
            <ThemedText style={styles.title}>Choose Route Type</ThemedText>
            <Pressable onPress={handleClose} style={styles.closeButton}>
              <Feather name="x" size={24} color={theme.tabIconDefault} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {ROUTE_CATEGORIES.map((category) => (
              <View key={category.title} style={styles.categoryContainer}>
                <ThemedText style={styles.categoryTitle}>
                  {category.emoji} {category.title}
                </ThemedText>

                {category.types.map((item) => {
                  const count = monumentCounts[item.type] || 0;
                  const isSelected = selectedType === item.type;
                  const colors = MONUMENT_TYPE_COLORS[item.type];
                  const isDisabled = count === 0;

                  return (
                    <Pressable
                      key={item.type}
                      onPress={() => !isDisabled && handleTypeSelect(item.type)}
                      style={[
                        styles.typeRow,
                        {
                          backgroundColor: isSelected
                            ? colors.primary + "20"
                            : "transparent",
                          borderColor: isSelected ? colors.primary : theme.border,
                          opacity: isDisabled ? 0.4 : 1,
                        },
                      ]}
                      disabled={isDisabled}
                    >
                      <View style={styles.radioContainer}>
                        <View
                          style={[
                            styles.radioOuter,
                            {
                              borderColor: isSelected ? colors.primary : theme.tabIconDefault,
                            },
                          ]}
                        >
                          {isSelected ? (
                            <View
                              style={[
                                styles.radioInner,
                                { backgroundColor: colors.primary },
                              ]}
                            />
                          ) : null}
                        </View>
                      </View>

                      <ThemedText style={styles.typeEmoji}>{item.emoji}</ThemedText>
                      <ThemedText
                        style={[
                          styles.typeLabel,
                          isSelected && { color: colors.primary, fontWeight: "600" },
                        ]}
                      >
                        {item.label}
                      </ThemedText>

                      <View
                        style={[
                          styles.countBadge,
                          { backgroundColor: count > 0 ? colors.primary + "30" : theme.muted },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.countText,
                            { color: count > 0 ? colors.primary : theme.tabIconDefault },
                          ]}
                        >
                          {count}
                        </ThemedText>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}

            <Pressable
              onPress={() => handleTypeSelect("default" as MonumentType)}
              style={[
                styles.typeRow,
                styles.allTypesRow,
                {
                  backgroundColor: selectedType === null || selectedType === "default"
                    ? theme.link + "20"
                    : "transparent",
                  borderColor: selectedType === null || selectedType === "default"
                    ? theme.link
                    : theme.border,
                },
              ]}
            >
              <View style={styles.radioContainer}>
                <View
                  style={[
                    styles.radioOuter,
                    {
                      borderColor: selectedType === null || selectedType === "default"
                        ? theme.link
                        : theme.tabIconDefault,
                    },
                  ]}
                >
                  {(selectedType === null || selectedType === "default") ? (
                    <View style={[styles.radioInner, { backgroundColor: theme.link }]} />
                  ) : null}
                </View>
              </View>
              <ThemedText style={styles.typeEmoji}>🗺️</ThemedText>
              <ThemedText
                style={[
                  styles.typeLabel,
                  (selectedType === null || selectedType === "default") && {
                    color: theme.link,
                    fontWeight: "600",
                  },
                ]}
              >
                All Types (Best Mix)
              </ThemedText>
              <View style={[styles.countBadge, { backgroundColor: theme.link + "30" }]}>
                <ThemedText style={[styles.countText, { color: theme.link }]}>
                  {totalCount}
                </ThemedText>
              </View>
            </Pressable>
          </ScrollView>

          <AnimatedPressable
            onPress={handleGenerate}
            onPressIn={() => {
              generateScale.value = withSpring(0.95);
            }}
            onPressOut={() => {
              generateScale.value = withSpring(1);
            }}
            style={[
              styles.generateButton,
              { backgroundColor: theme.link },
              generateAnimatedStyle,
            ]}
          >
            <Feather name="navigation" size={18} color="#FFFFFF" />
            <ThemedText style={styles.generateButtonText}>
              Generate Route
            </ThemedText>
          </AnimatedPressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  panel: {
    width: "100%",
    maxWidth: 400,
    maxHeight: "80%",
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  closeButton: {
    padding: Spacing.xs,
  },
  scrollView: {
    maxHeight: 400,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  categoryContainer: {
    marginBottom: Spacing.md,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    opacity: 0.7,
  },
  typeRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    marginBottom: Spacing.xs,
  },
  allTypesRow: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  radioContainer: {
    marginRight: Spacing.sm,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  typeEmoji: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  typeLabel: {
    flex: 1,
    fontSize: 15,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    minWidth: 28,
    alignItems: "center",
  },
  countText: {
    fontSize: 12,
    fontWeight: "600",
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.md,
    margin: Spacing.lg,
    marginTop: 0,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
  },
  generateButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
