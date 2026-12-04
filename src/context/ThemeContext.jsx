import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

const ThemeContext = createContext(null);

export const THEME_MODES = ['default', 'light', 'dark'];
const STORAGE_KEY = 'careeriq_theme_mode';

const getStoredThemeMode = () => {
  if (typeof window === 'undefined') return 'default';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return THEME_MODES.includes(saved) ? saved : 'default';
  } catch {
    return 'default';
  }
};

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeModeState] = useState(getStoredThemeMode);

  const isDark = themeMode === 'dark';
  const resolvedTheme = isDark ? 'dark' : 'light';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', themeMode);
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [themeMode, isDark]);

  const setThemeMode = useCallback((mode) => {
    const next = THEME_MODES.includes(mode) ? mode : 'default';
    setThemeModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        themeMode,
        setThemeMode,
        resolvedTheme,
        isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
