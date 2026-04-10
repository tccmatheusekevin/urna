import React, { createContext, useContext, useState, useCallback } from 'react';

export interface ThemeSettings {
  // Cabeçalho
  headerBg: string;
  headerAccent: string;

  // App geral
  appBg: string;
  primaryColor: string;
  bodyText: string;

  // Urna
  urnaColor: string;

  // Resultados
  resultsBg: string;
  resultsAccent: string;
}

export const DEFAULT_THEME: ThemeSettings = {
  headerBg: '#001a55',
  headerAccent: '#ff8c00',
  appBg: '#002776',
  primaryColor: '#009C3B',
  bodyText: '#111827',
  urnaColor: '#1577d4',
  resultsBg: '#002776',
  resultsAccent: '#009C3B',
};

const THEME_KEY = 'urna_theme_settings';

function loadTheme(): ThemeSettings {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return { ...DEFAULT_THEME, ...JSON.parse(stored) };
  } catch {}
  return { ...DEFAULT_THEME };
}

function saveTheme(t: ThemeSettings) {
  try { localStorage.setItem(THEME_KEY, JSON.stringify(t)); } catch {}
}

interface ThemeContextType {
  theme: ThemeSettings;
  updateTheme: (partial: Partial<ThemeSettings>) => void;
  resetTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeSettings>(loadTheme);

  const updateTheme = useCallback((partial: Partial<ThemeSettings>) => {
    setTheme(prev => {
      const next = { ...prev, ...partial };
      saveTheme(next);
      return next;
    });
  }, []);

  const resetTheme = useCallback(() => {
    saveTheme(DEFAULT_THEME);
    setTheme({ ...DEFAULT_THEME });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

/** Darkens a hex color by a given ratio (0–1) */
export function darken(hex: string, ratio = 0.15): string {
  try {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = Math.max(0, Math.round(((n >> 16) & 0xff) * (1 - ratio)));
    const g = Math.max(0, Math.round(((n >> 8) & 0xff) * (1 - ratio)));
    const b = Math.max(0, Math.round((n & 0xff) * (1 - ratio)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  } catch { return hex; }
}
