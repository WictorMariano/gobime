'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { CookieConsent } from '@/site/components/CookieConsent';

type Theme = 'dark' | 'light';

type PublicThemeValue = { theme: Theme; toggleTheme: () => void };
const PublicThemeContext = createContext<PublicThemeValue | null>(null);

export function usePublicTheme() {
  const value = useContext(PublicThemeContext);
  if (!value) throw new Error('usePublicTheme deve ser usado dentro de PublicTheme.');
  return value;
}

export function PublicTheme({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('dark');
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem('gobime-public-theme') as Theme | null;
    const preferred = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const next = stored === 'light' || stored === 'dark' ? stored : preferred;
    setTheme(next);
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized) return;
    document.documentElement.dataset.publicTheme = theme;
    window.localStorage.setItem('gobime-public-theme', theme);
  }, [theme, initialized]);

  const toggleTheme = () => setTheme(current => current === 'dark' ? 'light' : 'dark');
  return <PublicThemeContext.Provider value={{ theme, toggleTheme }}>
    <div className="g-public-root" data-public-theme={theme}>{children}<CookieConsent /></div>
  </PublicThemeContext.Provider>;
}
