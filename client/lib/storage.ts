import AsyncStorage from "@react-native-async-storage/async-storage";
import { LanguageCode } from "./types";

const KEYS = {
  LANGUAGE: "@tourist_guide_language",
  ONBOARDING_COMPLETE: "@tourist_guide_onboarding",
  WALKING_SPEED: "@tourist_guide_walking_speed",
};

export async function getLanguage(): Promise<LanguageCode> {
  try {
    const value = await AsyncStorage.getItem(KEYS.LANGUAGE);
    if (value && (value === "en" || value === "fr" || value === "es")) {
      return value as LanguageCode;
    }
    return "en";
  } catch {
    return "en";
  }
}

export async function setLanguage(lang: LanguageCode): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.LANGUAGE, lang);
  } catch (error) {
    console.error("Error saving language:", error);
  }
}

export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
    return value === "true";
  } catch {
    return false;
  }
}

export async function setOnboardingComplete(): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, "true");
  } catch (error) {
    console.error("Error saving onboarding state:", error);
  }
}

export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.ONBOARDING_COMPLETE);
  } catch (error) {
    console.error("Error resetting onboarding state:", error);
  }
}

export async function getWalkingSpeed(): Promise<number> {
  try {
    const value = await AsyncStorage.getItem(KEYS.WALKING_SPEED);
    if (value) {
      const speed = parseFloat(value);
      if (!isNaN(speed) && speed > 0) {
        return speed;
      }
    }
    return 4.5;
  } catch {
    return 4.5;
  }
}

export async function setWalkingSpeed(speed: number): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.WALKING_SPEED, speed.toString());
  } catch (error) {
    console.error("Error saving walking speed:", error);
  }
}
