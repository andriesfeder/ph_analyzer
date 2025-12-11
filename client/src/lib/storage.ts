import { ABGResult } from './abgAnalyzer';

const HISTORY_KEY = 'abg_analysis_history';
const LEARNER_MODE_KEY = 'abg_learner_mode';
const MAX_HISTORY_ITEMS = 50;

export function getLearnerMode(): boolean {
  try {
    const value = localStorage.getItem(LEARNER_MODE_KEY);
    return value === 'true';
  } catch (error) {
    console.error('Error getting learner mode:', error);
    return false;
  }
}

export function setLearnerMode(enabled: boolean): void {
  try {
    localStorage.setItem(LEARNER_MODE_KEY, String(enabled));
  } catch (error) {
    console.error('Error setting learner mode:', error);
  }
}

export interface StoredAnalysis {
  id: string;
  timestamp: number;
  result: ABGResult;
}

export function saveAnalysis(result: ABGResult): void {
  try {
    const history = getHistory();
    const newEntry: StoredAnalysis = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      result,
    };
    
    const updatedHistory = [newEntry, ...history].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error saving analysis:', error);
  }
}

export function getHistory(): StoredAnalysis[] {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
}

export function deleteAnalysis(id: string): void {
  try {
    const history = getHistory();
    const updatedHistory = history.filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error deleting analysis:', error);
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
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
    return diffMins <= 1 ? 'Just now' : `${diffMins} min ago`;
  }
  
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  }
  
  if (diffDays === 1) {
    return 'Yesterday';
  }
  
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}
