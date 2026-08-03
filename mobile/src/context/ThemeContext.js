import React, { createContext, useContext, useState, useEffect } from 'react';
import { buildTheme } from '../constants/themes';
import { loadSettings, saveSettings } from '../utils/storage';

const ThemeContext = createContext(null);

const DEFAULTS = {
  themeMode: 'light',
  accentColor: 'violet',
  currency: 'USD',
  haptics: true,
  compactMode: false,
  notifications: { budgetAlerts: true, dailyReminder: false, weeklyReport: true },
};

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadSettings().then(saved => {
      if (saved) setSettings(p => ({ ...DEFAULTS, ...saved, notifications: { ...DEFAULTS.notifications, ...(saved.notifications || {}) } }));
      setReady(true);
    });
  }, []);

  useEffect(() => { if (ready) saveSettings(settings); }, [settings, ready]);

  const theme = buildTheme(settings.themeMode, settings.accentColor);

  function set(key, value) { setSettings(p => ({ ...p, [key]: value })); }
  function setNested(parent, key, value) { setSettings(p => ({ ...p, [parent]: { ...p[parent], [key]: value } })); }

  return (
    <ThemeContext.Provider value={{ theme, settings, set, setNested, ready }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
