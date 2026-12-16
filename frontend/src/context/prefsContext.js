import { createContext, useContext } from 'react';

export const PrefsContext = createContext(null);

// const { prefs, update } = usePrefs();   prefs = { theme: 'light' | 'dark' | 'contrast', textScale: 80..160 }
export function usePrefs() {
  const context = useContext(PrefsContext);
  if (!context) {
    throw new Error('usePrefs must be used within PrefsProvider');
  }
  return context;
}
