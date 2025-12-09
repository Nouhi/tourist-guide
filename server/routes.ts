import type { Express } from "express";
import { createServer, type Server } from "http";
import { ZodError } from "zod";
import { storage } from "./storage";
import { validateNearbyParams, validateDetailParams } from "./wikipediaService";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/places/nearby", async (req, res) => {
    try {
      const params = validateNearbyParams({
        lat: req.query.lat,
        lon: req.query.lon,
        lang: req.query.lang,
      });

      const monuments = await storage.getNearbyMonuments(params.lat, params.lon, params.lang);
      res.json(monuments);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid parameters", 
          details: error.errors 
        });
      }
      console.error("Error fetching nearby places:", error);
      res.status(500).json({ error: "Failed to fetch nearby places" });
    }
  });

  app.get("/api/places/:pageId", async (req, res) => {
    try {
      const params = validateDetailParams({
        pageId: req.params.pageId,
        lang: req.query.lang,
      });

      const detail = await storage.getMonumentDetail(params.pageId, params.lang);
      
      if (!detail) {
        return res.status(404).json({ error: "Place not found" });
      }

      res.json(detail);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid parameters", 
          details: error.errors 
        });
      }
      console.error("Error fetching place details:", error);
      res.status(500).json({ error: "Failed to fetch place details" });
    }
  });

  return httpServer;
}
