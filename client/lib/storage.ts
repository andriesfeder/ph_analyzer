import AsyncStorage from "@react-native-async-storage/async-storage";
import { ABGResult } from "./abg-analyzer";

const HISTORY_KEY = "abg_analysis_history";
const MAX_HISTORY_ITEMS = 50;
const LEARNER_MODE_KEY = "abg_learner_mode";

export interface StoredAnalysis {
  id: string;
  timestamp: number;
  result: ABGResult;
}

export async function saveAnalysis(result: ABGResult): Promise<void> {
  try {
    const history = await getHistory();
    const newEntry: StoredAnalysis = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      result,
    };
    
    const updatedHistory = [newEntry, ...history].slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error("Error saving analysis:", error);
  }
}

export async function getHistory(): Promise<StoredAnalysis[]> {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error("Error getting history:", error);
    return [];
  }
}

export async function deleteAnalysis(id: string): Promise<void> {
  try {
    const history = await getHistory();
    const updatedHistory = history.filter((item) => item.id !== id);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error("Error deleting analysis:", error);
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error("Error clearing history:", error);
  }
}

export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffHours < 1) {
    const diffMins = Math.floor(diffMs / (1000 * 60));
    return diffMins <= 1 ? "Just now" : `${diffMins} min ago`;
  }
  
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  }
  
  if (diffDays === 1) {
    return "Yesterday";
  }
  
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export async function getLearnerMode(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(LEARNER_MODE_KEY);
    return value === "true";
  } catch (error) {
    console.error("Error getting learner mode:", error);
    return false;
  }
}

export async function setLearnerMode(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(LEARNER_MODE_KEY, enabled ? "true" : "false");
  } catch (error) {
    console.error("Error setting learner mode:", error);
  }
}
