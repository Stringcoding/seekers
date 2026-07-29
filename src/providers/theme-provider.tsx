'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// ✅ FIXED: Export the ThemeMode type so it can be imported elsewhere
export type ThemeMode = 'light' | 'dark' | 'system';
type ThemeColor = 'blue' | 'purple' | 'green' | 'red' | 'orange' | 'pink';

interface ThemeContextType {
  theme: ThemeMode;
  color: ThemeColor;
  setTheme: (theme: ThemeMode) => void;
  setColor: (color: ThemeColor) => void;
  toggleTheme: () => void;
  isDark: boolean;
  mounted: boolean;
  resolvedTheme: 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: ThemeMode;
  defaultColor?: ThemeColor;
  enableSystem?: boolean;
  storageKey?: string;
  colorStorageKey?: string;
  disableTransitionOnChange?: boolean;
}

export const ThemeProvider = ({
  children,
  defaultTheme = 'system',
  defaultColor = 'blue',
  enableSystem = true,
  storageKey = 'ai-seeker-theme',
  colorStorageKey = 'ai-seeker-theme-color',
  disableTransitionOnChange = false,
}: ThemeProviderProps) => {
  const [theme, setThemeState] = useState<ThemeMode>(defaultTheme);
  const [color, setColorState] = useState<ThemeColor>(defaultColor);
  const [mounted, setMounted] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  const getSystemTheme = useCallback((): 'light' | 'dark' => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }, []);

  const resolveTheme = useCallback((mode: ThemeMode): 'light' | 'dark' => {
    if (mode === 'system') {
      return getSystemTheme();
    }
    return mode;
  }, [getSystemTheme]);

  const isDark = resolvedTheme === 'dark';

  const applyTheme = useCallback((mode: 'light' | 'dark') => {
    const root = document.documentElement;

    if (disableTransitionOnChange) {
      root.style.transition = 'none';
      requestAnimationFrame(() => {
        root.style.transition = '';
      });
    }

    if (mode === 'dark') {
      root.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }

    setResolvedTheme(mode);
  }, [disableTransitionOnChange]);

  const applyThemeColor = useCallback((color: ThemeColor) => {
    const root = document.documentElement;
    const colorMap = {
      blue: '#0013f6',
      purple: '#7c3aed',
      green: '#059669',
      red: '#dc2626',
      orange: '#ea580c',
      pink: '#db2777',
    };

    const primaryColor = colorMap[color];

    root.style.setProperty('--color-primary', primaryColor);
    root.style.setProperty('--color-primary-500', primaryColor);
    root.style.setProperty('--color-primary-50', `${primaryColor}1a`);
    root.style.setProperty('--color-primary-100', `${primaryColor}33`);
    root.style.setProperty('--color-primary-200', `${primaryColor}66`);
    root.style.setProperty('--color-primary-300', `${primaryColor}99`);
    root.style.setProperty('--color-primary-400', `${primaryColor}cc`);
    root.style.setProperty('--color-primary-600', `${primaryColor}dd`);
    root.style.setProperty('--color-primary-700', `${primaryColor}bb`);
    root.style.setProperty('--color-primary-800', `${primaryColor}88`);
    root.style.setProperty('--color-primary-900', `${primaryColor}55`);

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const colorToUse = isDark ? '#0a0a0a' : primaryColor;
      metaThemeColor.setAttribute('content', colorToUse);
    }
  }, [isDark]);

  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(storageKey, newTheme);

    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
  }, [storageKey, resolveTheme, applyTheme]);

  const setColor = useCallback((newColor: ThemeColor) => {
    setColorState(newColor);
    localStorage.setItem(colorStorageKey, newColor);
    applyThemeColor(newColor);
  }, [colorStorageKey, applyThemeColor]);

  const toggleTheme = useCallback(() => {
    if (theme === 'light') {
      setTheme('dark');
    } else if (theme === 'dark') {
      setTheme('light');
    } else {
      const current = resolvedTheme === 'dark' ? 'light' : 'dark';
      setTheme(current);
    }
  }, [theme, resolvedTheme, setTheme]);

  useEffect(() => {
    const storedTheme = localStorage.getItem(storageKey) as ThemeMode | null;
    const storedColor = localStorage.getItem(colorStorageKey) as ThemeColor | null;

    let initialTheme = defaultTheme;
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      initialTheme = storedTheme;
    } else if (!storedTheme && enableSystem) {
      initialTheme = 'system';
    }

    const initialColor = storedColor || defaultColor;

    setThemeState(initialTheme);
    setColorState(initialColor);

    const resolved = resolveTheme(initialTheme);
    applyTheme(resolved);
    applyThemeColor(initialColor);

    setMounted(true);
  }, [storageKey, colorStorageKey, defaultTheme, defaultColor, enableSystem, resolveTheme, applyTheme, applyThemeColor]);

  useEffect(() => {
    if (!enableSystem) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        const resolved = getSystemTheme();
        applyTheme(resolved);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, enableSystem, getSystemTheme, applyTheme]);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        const newTheme = e.newValue as ThemeMode;
        if (['light', 'dark', 'system'].includes(newTheme)) {
          setThemeState(newTheme);
          const resolved = resolveTheme(newTheme);
          applyTheme(resolved);
        }
      }
      if (e.key === colorStorageKey && e.newValue) {
        const newColor = e.newValue as ThemeColor;
        if (['blue', 'purple', 'green', 'red', 'orange', 'pink'].includes(newColor)) {
          setColorState(newColor);
          applyThemeColor(newColor);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey, colorStorageKey, resolveTheme, applyTheme, applyThemeColor]);

  const value: ThemeContextType = {
    theme,
    color,
    setTheme,
    setColor,
    toggleTheme,
    isDark,
    mounted,
    resolvedTheme,
  };

  // ✅ ALWAYS wrap children with ThemeContext.Provider
  return (
    <ThemeContext.Provider value={value}>
      <div style={{ visibility: mounted ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider;