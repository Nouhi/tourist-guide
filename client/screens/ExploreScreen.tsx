import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, FlatList, RefreshControl, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { MonumentListItem } from "@/components/MonumentListItem";
import { EmptyState } from "@/components/EmptyState";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { useApp } from "@/context/AppContext";
import { Monument, MonumentDetail } from "@/lib/types";
import { fetchMonumentDetails } from "@/lib/wikipediaService";
import { Spacing, BorderRadius } from "@/constants/theme";

interface ExploreScreenProps {
  onSelectMonument: (monument: Monument) => void;
}

export default function ExploreScreen({ onSelectMonument }: ExploreScreenProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { monuments, loadingMonuments, language, userLocation, refreshMonuments } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [details, setDetails] = useState<Map<number, MonumentDetail>>(new Map());

  useEffect(() => {
    monuments.forEach((monument) => {
      if (!details.has(monument.pageid)) {
        fetchMonumentDetails(monument.pageid, language).then((detail) => {
          if (detail) {
            setDetails((prev) => new Map(prev).set(monument.pageid, detail));
          }
        });
      }
    });
  }, [monuments, language]);

  const filteredMonuments = monuments.filter((monument) =>
    monument.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRefresh = useCallback(async () => {
    if (!userLocation) return;
    setRefreshing(true);
    await refreshMonuments(userLocation.lat, userLocation.lon);
    setRefreshing(false);
  }, [userLocation, refreshMonuments]);

  const renderItem = useCallback(
    ({ item, index }: { item: Monument; index: number }) => (
      <MonumentListItem
        monument={item}
        detail={details.get(item.pageid)}
        onPress={() => onSelectMonument(item)}
        index={index}
      />
    ),
    [details, onSelectMonument]
  );

  const renderEmpty = () => {
    if (loadingMonuments) return null;
    
    if (searchQuery) {
      return (
        <View style={styles.emptySearch}>
          <ThemedText type="body" style={styles.emptySearchText}>
            No monuments match "{searchQuery}"
          </ThemedText>
        </View>
      );
    }

    return (
      <EmptyState
        image={require("../../assets/images/empty-explore.png")}
        title="No Monuments Found"
        description="Move to a different area to discover historical monuments nearby."
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <View
        style={[
          styles.searchContainer,
          {
            paddingTop: headerHeight + Spacing.md,
            backgroundColor: theme.backgroundRoot,
          },
        ]}
      >
        <View style={[styles.searchBar, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="search" size={18} color={theme.tabIconDefault} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search monuments..."
            placeholderTextColor={theme.tabIconDefault}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Feather
              name="x"
              size={18}
              color={theme.tabIconDefault}
              onPress={() => setSearchQuery("")}
            />
          )}
        </View>
      </View>

      <FlatList
        data={filteredMonuments}
        renderItem={renderItem}
        keyExtractor={(item) => item.pageid.toString()}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: tabBarHeight + Spacing.xl },
          filteredMonuments.length === 0 && styles.emptyList,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.link}
          />
        }
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    height: 44,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  emptyList: {
    flex: 1,
  },
  emptySearch: {
    padding: Spacing["3xl"],
    alignItems: "center",
  },
  emptySearchText: {
    opacity: 0.7,
    textAlign: "center",
  },
});
