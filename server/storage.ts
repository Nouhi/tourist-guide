import { type User, type InsertUser, type Monument, type MonumentDetail, type LanguageCode } from "@shared/schema";
import { randomUUID } from "crypto";
import {
  fetchNearbyPlaces as fetchNearbyFromWikipedia,
  fetchPlaceDetails as fetchDetailsFromWikipedia,
  type NearbyQueryParams,
  type DetailQueryParams,
} from "./wikipediaService";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getNearbyMonuments(lat: number, lon: number, lang: LanguageCode): Promise<Monument[]>;
  getMonumentDetail(pageId: number, lang: LanguageCode): Promise<MonumentDetail | null>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;

  constructor() {
    this.users = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getNearbyMonuments(lat: number, lon: number, lang: LanguageCode): Promise<Monument[]> {
    const params: NearbyQueryParams = { lat, lon, lang };
    return fetchNearbyFromWikipedia(params);
  }

  async getMonumentDetail(pageId: number, lang: LanguageCode): Promise<MonumentDetail | null> {
    const params: DetailQueryParams = { pageId, lang };
    return fetchDetailsFromWikipedia(params);
  }
}

export const storage = new MemStorage();
