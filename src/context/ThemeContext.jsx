import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

const faviconSvg = (dark) => {
  const p = dark ? '%23748BA7' : '%2300A5C8';
  const s = dark ? '%23405873' : '%230077A3';
  const hi = dark ? '%23a7bdd6' : '%23DFF4F7';
  return `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect x='4' y='4' width='56' height='56' rx='18' fill='${p}'/><path d='M44 21.5C44 16.8 39.2 14 32.5 14C25.2 14 20 17.8 20 23.2C20 28.4 24.6 30.8 32 32.2L39.5 26.8C36.4 25.9 28.5 25.2 28.5 22.3C28.5 20.4 30.6 19.3 33.4 19.3C36.4 19.3 38.4 20.5 39 22.4Z' fill='${hi}'/><path d='M20 42.5C20 47.2 24.8 50 31.5 50C38.8 50 44 46.2 44 40.8C44 35.6 39.4 33.2 32 31.8L24.5 37.2C27.6 38.1 35.5 38.8 35.5 41.7C35.5 43.6 33.4 44.7 30.6 44.7C27.6 44.7 25.6 43.5 25 41.6Z' fill='${s}'/><circle cx='32' cy='32' r='3.2' fill='%23fff'/></svg>`;
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('sahulat-theme') || 'light');

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('sahulat-theme', theme);

    let link = document.getElementById('sahulat-favicon');
    if (!link) {
      link = document.createElement('link');
      link.id = 'sahulat-favicon';
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = faviconSvg(isDark);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);