import type { AppState } from '../types';

const STORAGE_KEY = 'office-chores';

const defaultState: AppState = {
  teamMembers: [],
  chores: [],
  completions: [],
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage quota exceeded or unavailable — fail silently
  }
}
