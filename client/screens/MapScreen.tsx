import React, { useRef, useEffect, useCallback, useState } from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import MapView, { Marker, Polyline, Region } from "react-native-maps";
import BottomSheet from "@gorhom/bottom-sheet";
import { ThemedText } from "@/components/ThemedText";
import { FloatingHeader } from "@/components/FloatingHeader";
import { SandwichMenu } from "@/components/SandwichMenu";
import { MonumentMarker } from "@/components/MonumentMarker";
import { MonumentBottomSheet } from "@/components/MonumentBottomSheet";
import { ItineraryPanel } from "@/components/ItineraryPanel";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useLocation } from "@/hooks/useLocation";
import { useApp } from "@/context/AppContext";
import { Monument, MapBounds, MonumentType, MONUMENT_TYPE_COLORS } from "@/lib/types";
import { Spacing } from "@/constants/theme";

export default function MapScreen() {
  const { theme, isDark } = useTheme();
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const { latitude, longitude, loading: locationLoading, error: locationError } = useLocation();
  const {
    language,
    setLanguage,
    monuments,
    loadingMonuments,
    selectedMonument,
    setSelectedMonument,
    itinerary,
    isItineraryMode,
    selectedRouteType,
    startItinerary,
    exitItinerary,
    refreshMonuments,
    setUserLocation,
    setMapBounds,
    getMonumentCounts,
  } = useApp();

  const [mapReady, setMapReady] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [filterCategory, setFilterCategory] = useState<MonumentType | null>(null);

  useEffect(() => {
    if (latitude !== null && longitude !== null) {
      setUserLocation({ lat: latitude, lon: longitude });
      refreshMonuments(latitude, longitude);
      setMapBounds({
        northLat: latitude + 0.005,
        southLat: latitude - 0.005,
        eastLon: longitude + 0.005,
        westLon: longitude - 0.005,
        centerLat: latitude,
        centerLon: longitude,
      });
    }
  }, [latitude, longitude]);

  const lastSearchRef = useRef<{ lat: number; lon: number } | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleRegionChangeComplete = useCallback((region: Region) => {
    const bounds: MapBounds = {
      northLat: region.latitude + region.latitudeDelta / 2,
      southLat: region.latitude - region.latitudeDelta / 2,
      eastLon: region.longitude + region.longitudeDelta / 2,
      westLon: region.longitude - region.longitudeDelta / 2,
      centerLat: region.latitude,
      centerLon: region.longitude,
    };
    setMapBounds(bounds);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      const lastSearch = lastSearchRef.current;
      if (lastSearch) {
        const distance = Math.sqrt(
          Math.pow(region.latitude - lastSearch.lat, 2) + 
          Math.pow(region.longitude - lastSearch.lon, 2)
        );
        if (distance < 0.05) {
          return;
        }
      }
      
      lastSearchRef.current = { lat: region.latitude, lon: region.longitude };
      refreshMonuments(region.latitude, region.longitude);
    }, 500);
  }, [setMapBounds, refreshMonuments]);

  const handleMarkerPress = useCallback((monument: Monument) => {
    setSelectedMonument(monument);
    bottomSheetRef.current?.snapToIndex(0);
  }, [setSelectedMonument]);

  const handleCloseSheet = useCallback(() => {
    setSelectedMonument(null);
  }, [setSelectedMonument]);

  const handleSelectFromItinerary = useCallback((monument: Monument) => {
    setSelectedMonument(monument);
    bottomSheetRef.current?.snapToIndex(0);
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: monument.lat,
        longitude: monument.lon,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }, 500);
    }
  }, [setSelectedMonument]);

  const handleMenuPress = useCallback(() => {
    setShowMenu(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setShowMenu(false);
  }, []);

  const handlePlanRoute = useCallback(() => {
    startItinerary(filterCategory);
  }, [startItinerary, filterCategory]);

  const handleExitRoute = useCallback(() => {
    exitItinerary();
  }, [exitItinerary]);

  const handleCategoryChange = useCallback((type: MonumentType | null) => {
    setFilterCategory(type);
  }, []);

  const getOrderNumber = (monument: Monument): number | undefined => {
    if (!itinerary) return undefined;
    const stop = itinerary.stops.find((s) => s.monument.pageid === monument.pageid);
    return stop?.order;
  };

  const getRouteColor = (): string => {
    if (selectedRouteType && selectedRouteType !== "default") {
      return MONUMENT_TYPE_COLORS[selectedRouteType]?.primary || theme.link;
    }
    return theme.link;
  };

  if (locationLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ActivityIndicator size="large" color={theme.link} />
        <ThemedText type="body" style={styles.loadingText}>
          Finding your location...
        </ThemedText>
      </View>
    );
  }

  if (locationError || latitude === null || longitude === null) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: theme.backgroundRoot }]}>
        <EmptyState
          image={require("../../assets/images/empty-monuments.png")}
          title="Location Unavailable"
          description={locationError || "Unable to get your location. Please enable location services."}
        />
      </View>
    );
  }

  const initialRegion: Region = {
    latitude,
    longitude,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  };

  const itineraryCoordinates = itinerary?.stops.map((stop) => ({
    latitude: stop.monument.lat,
    longitude: stop.monument.lon,
  })) || [];

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        onMapReady={() => setMapReady(true)}
        onRegionChangeComplete={handleRegionChangeComplete}
        userInterfaceStyle={isDark ? "dark" : "light"}
      >
        {monuments
          .filter((monument) => {
            if (filterCategory && filterCategory !== "default") {
              return monument.type === filterCategory;
            }
            if (isItineraryMode && selectedRouteType && selectedRouteType !== "default") {
              return monument.type === selectedRouteType;
            }
            return true;
          })
          .map((monument) => (
          <Marker
            key={monument.pageid}
            coordinate={{ latitude: monument.lat, longitude: monument.lon }}
            onPress={() => handleMarkerPress(monument)}
            tracksViewChanges={false}
          >
            <MonumentMarker
              monument={monument}
              onPress={() => handleMarkerPress(monument)}
              orderNumber={isItineraryMode ? getOrderNumber(monument) : undefined}
              isSelected={selectedMonument?.pageid === monument.pageid}
            />
          </Marker>
        ))}

        {isItineraryMode && itineraryCoordinates.length > 1 && (
          <Polyline
            coordinates={itineraryCoordinates}
            strokeColor={getRouteColor()}
            strokeWidth={4}
            lineDashPattern={[10, 5]}
          />
        )}
      </MapView>

      <FloatingHeader
        onMenuPress={handleMenuPress}
        isItineraryMode={isItineraryMode}
        onExitRoute={handleExitRoute}
      />

      <SandwichMenu
        visible={showMenu}
        onClose={handleCloseMenu}
        language={language}
        onLanguageChange={setLanguage}
        selectedCategory={filterCategory}
        onCategoryChange={handleCategoryChange}
        isItineraryMode={isItineraryMode}
        onPlanRoute={handlePlanRoute}
        onExitRoute={handleExitRoute}
        monumentCounts={getMonumentCounts()}
      />

      {loadingMonuments && (
        <View style={[styles.loadingOverlay, { backgroundColor: theme.backgroundRoot + "80" }]}>
          <ActivityIndicator size="small" color={theme.link} />
          <ThemedText type="small" style={styles.loadingOverlayText}>
            Finding monuments...
          </ThemedText>
        </View>
      )}

      {!loadingMonuments && monuments.length === 0 && mapReady && (
        <View style={styles.emptyOverlay}>
          <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
            <ThemedText type="body" style={styles.emptyText}>
              No monuments found nearby. Try moving to a different area.
            </ThemedText>
          </View>
        </View>
      )}

      {isItineraryMode && itinerary && (
        <ItineraryPanel
          itinerary={itinerary}
          onClose={exitItinerary}
          onSelectMonument={handleSelectFromItinerary}
        />
      )}

      <MonumentBottomSheet
        monument={selectedMonument}
        onClose={handleCloseSheet}
        language={language}
        bottomSheetRef={bottomSheetRef}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.lg,
  },
  loadingText: {
    opacity: 0.7,
  },
  errorContainer: {
    flex: 1,
  },
  loadingOverlay: {
    position: "absolute",
    bottom: 100,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 20,
  },
  loadingOverlayText: {
    opacity: 0.8,
  },
  emptyOverlay: {
    position: "absolute",
    bottom: 100,
    left: Spacing.lg,
    right: Spacing.lg,
  },
  emptyCard: {
    padding: Spacing.lg,
    borderRadius: 16,
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    opacity: 0.8,
  },
});
