import React, { useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Image } from "expo-image";
import Animated, { FadeIn } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { AudioControls } from "@/components/AudioControls";
import { useTheme } from "@/hooks/useTheme";
import { useSpeech } from "@/hooks/useSpeech";
import { useApp } from "@/context/AppContext";
import { Monument, MonumentDetail } from "@/lib/types";
import { fetchMonumentDetails } from "@/lib/wikipediaService";
import { formatDistance } from "@/lib/itineraryGenerator";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface MonumentDetailScreenProps {
  monument: Monument;
  onClose: () => void;
}

export default function MonumentDetailScreen({
  monument,
  onClose,
}: MonumentDetailScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { language } = useApp();
  const { audioState, speak, stop, pause, resume } = useSpeech();
  const [detail, setDetail] = useState<MonumentDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchMonumentDetails(monument.pageid, language)
      .then(setDetail)
      .finally(() => setLoading(false));

    return () => {
      stop();
    };
  }, [monument, language]);

  const handlePlay = () => {
    if (detail?.extract) {
      speak(detail.extract, language);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.link} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: headerHeight + Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {detail?.thumbnail && (
        <Animated.View entering={FadeIn.duration(400)}>
          <Image
            source={{ uri: detail.thumbnail.source }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        </Animated.View>
      )}

      <View style={styles.header}>
        <ThemedText type="h2">{detail?.title || monument.title}</ThemedText>

        {monument.dist && (
          <View style={[styles.distanceBadge, { backgroundColor: theme.muted }]}>
            <Feather name="navigation" size={14} color={theme.link} />
            <ThemedText type="small" style={{ color: theme.link }}>
              {formatDistance(monument.dist)}
            </ThemedText>
          </View>
        )}
      </View>

      {detail?.extract && (
        <>
          <ThemedText type="body" style={styles.description}>
            {detail.extract}
          </ThemedText>

          <View style={[styles.divider, { backgroundColor: theme.border }]} />

          <AudioControls
            audioState={audioState}
            onPlay={handlePlay}
            onPause={pause}
            onResume={resume}
            onStop={stop}
          />
        </>
      )}

      {!detail && (
        <ThemedText type="body" style={styles.noDetail}>
          No details available for this monument.
        </ThemedText>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  image: {
    width: "100%",
    height: 250,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.md,
  },
  description: {
    lineHeight: 26,
  },
  divider: {
    height: 1,
    marginVertical: Spacing.xl,
  },
  noDetail: {
    opacity: 0.7,
  },
});
