'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Moon, Sun, Monitor, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';
import { useTheme, type ThemeMode } from '@/providers/theme-provider';

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'full';
  className?: string;
}

export const ThemeToggle = ({ variant = 'default', className }: ThemeToggleProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Consume everything directly from your ThemeProvider context
  const { theme, resolvedTheme, setTheme, toggleTheme, mounted } = useTheme();

  // Close dropdown on outside click
  useEffect(() => {
    if (!mounted) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [mounted]);

  // Handle mode change (light | dark | system)
  const handleModeChange = (newMode: ThemeMode) => {
    setTheme(newMode);
    setIsOpen(false);
  };

  // Icon based on current selected mode (theme)
  const getCurrentIcon = () => {
    if (theme === 'system') return <Monitor className="h-4 w-4" />;
    if (theme === 'dark') return <Moon className="h-4 w-4" />;
    return <Sun className="h-4 w-4" />;
  };

  // Label based on current selected mode (theme)
  const getCurrentLabel = () => {
    if (theme === 'system') return 'System';
    if (theme === 'dark') return 'Dark';
    return 'Light';
  };

  // SSR Skeleton during hydration
  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'relative transition-all duration-300 opacity-0 pointer-events-none',
          className
        )}
        aria-label="Loading theme"
      >
        <div className="relative w-5 h-5">
          <div className="absolute inset-0 h-5 w-5 rounded-full bg-muted animate-pulse" />
        </div>
      </Button>
    );
  }

  // 1. Compact Variant - Simple toggle icon button
  if (variant === 'compact') {
    return (
      <Button
        variant="ghost"
        size="iconSm"
        onClick={toggleTheme}
        className={cn(
          'relative transition-all duration-300 hover:scale-110',
          className
        )}
        aria-label="Toggle theme"
      >
        <div className="relative">
          <Sun className={cn(
            'h-4 w-4 transition-all duration-300 absolute',
            resolvedTheme === 'dark' ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100'
          )} />
          <Moon className={cn(
            'h-4 w-4 transition-all duration-300',
            resolvedTheme === 'dark' ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-0'
          )} />
        </div>
        <span className="sr-only">Toggle theme</span>
      </Button>
    );
  }

  // 2. Full Variant - Button with dropdown menu
  if (variant === 'full') {
    return (
      <div className="relative" ref={dropdownRef}>
        <Button
          variant="outline"
          size="default"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            'gap-2 border-border hover:border-primary/30 hover:bg-primary/5 transition-all duration-200',
            isOpen && 'border-primary/50 bg-primary/5',
            className
          )}
          aria-expanded={isOpen}
          aria-label="Theme settings"
        >
          <span className="text-primary">{getCurrentIcon()}</span>
          <span className="text-sm font-medium">{getCurrentLabel()}</span>
          <span className={cn(
            'text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180'
          )}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 4.5L6 8.5L10 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </Button>

        {/* Dropdown Menu */}
        <div className={cn(
          'absolute top-full left-0 mt-2 w-48 bg-background rounded-xl border shadow-2xl shadow-black/5 overflow-hidden transition-all duration-200 z-50',
          isOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-2 pointer-events-none'
        )}>
          <div className="p-1.5 space-y-0.5">
            <button
              onClick={() => handleModeChange('light')}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                'hover:bg-primary/5 hover:text-primary',
                theme === 'light' && 'bg-primary/10 text-primary font-medium'
              )}
            >
              <Sun className={cn(
                'h-4 w-4',
                theme === 'light' ? 'text-primary' : 'text-muted-foreground'
              )} />
              <span className="flex-1 text-left">Light</span>
              {theme === 'light' && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M13.3334 4L6.00008 11.3333L2.66675 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>

            <button
              onClick={() => handleModeChange('dark')}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                'hover:bg-primary/5 hover:text-primary',
                theme === 'dark' && 'bg-primary/10 text-primary font-medium'
              )}
            >
              <Moon className={cn(
                'h-4 w-4',
                theme === 'dark' ? 'text-primary' : 'text-muted-foreground'
              )} />
              <span className="flex-1 text-left">Dark</span>
              {theme === 'dark' && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M13.3334 4L6.00008 11.3333L2.66675 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>

            <button
              onClick={() => handleModeChange('system')}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                'hover:bg-primary/5 hover:text-primary',
                theme === 'system' && 'bg-primary/10 text-primary font-medium'
              )}
            >
              <Monitor className={cn(
                'h-4 w-4',
                theme === 'system' ? 'text-primary' : 'text-muted-foreground'
              )} />
              <span className="flex-1 text-left">System</span>
              {theme === 'system' && (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M13.3334 4L6.00008 11.3333L2.66675 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>

          <div className="border-t px-3 py-2 bg-muted/30">
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <Sparkles className="h-3 w-3 text-primary" />
              <span>Auto-syncs with system preference</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. Default Variant - Icon button with animated sun/moon
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className={cn(
        'relative transition-all duration-300 hover:scale-110 hover:bg-primary/10',
        className
      )}
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5">
        <Sun className={cn(
          'absolute inset-0 h-5 w-5 transition-all duration-500 ease-in-out',
          resolvedTheme === 'dark'
            ? 'opacity-0 rotate-90 scale-0'
            : 'opacity-100 rotate-0 scale-100'
        )} />

        <Moon className={cn(
          'absolute inset-0 h-5 w-5 transition-all duration-500 ease-in-out',
          resolvedTheme === 'dark'
            ? 'opacity-100 rotate-0 scale-100'
            : 'opacity-0 -rotate-90 scale-0'
        )} />

        <div className={cn(
          'absolute inset-[-4px] rounded-full border-2 border-primary/30 transition-all duration-500',
          'scale-0 opacity-0',
          resolvedTheme === 'dark' && 'scale-100 opacity-100'
        )} />
      </div>

      <span className="absolute inset-0 rounded-full bg-primary/10 scale-0 transition-transform duration-500" />
    </Button>
  );
};

export default ThemeToggle;