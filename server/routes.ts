import type { Express } from "express";
import { createServer, type Server } from "node:http";

const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;

const PLACE_TYPES = [
  "tourist_attraction",
  "museum",
  "art_gallery", 
  "church",
  "hindu_temple",
  "mosque",
  "synagogue",
  "park",
  "monument",
  "castle",
  "palace",
  "historic_site",
  "landmark",
  "point_of_interest",
];

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/places/nearby", async (req, res) => {
    try {
      const { lat, lng, radius = 5000 } = req.query;

      if (!lat || !lng) {
        return res.status(400).json({ error: "lat and lng are required" });
      }

      if (!GOOGLE_MAPS_API_KEY) {
        return res.status(500).json({ error: "Google Maps API key not configured" });
      }

      const allPlaces: any[] = [];
      const seenIds = new Set<string>();

      const typeBatches = [
        ["tourist_attraction", "museum", "art_gallery"],
        ["church", "hindu_temple", "mosque", "synagogue"],
        ["park", "point_of_interest"],
      ];

      for (const types of typeBatches) {
        const promises = types.map(async (type) => {
          const url = new URL("https://maps.googleapis.com/maps/api/place/nearbysearch/json");
          url.searchParams.set("location", `${lat},${lng}`);
          url.searchParams.set("radius", String(Math.min(Number(radius), 50000)));
          url.searchParams.set("type", type);
          url.searchParams.set("key", GOOGLE_MAPS_API_KEY);

          const response = await fetch(url.toString());
          const data = await response.json();

          if (data.status === "OK" && data.results) {
            return data.results;
          }
          return [];
        });

        const results = await Promise.all(promises);
        for (const places of results) {
          for (const place of places) {
            if (!seenIds.has(place.place_id)) {
              seenIds.add(place.place_id);
              allPlaces.push(place);
            }
          }
        }
      }

      const monuments = allPlaces.map((place) => ({
        pageid: place.place_id.hashCode ? place.place_id.hashCode() : hashCode(place.place_id),
        title: place.name,
        lat: place.geometry.location.lat,
        lon: place.geometry.location.lng,
        dist: 0,
        type: classifyGooglePlaceType(place.types || []),
        source: "google",
        rating: place.rating,
        userRatingsTotal: place.user_ratings_total,
        photoReference: place.photos?.[0]?.photo_reference,
      }));

      res.json({ monuments });
    } catch (error) {
      console.error("Google Places API error:", error);
      res.status(500).json({ error: "Failed to fetch places" });
    }
  });

  // Proxy Wikidata SPARQL queries to avoid Android network issues
  app.get("/api/wikidata/nearby", async (req, res) => {
    try {
      const { lat, lon, radius = 5 } = req.query;

      if (!lat || !lon) {
        return res.status(400).json({ error: "lat and lon are required" });
      }

      const centerLat = parseFloat(lat as string);
      const centerLon = parseFloat(lon as string);
      const radiusKm = Math.min(parseFloat(radius as string), 50);

      const query = `
        SELECT DISTINCT ?place ?placeLabel ?lat ?lon WHERE {
          SERVICE wikibase:around {
            ?place wdt:P625 ?location .
            bd:serviceParam wikibase:center "Point(${centerLon} ${centerLat})"^^geo:wktLiteral .
            bd:serviceParam wikibase:radius "${radiusKm}" .
          }
          ?place wdt:P625 ?location .
          ?place wdt:P31 ?type .
          VALUES ?type {
            wd:Q16970 wd:Q179700 wd:Q483110 wd:Q44539 wd:Q317557
            wd:Q839954 wd:Q16560 wd:Q811979 wd:Q847017 wd:Q23413
            wd:Q57821 wd:Q33506 wd:Q12280 wd:Q131647 wd:Q1081138
            wd:Q4989906 wd:Q174782 wd:Q23691 wd:Q41176 wd:Q35112127
            wd:Q207694 wd:Q641226 wd:Q12518 wd:Q3947 wd:Q22698
            wd:Q11446 wd:Q34627 wd:Q1248784 wd:Q2065736 wd:Q1457376
            wd:Q188451 wd:Q24354 wd:Q570116 wd:Q271669 wd:Q193647
            wd:Q751876 wd:Q10388840 wd:Q2175765 wd:Q5089 wd:Q201676
            wd:Q483453 wd:Q21010853 wd:Q43501 wd:Q34763 wd:Q5003624
            wd:Q39614 wd:Q3914 wd:Q746549 wd:Q13218630 wd:Q14757
            wd:Q7188889 wd:Q1006876 wd:Q4516 wd:Q34442 wd:Q4989906
            wd:Q2142152 wd:Q756617 wd:Q30022 wd:Q11707 wd:Q483242
          }
          BIND(geof:latitude(?location) AS ?lat)
          BIND(geof:longitude(?location) AS ?lon)
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en,fr,es,de,it,pt,ja,zh". }
        }
        LIMIT 200
      `;

      const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`;

      const response = await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "TouristGuideApp/1.0 (https://replit.com)",
        },
      });

      if (!response.ok) {
        return res.json({ bindings: [] });
      }

      const data = await response.json();
      res.json({ bindings: data.results?.bindings || [] });
    } catch (error) {
      console.error("Wikidata proxy error:", error);
      res.json({ bindings: [] });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function classifyGooglePlaceType(types: string[]): string {
  const typeMap: Record<string, string> = {
    hindu_temple: "temple",
    mosque: "mosque",
    church: "church",
    synagogue: "church",
    museum: "museum",
    art_gallery: "gallery",
    park: "park",
    tourist_attraction: "monument",
    point_of_interest: "default",
    castle: "palace",
    palace: "palace",
    stadium: "default",
    city_hall: "monument",
    library: "museum",
    university: "monument",
  };

  for (const type of types) {
    if (typeMap[type]) {
      return typeMap[type];
    }
  }
  return "default";
}
