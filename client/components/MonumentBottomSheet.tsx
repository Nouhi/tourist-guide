import React, { useCallback, useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { Image } from "expo-image";
import BottomSheet, {
  BottomSheetScrollView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { AudioControls } from "@/components/AudioControls";
import { useTheme } from "@/hooks/useTheme";
import { useSpeech } from "@/hooks/useSpeech";
import { Monument, MonumentDetail, LanguageCode } from "@/lib/types";
import { fetchMonumentDetails } from "@/lib/wikipediaService";
import { formatDistance } from "@/lib/itineraryGenerator";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface MonumentBottomSheetProps {
  monument: Monument | null;
  onClose: () => void;
  language: LanguageCode;
  bottomSheetRef: React.RefObject<BottomSheet>;
}

export function MonumentBottomSheet({
  monument,
  onClose,
  language,
  bottomSheetRef,
}: MonumentBottomSheetProps) {
  const { theme, isDark } = useTheme();
  const { audioState, speak, stop, pause, resume } = useSpeech();
  const [detail, setDetail] = useState<MonumentDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (monument) {
      setLoading(true);
      fetchMonumentDetails(monument.pageid, language)
        .then(setDetail)
        .finally(() => setLoading(false));
    } else {
      setDetail(null);
      stop();
    }
  }, [monument, language]);

  const handlePlay = useCallback(() => {
    if (detail?.extract) {
      speak(detail.extract, language);
    }
  }, [detail, language, speak]);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const handleSheetChanges = useCallback(
    (index: number) => {
      if (index === -1) {
        stop();
        onClose();
      }
    },
    [onClose, stop]
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      snapPoints={["50%", "85%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      onChange={handleSheetChanges}
      backgroundStyle={{ backgroundColor: theme.backgroundRoot }}
      handleIndicatorStyle={{ backgroundColor: theme.border }}
    >
      <BottomSheetScrollView
        contentContainerStyle={[
          styles.content,
          { backgroundColor: theme.backgroundRoot },
        ]}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.link} />
          </View>
        ) : detail ? (
          <>
            {detail.thumbnail && (
              <Image
                source={{ uri: detail.thumbnail.source }}
                style={styles.image}
                contentFit="cover"
                transition={200}
              />
            )}

            <View style={styles.header}>
              <ThemedText type="h3" style={styles.title}>
                {detail.title}
              </ThemedText>
              {monument?.dist && (
                <View
                  style={[styles.distanceBadge, { backgroundColor: theme.muted }]}
                >
                  <Feather name="navigation" size={14} color={theme.link} />
                  <ThemedText type="small" style={{ color: theme.link }}>
                    {formatDistance(monument.dist)}
                  </ThemedText>
                </View>
              )}
            </View>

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
        ) : monument ? (
          <View style={styles.header}>
            <ThemedText type="h3">{monument.title}</ThemedText>
            <ThemedText type="body" style={styles.noDetail}>
              No details available for this monument.
            </ThemedText>
          </View>
        ) : null}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: Spacing["4xl"],
  },
  loadingContainer: {
    padding: Spacing["4xl"],
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: 200,
    marginBottom: Spacing.lg,
  },
  header: {
    paddingHorizontal: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  distanceBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.lg,
  },
  description: {
    paddingHorizontal: Spacing.lg,
    lineHeight: 24,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  noDetail: {
    opacity: 0.7,
    marginTop: Spacing.md,
  },
});
