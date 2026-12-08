import { useLayoutEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'bloom.theme.v1';
const DARK_PREFERENCE = '(prefers-color-scheme: dark)';

function getInitialTheme(): Theme {
  try {
    const storedTheme = localStorage.getItem(THEME_KEY);
    if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme;
  } catch {
    // Theme controls stay usable when browser storage is blocked.
  }
  return window.matchMedia?.(DARK_PREFERENCE)?.matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [themeStatus, setThemeStatus] = useState('');

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#141b16' : '#f4f2e9');
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    try {
      localStorage.setItem(THEME_KEY, nextTheme);
      setThemeStatus('');
    } catch {
      setThemeStatus('Тема изменилась. Браузер не смог сохранить выбор.');
    }
  }

  return { theme, toggleTheme, themeStatus };
}
