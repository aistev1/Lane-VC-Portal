// Global theme utility for light/dark/auto handling across the app
// - Persists preference in localStorage under key 'theme' with values: 'light' | 'dark' | 'auto'
// - Applies data-theme attribute to document.documentElement for CSS var switching
// - Listens to system color scheme changes when preference is 'auto'
// - Listens to storage changes to sync across tabs

let mql; // MediaQueryList for prefers-color-scheme
let onSystemChange; // listener function reference
let onStorageChange; // storage listener

function applyRootTheme(isDark) {
  const root = document.documentElement;
  if (isDark) {
    root.classList.add('dark');
    root.removeAttribute('data-theme'); // Dark mode is default in CSS
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light'); // Light mode uses data-theme attribute
  }
}

function getSystemPrefersDark() {
  try {
    mql = mql || window.matchMedia('(prefers-color-scheme: dark)');
    return !!mql.matches;
  } catch (_) {
    return false;
  }
}

export function getThemePreference() {
  const stored = localStorage.getItem('theme');
  return stored === 'light' || stored === 'dark' || stored === 'auto' ? stored : 'auto';
}

export function setThemePreference(pref) {
  // Normalize
  const normalized = pref === 'dark' || pref === 'light' || pref === 'auto' ? pref : 'auto';
  localStorage.setItem('theme', normalized);

  // Remove old listeners if any
  cleanupSystemListener();

  if (normalized === 'dark') {
    applyRootTheme(true);
  } else if (normalized === 'light') {
    applyRootTheme(false);
  } else {
    // auto: follow system and listen for changes
    const isDark = getSystemPrefersDark();
    applyRootTheme(isDark);
    setupSystemListener();
  }
}

function setupSystemListener() {
  try {
    mql = mql || window.matchMedia('(prefers-color-scheme: dark)');
    onSystemChange = (e) => applyRootTheme(!!e.matches);
    if (mql.addEventListener) {
      mql.addEventListener('change', onSystemChange);
    } else if (mql.addListener) {
      mql.addListener(onSystemChange);
    }
  } catch (_) {
    // no-op
  }
}

function cleanupSystemListener() {
  if (!mql || !onSystemChange) return;
  try {
    if (mql.removeEventListener) {
      mql.removeEventListener('change', onSystemChange);
    } else if (mql.removeListener) {
      mql.removeListener(onSystemChange);
    }
  } catch (_) {
    // no-op
  }
  onSystemChange = null;
}

function setupStorageListener() {
  onStorageChange = (e) => {
    if (e.key === 'theme') {
      // Re-apply preference immediately on cross-tab changes
      setThemePreference(getThemePreference());
    }
  };
  window.addEventListener('storage', onStorageChange);
}

export function initializeTheme() {
  // Apply saved preference (or auto by default)
  setThemePreference(getThemePreference());
  // Listen for cross-tab/local changes
  setupStorageListener();
}
