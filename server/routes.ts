import type { Express } from "express";
import { createServer, type Server } from "http";
import { ZodError } from "zod";
import { z } from "zod";
import { storage } from "./storage";
import { validateNearbyParams, validateDetailParams } from "./wikipediaService";
import { generateSpeech, isElevenLabsConfigured, getVoices } from "./elevenlabsService";
import { generateChatterboxSpeech, isChatterboxConfigured } from "./chatterboxService";
import { generateTourGuideSummary, isAIConfigured } from "./aiService";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Serve Google Maps API key to frontend
  app.get("/api/config/maps", (_req, res) => {
    const apiKey = process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ error: "Google Maps API key not configured" });
    }
    res.json({ apiKey });
  });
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

  // Check speech providers availability
  app.get("/api/speech/status", (_req, res) => {
    res.json({ 
      available: isElevenLabsConfigured() || isChatterboxConfigured(),
      providers: {
        elevenlabs: isElevenLabsConfigured(),
        chatterbox: isChatterboxConfigured(),
      }
    });
  });

  // Get available voices
  app.get("/api/speech/voices", async (_req, res) => {
    try {
      const voices = await getVoices();
      res.json(voices);
    } catch (error) {
      console.error("Error fetching voices:", error);
      res.status(500).json({ error: "Failed to fetch voices" });
    }
  });

  // Generate AI tour guide summary
  app.post("/api/ai/tour-summary", async (req, res) => {
    try {
      const schema = z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        language: z.enum(["en", "fr", "es"]).default("en"),
      });

      const { title, content, language } = schema.parse(req.body);

      if (!isAIConfigured()) {
        return res.status(503).json({ 
          error: "AI is not configured",
          fallback: content 
        });
      }

      const summary = await generateTourGuideSummary(title, content, language);
      res.json({ summary });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid parameters", 
          details: error.errors 
        });
      }
      console.error("Error generating tour summary:", error);
      res.status(500).json({ error: "Failed to generate tour summary" });
    }
  });

  // Generate speech using selected provider
  app.post("/api/speech/generate", async (req, res) => {
    try {
      const schema = z.object({
        text: z.string().min(1).max(5000),
        language: z.enum(["en", "fr", "es"]).default("en"),
        voiceId: z.string().optional(),
        provider: z.enum(["elevenlabs", "chatterbox"]).default("elevenlabs"),
      });

      const { text, language, voiceId, provider } = schema.parse(req.body);

      let audioBuffer: Buffer;
      let contentType = "audio/mpeg";

      if (provider === "chatterbox") {
        if (!isChatterboxConfigured()) {
          return res.status(503).json({ 
            error: "Chatterbox is not configured",
            fallback: true 
          });
        }
        const result = await generateChatterboxSpeech(text, language);
        audioBuffer = result.buffer;
        contentType = result.contentType;
      } else {
        if (!isElevenLabsConfigured()) {
          return res.status(503).json({ 
            error: "ElevenLabs is not configured",
            fallback: true 
          });
        }
        audioBuffer = await generateSpeech(text, language, voiceId);
      }
      
      res.set({
        "Content-Type": contentType,
        "Content-Length": audioBuffer.length,
      });
      res.send(audioBuffer);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ 
          error: "Invalid parameters", 
          details: error.errors 
        });
      }
      console.error("Error generating speech:", error);
      res.status(500).json({ error: "Failed to generate speech", fallback: true });
    }
  });

  return httpServer;
}
