// providers/theme-provider.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// =============================================
// 1. TYPES
// =============================================

export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeColor = 'blue' | 'purple' | 'green' | 'red' | 'orange' | 'pink';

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

// =============================================
// 2. COLOR PALETTE MAPS (HEX & RGB)
// =============================================

const COLOR_MAP: Record<ThemeColor, { hex: string; rgb: string }> = {
  blue: { hex: '#0013f6', rgb: '0, 19, 246' },
  purple: { hex: '#7c3aed', rgb: '124, 58, 237' },
  green: { hex: '#059669', rgb: '5, 150, 105' },
  red: { hex: '#dc2626', rgb: '220, 38, 38' },
  orange: { hex: '#ea580c', rgb: '234, 88, 12' },
  pink: { hex: '#db2777', rgb: '219, 39, 119' },
};

// =============================================
// 3. PROVIDER COMPONENT
// =============================================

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
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }

    setResolvedTheme(mode);
  }, [disableTransitionOnChange]);

  const applyThemeColor = useCallback((selectedColor: ThemeColor, currentIsDark: boolean) => {
    const root = document.documentElement;
    const colorData = COLOR_MAP[selectedColor] || COLOR_MAP.blue;

    // Set primary hex and RGB variables for dynamic Tailwind utilities
    root.style.setProperty('--color-primary', colorData.hex);
    root.style.setProperty('--primary-rgb', colorData.rgb);
    root.style.setProperty('--color-primary-500', colorData.hex);
    root.style.setProperty('--color-primary-50', `rgba(${colorData.rgb}, 0.1)`);
    root.style.setProperty('--color-primary-100', `rgba(${colorData.rgb}, 0.2)`);
    root.style.setProperty('--color-primary-200', `rgba(${colorData.rgb}, 0.4)`);
    root.style.setProperty('--color-primary-300', `rgba(${colorData.rgb}, 0.6)`);
    root.style.setProperty('--color-primary-400', `rgba(${colorData.rgb}, 0.8)`);
    root.style.setProperty('--color-primary-600', colorData.hex);
    root.style.setProperty('--color-primary-700', colorData.hex);

    // Update browser mobile meta theme-color
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      const colorToUse = currentIsDark ? '#0a0a0a' : colorData.hex;
      metaThemeColor.setAttribute('content', colorToUse);
    }
  }, []);

  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem(storageKey, newTheme);

    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
    applyThemeColor(color, resolved === 'dark');
  }, [storageKey, resolveTheme, applyTheme, applyThemeColor, color]);

  const setColor = useCallback((newColor: ThemeColor) => {
    setColorState(newColor);
    localStorage.setItem(colorStorageKey, newColor);
    applyThemeColor(newColor, isDark);
  }, [colorStorageKey, applyThemeColor, isDark]);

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

  // Initialize theme and color from storage on mount
  useEffect(() => {
    const storedTheme = localStorage.getItem(storageKey) as ThemeMode | null;
    const storedColor = localStorage.getItem(colorStorageKey) as ThemeColor | null;

    let initialTheme = defaultTheme;
    if (storedTheme && ['light', 'dark', 'system'].includes(storedTheme)) {
      initialTheme = storedTheme;
    } else if (!storedTheme && enableSystem) {
      initialTheme = 'system';
    }

    const initialColor = storedColor && COLOR_MAP[storedColor] ? storedColor : defaultColor;

    setThemeState(initialTheme);
    setColorState(initialColor);

    const resolved = resolveTheme(initialTheme);
    applyTheme(resolved);
    applyThemeColor(initialColor, resolved === 'dark');

    setMounted(true);
  }, [storageKey, colorStorageKey, defaultTheme, defaultColor, enableSystem, resolveTheme, applyTheme, applyThemeColor]);

  // Listen to system preference changes
  useEffect(() => {
    if (!enableSystem) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        const resolved = getSystemTheme();
        applyTheme(resolved);
        applyThemeColor(color, resolved === 'dark');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, enableSystem, getSystemTheme, applyTheme, applyThemeColor, color]);

  // Listen to cross-tab storage updates
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === storageKey && e.newValue) {
        const newTheme = e.newValue as ThemeMode;
        if (['light', 'dark', 'system'].includes(newTheme)) {
          setThemeState(newTheme);
          const resolved = resolveTheme(newTheme);
          applyTheme(resolved);
          applyThemeColor(color, resolved === 'dark');
        }
      }
      if (e.key === colorStorageKey && e.newValue) {
        const newColor = e.newValue as ThemeColor;
        if (COLOR_MAP[newColor]) {
          setColorState(newColor);
          applyThemeColor(newColor, isDark);
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [storageKey, colorStorageKey, resolveTheme, applyTheme, applyThemeColor, color, isDark]);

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

  return (
    <ThemeContext.Provider value={value}>
      <div 
        className="min-h-screen bg-background text-foreground transition-opacity duration-200"
        style={{ opacity: mounted ? 1 : 0 }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

// =============================================
// 4. HOOKS
// =============================================

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider;