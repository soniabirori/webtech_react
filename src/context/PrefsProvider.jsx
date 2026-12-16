import { useEffect, useState } from 'react';
import { PrefsContext } from './prefsContext';

// Display preferences: theme (light / dark / high contrast) and text size.
// They are remembered in this browser (localStorage).
const STORAGE_KEY = 'scent_stories_prefs';
const DEFAULTS = { theme: 'light', textScale: 100 };

function loadPrefs() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(loadPrefs);

  // apply the theme and text size to the whole page
  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.style.fontSize = `${prefs.textScale}%`;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* private mode: ignore */
    }
  }, [prefs]);

  function update(changes) {
    setPrefs((current) => {
      const next = { ...current, ...changes };
      next.textScale = Math.min(160, Math.max(80, next.textScale));
      return next;
    });
  }

  return <PrefsContext.Provider value={{ prefs, update }}>{children}</PrefsContext.Provider>;
}
