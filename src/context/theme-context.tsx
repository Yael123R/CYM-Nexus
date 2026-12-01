"use client";

import type React from "react";
import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";

type ThemeMode = "light" | "dark" | "auto";
type ResolvedTheme = "light" | "dark";

type ThemeContextType = {
  theme: ResolvedTheme; // Resolved theme actually active ("light" or "dark")
  themeMode: ThemeMode; // The configured preference ("light", "dark", or "auto")
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_MODE_STORAGE_KEY = "theme-mode";
const LEGACY_THEME_STORAGE_KEY = "theme";
const SYSTEM_THEME_QUERY = "(prefers-color-scheme: dark)";
const DEFAULT_THEME_MODE: ThemeMode = "light";
const DEFAULT_RESOLVED_THEME: ResolvedTheme = "light";

const themeModeListeners = new Set<() => void>();
let cachedThemeMode: ThemeMode | null = null;

function readStoredThemeMode(): ThemeMode {
  if (typeof window === "undefined") {
    return DEFAULT_THEME_MODE;
  }

  const savedMode = localStorage.getItem(
    THEME_MODE_STORAGE_KEY,
  ) as ThemeMode | null;
  const legacySavedTheme = localStorage.getItem(
    LEGACY_THEME_STORAGE_KEY,
  ) as ResolvedTheme | null;

  return savedMode ?? (legacySavedTheme as ThemeMode | null) ?? DEFAULT_THEME_MODE;
}

function getThemeModeSnapshot(): ThemeMode {
  if (cachedThemeMode === null) {
    cachedThemeMode = readStoredThemeMode();
  }
  return cachedThemeMode;
}

function getThemeModeServerSnapshot(): ThemeMode {
  return DEFAULT_THEME_MODE;
}

function subscribeToThemeMode(listener: () => void): () => void {
  const onStorage = () => {
    cachedThemeMode = readStoredThemeMode();
    listener();
  };

  themeModeListeners.add(listener);
  window.addEventListener("storage", onStorage);

  return () => {
    themeModeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setStoredThemeMode(mode: ThemeMode) {
  cachedThemeMode = mode;
  localStorage.setItem(THEME_MODE_STORAGE_KEY, mode);
  themeModeListeners.forEach((listener) => listener());
}

function getSystemThemeSnapshot(): ResolvedTheme {
  return window.matchMedia(SYSTEM_THEME_QUERY).matches ? "dark" : "light";
}

function getSystemThemeServerSnapshot(): ResolvedTheme {
  return DEFAULT_RESOLVED_THEME;
}

function subscribeToSystemTheme(listener: () => void): () => void {
  const mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY);
  mediaQuery.addEventListener("change", listener);
  return () => mediaQuery.removeEventListener("change", listener);
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const themeMode = useSyncExternalStore(
    subscribeToThemeMode,
    getThemeModeSnapshot,
    getThemeModeServerSnapshot,
  );
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemThemeSnapshot,
    getSystemThemeServerSnapshot,
  );

  const theme: ResolvedTheme = themeMode === "auto" ? systemTheme : themeMode;

  useEffect(() => {
    localStorage.setItem(THEME_MODE_STORAGE_KEY, themeMode);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem(LEGACY_THEME_STORAGE_KEY, theme);

    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-color-scheme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-color-scheme", "light");
    }
  }, [theme]);

  const setThemeMode = (mode: ThemeMode) => {
    setStoredThemeMode(mode);
  };

  const toggleTheme = () => {
    setStoredThemeMode(theme === "light" ? "dark" : "light");
  };

  return (
    <ThemeContext.Provider
      value={{ theme, themeMode, setThemeMode, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
