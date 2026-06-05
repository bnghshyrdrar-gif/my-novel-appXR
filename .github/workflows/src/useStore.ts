import { useState, useEffect, useCallback } from 'react';
import type { AppState, Theme } from './types';

const STORAGE_KEY = 'novel-reader-state';

const defaultState: AppState = {
  theme: 'dark',
};

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable
  }
}

export function useStore() {
  const [state, setState] = useState<AppState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setTheme = useCallback((theme: Theme) => {
    setState(s => ({ ...s, theme }));
  }, []);

  return {
    theme: state.theme,
    setTheme,
  };
}
