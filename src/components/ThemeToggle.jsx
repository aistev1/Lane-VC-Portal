import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { getThemePreference, setThemePreference } from '../styles/theme.js';

/**
 * ThemeToggle Component
 * Implements intelligent theme switching with:
 * - System preference detection via 'auto' mode
 * - User preference persistence
 * - Smooth animations
 * - Full accessibility
 */
const ThemeToggle = () => {
  const [theme, setTheme] = useState(() => {
    // Initialize synchronously on first render to avoid flash
    if (typeof window === 'undefined') return 'auto';
    try {
      const stored = localStorage.getItem('theme');
      return stored === 'light' || stored === 'dark' || stored === 'auto' ? stored : 'auto';
    } catch {
      return 'auto';
    }
  });
  const [mounted, setMounted] = useState(false);
  const [resolvedTheme, setResolvedTheme] = useState('dark');

  // Initialize on mount and resolve actual theme (for 'auto' mode)
  useEffect(() => {
    setMounted(true);
    const preference = getThemePreference();
    setTheme(preference);
    
    // Resolve actual theme (what's currently applied)
    const isDark = document.documentElement.classList.contains('dark');
    setResolvedTheme(isDark ? 'dark' : 'light');
  }, []);

  // Listen for system theme changes and storage changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e) => {
      const newResolvedTheme = e.matches ? 'dark' : 'light';
      setResolvedTheme(newResolvedTheme);
      
      // If in 'auto' mode, directly apply the new system theme
      // In auto, rely on global theme.js listener to apply the class; we only reflect status here
    };
    
    const onStorage = (e) => {
      if (e.key === 'theme') {
        const newPreference = getThemePreference();
        setTheme(newPreference);
        // Update resolved theme based on what's now applied
        const isDark = document.documentElement.classList.contains('dark');
        setResolvedTheme(isDark ? 'dark' : 'light');
      }
    };
    
    // Listen to system theme changes (especially when in 'auto' mode)
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleSystemChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleSystemChange);
    }
    
    window.addEventListener('storage', onStorage);
    
    // Also listen to document class changes (when theme.js applies theme)
    const observer = new MutationObserver(() => {
      const isDark = document.documentElement.classList.contains('dark');
      setResolvedTheme(isDark ? 'dark' : 'light');
    });
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
    
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleSystemChange);
      } else if (mediaQuery.removeListener) {
        mediaQuery.removeListener(handleSystemChange);
      }
      window.removeEventListener('storage', onStorage);
      observer.disconnect();
    };
  }, [theme]);

  // Two-state toggle UI: shows sun/moon; initializes from system (auto), but user click sets explicit preference
  const toggleTheme = () => {
    let nextTheme;
    if (theme === 'auto') {
      // If following system, switch to the opposite explicit mode
      nextTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    } else {
      nextTheme = theme === 'dark' ? 'light' : 'dark';
    }
    setThemePreference(nextTheme);
    setTheme(nextTheme);
  };

  // Prevent flash of unstyled content
  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-full bg-transparent" />
    );
  }

  // Display the actual applied theme or preference
  const displayTheme = theme === 'auto' ? resolvedTheme : theme;
  
  // Render switch-style control with knob indicating current theme (moon=dark on right, sun=light on left)
  return (
    <button
      onClick={toggleTheme}
      className="relative inline-flex items-center w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-[#BD984D] focus:ring-offset-2"
      style={{
        backgroundColor: displayTheme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
      }}
      aria-pressed={displayTheme === 'dark'}
      aria-label={`Toggle theme (currently ${displayTheme})`}
      title={`Theme: ${theme === 'auto' ? `System (${displayTheme})` : displayTheme} • Click to toggle`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full grid place-items-center text-white shadow-[0_0_12px_rgba(189,152,77,0.35)] transition-transform duration-300 ${
          displayTheme === 'dark' ? 'translate-x-7 bg-[#1f2937]' : 'translate-x-0 bg-white'
        }`}
      >
        {displayTheme === 'dark' ? (
          <Moon size={16} className="text-[#8ab4f8]" />
        ) : (
          <Sun size={16} className="text-[#f59e0b]" />
        )}
      </span>
    </button>
  );
};

export default ThemeToggle;
