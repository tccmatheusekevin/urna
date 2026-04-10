import React, { createContext, useContext, useState, useCallback } from 'react';

export interface HeaderSettings {
  institutionName: string;
  subtitle: string;
  logo: string | null; // base64 data URL
}

interface HeaderContextType {
  settings: HeaderSettings;
  updateSettings: (s: Partial<HeaderSettings>) => void;
}

const HEADER_KEY = 'urna_header_settings';

function loadSettings(): HeaderSettings {
  try {
    const stored = localStorage.getItem(HEADER_KEY);
    if (stored) return JSON.parse(stored) as HeaderSettings;
  } catch {}
  return {
    institutionName: 'TRIBUNAL SUPERIOR ELEITORAL',
    subtitle: 'Urna Eletrônica — Simulador Educativo',
    logo: null,
  };
}

function saveSettings(s: HeaderSettings) {
  try { localStorage.setItem(HEADER_KEY, JSON.stringify(s)); } catch {}
}

const HeaderContext = createContext<HeaderContextType | null>(null);

export function HeaderProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<HeaderSettings>(loadSettings);

  const updateSettings = useCallback((partial: Partial<HeaderSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  return (
    <HeaderContext.Provider value={{ settings, updateSettings }}>
      {children}
    </HeaderContext.Provider>
  );
}

export function useHeader() {
  const ctx = useContext(HeaderContext);
  if (!ctx) throw new Error('useHeader must be used within HeaderProvider');
  return ctx;
}
