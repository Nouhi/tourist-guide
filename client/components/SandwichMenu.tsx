import React, { useState } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Modal,
  ScrollView,
  Dimensions,
} from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutRight,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import {
  LanguageCode,
  MonumentType,
  SUPPORTED_LANGUAGES,
  MONUMENT_TYPE_COLORS,
} from "@/lib/types";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

const { width } = Dimensions.get("window");
const MENU_WIDTH = width * 0.85;

interface MonumentCategory {
  title: string;
  types: { type: MonumentType; label: string }[];
}

const MONUMENT_CATEGORIES: MonumentCategory[] = [
  {
    title: "Religious Sites",
    types: [
      { type: "temple", label: "Temples" },
      { type: "church", label: "Churches" },
      { type: "mosque", label: "Mosques" },
    ],
  },
  {
    title: "Cultural & Arts",
    types: [
      { type: "museum", label: "Museums" },
      { type: "gallery", label: "Galleries" },
      { type: "palace", label: "Palaces" },
    ],
  },
  {
    title: "Nature & Views",
    types: [
      { type: "park", label: "Parks" },
      { type: "garden", label: "Gardens" },
      { type: "viewpoint", label: "Viewpoints" },
    ],
  },
  {
    title: "Architecture",
    types: [
      { type: "tower", label: "Towers" },
      { type: "bridge", label: "Bridges" },
      { type: "gate", label: "Gates" },
      { type: "square", label: "Squares" },
    ],
  },
  {
    title: "Historical",
    types: [
      { type: "monument", label: "Monuments" },
      { type: "ruins", label: "Ruins" },
      { type: "historic", label: "Historic Sites" },
    ],
  },
];

interface SandwichMenuProps {
  visible: boolean;
  onClose: () => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  selectedCategory: MonumentType | null;
  onCategoryChange: (type: MonumentType | null) => void;
  isItineraryMode: boolean;
  onPlanRoute: () => void;
  onExitRoute: () => void;
  monumentCounts?: Record<MonumentType, number>;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function SandwichMenu({
  visible,
  onClose,
  language,
  onLanguageChange,
  selectedCategory,
  onCategoryChange,
  isItineraryMode,
  onPlanRoute,
  onExitRoute,
  monumentCounts = {} as Record<MonumentType, number>,
}: SandwichMenuProps) {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const handleLanguageSelect = (lang: LanguageCode) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onLanguageChange(lang);
  };

  const handleCategorySelect = (type: MonumentType | null) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onCategoryChange(type);
  };

  const handlePlanRoute = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPlanRoute();
    onClose();
  };

  const handleExitRoute = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onExitRoute();
    onClose();
  };

  const toggleSection = (section: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedSection(expandedSection === section ? null : section);
  };

  const currentLanguage = SUPPORTED_LANGUAGES.find((l) => l.code === language);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(200)}
          style={styles.backdrop}
        >
          <Pressable style={styles.backdropPress} onPress={onClose} />
        </Animated.View>

        <Animated.View
          entering={SlideInRight.springify().damping(20).stiffness(150)}
          exiting={SlideOutRight.springify().damping(20).stiffness(150)}
          style={[
            styles.menuContainer,
            {
              backgroundColor: isDark
                ? "rgba(30, 39, 46, 0.95)"
                : "rgba(255, 255, 255, 0.95)",
              paddingTop: insets.top + Spacing.lg,
              paddingBottom: insets.bottom + Spacing.lg,
            },
          ]}
        >
          <BlurView
            intensity={isDark ? 40 : 60}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.menuContent}>
            <View style={styles.header}>
              <ThemedText style={[styles.menuTitle, { color: theme.text }]}>
                Menu
              </ThemedText>
              <Pressable
                onPress={onClose}
                hitSlop={12}
                style={styles.closeButton}
              >
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
            >
              <Pressable
                onPress={isItineraryMode ? handleExitRoute : handlePlanRoute}
                style={[
                  styles.planRouteButton,
                  {
                    backgroundColor: isItineraryMode
                      ? theme.link
                      : theme.link,
                  },
                ]}
              >
                <Feather
                  name={isItineraryMode ? "x-circle" : "navigation"}
                  size={20}
                  color="#FFFFFF"
                />
                <ThemedText style={styles.planRouteText}>
                  {isItineraryMode ? "Exit Route" : "Plan Route"}
                </ThemedText>
              </Pressable>

              <View style={styles.section}>
                <Pressable
                  onPress={() => toggleSection("language")}
                  style={[
                    styles.sectionHeader,
                    { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" },
                  ]}
                >
                  <View style={styles.sectionHeaderLeft}>
                    <Feather name="globe" size={18} color={theme.link} />
                    <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
                      Language
                    </ThemedText>
                  </View>
                  <View style={styles.sectionHeaderRight}>
                    <ThemedText style={[styles.currentValue, { color: theme.textSecondary }]}>
                      {currentLanguage?.name}
                    </ThemedText>
                    <Feather
                      name={expandedSection === "language" ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={theme.textSecondary}
                    />
                  </View>
                </Pressable>

                {expandedSection === "language" && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    style={styles.sectionContent}
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <Pressable
                        key={lang.code}
                        onPress={() => handleLanguageSelect(lang.code)}
                        style={[
                          styles.optionRow,
                          language === lang.code && {
                            backgroundColor: isDark
                              ? "rgba(0, 109, 119, 0.2)"
                              : "rgba(0, 109, 119, 0.1)",
                          },
                        ]}
                      >
                        <ThemedText
                          style={[
                            styles.optionLabel,
                            { color: theme.text },
                            language === lang.code && { fontWeight: "600" },
                          ]}
                        >
                          {lang.name}
                        </ThemedText>
                        {language === lang.code && (
                          <Feather name="check" size={18} color={theme.link} />
                        )}
                      </Pressable>
                    ))}
                  </Animated.View>
                )}
              </View>

              <View style={styles.section}>
                <Pressable
                  onPress={() => toggleSection("category")}
                  style={[
                    styles.sectionHeader,
                    { backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" },
                  ]}
                >
                  <View style={styles.sectionHeaderLeft}>
                    <Feather name="filter" size={18} color={theme.link} />
                    <ThemedText style={[styles.sectionTitle, { color: theme.text }]}>
                      Filter by Category
                    </ThemedText>
                  </View>
                  <View style={styles.sectionHeaderRight}>
                    <ThemedText style={[styles.currentValue, { color: theme.textSecondary }]}>
                      {selectedCategory
                        ? selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)
                        : "All"}
                    </ThemedText>
                    <Feather
                      name={expandedSection === "category" ? "chevron-up" : "chevron-down"}
                      size={18}
                      color={theme.textSecondary}
                    />
                  </View>
                </Pressable>

                {expandedSection === "category" && (
                  <Animated.View
                    entering={FadeIn.duration(200)}
                    style={styles.sectionContent}
                  >
                    <Pressable
                      onPress={() => handleCategorySelect(null)}
                      style={[
                        styles.optionRow,
                        selectedCategory === null && {
                          backgroundColor: isDark
                            ? "rgba(0, 109, 119, 0.2)"
                            : "rgba(0, 109, 119, 0.1)",
                        },
                      ]}
                    >
                      <View style={styles.categoryOption}>
                        <View
                          style={[
                            styles.categoryDot,
                            { backgroundColor: theme.link },
                          ]}
                        />
                        <ThemedText
                          style={[
                            styles.optionLabel,
                            { color: theme.text },
                            selectedCategory === null && { fontWeight: "600" },
                          ]}
                        >
                          All Types
                        </ThemedText>
                      </View>
                      {selectedCategory === null && (
                        <Feather name="check" size={18} color={theme.link} />
                      )}
                    </Pressable>

                    {MONUMENT_CATEGORIES.map((category) => (
                      <View key={category.title}>
                        <ThemedText
                          style={[
                            styles.categoryGroupTitle,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {category.title}
                        </ThemedText>
                        {category.types.map((item) => {
                          const colors = MONUMENT_TYPE_COLORS[item.type];
                          const count = monumentCounts[item.type] || 0;
                          return (
                            <Pressable
                              key={item.type}
                              onPress={() => handleCategorySelect(item.type)}
                              style={[
                                styles.optionRow,
                                selectedCategory === item.type && {
                                  backgroundColor: isDark
                                    ? "rgba(0, 109, 119, 0.2)"
                                    : "rgba(0, 109, 119, 0.1)",
                                },
                              ]}
                            >
                              <View style={styles.categoryOption}>
                                <View
                                  style={[
                                    styles.categoryDot,
                                    { backgroundColor: colors.primary },
                                  ]}
                                />
                                <ThemedText
                                  style={[
                                    styles.optionLabel,
                                    { color: theme.text },
                                    selectedCategory === item.type && {
                                      fontWeight: "600",
                                    },
                                  ]}
                                >
                                  {item.label}
                                </ThemedText>
                                {count > 0 && (
                                  <ThemedText
                                    style={[
                                      styles.countBadge,
                                      { color: theme.textSecondary },
                                    ]}
                                  >
                                    ({count})
                                  </ThemedText>
                                )}
                              </View>
                              {selectedCategory === item.type && (
                                <Feather
                                  name="check"
                                  size={18}
                                  color={theme.link}
                                />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    ))}
                  </Animated.View>
                )}
              </View>
            </ScrollView>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  backdropPress: {
    flex: 1,
  },
  menuContainer: {
    width: MENU_WIDTH,
    height: "100%",
    overflow: "hidden",
  },
  menuContent: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  menuTitle: {
    fontSize: 28,
    fontFamily: "Comfortaa_700Bold",
  },
  closeButton: {
    padding: Spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  planRouteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    ...Shadows.card,
  },
  planRouteText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  sectionHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  currentValue: {
    fontSize: 14,
  },
  sectionContent: {
    paddingTop: Spacing.sm,
  },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    marginBottom: 2,
  },
  optionLabel: {
    fontSize: 15,
  },
  categoryOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  categoryGroupTitle: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  countBadge: {
    fontSize: 13,
    marginLeft: Spacing.xs,
  },
});
