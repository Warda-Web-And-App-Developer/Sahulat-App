import React from 'react';
import { useTheme } from '../context/ThemeContext';

export default function SahulatLogo({ size = 42, showWordmark = true }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Exact Sea Escape vs Midnight Luxe stops
  const colors = isDark
    ? {
        primary: '#748BA7',
        secondary: '#405873',
        deep: '#18233A',
        highlight: '#a7bdd6',
        wordmark: '#f2f6fb',
        subtext: '#748BA7',
      }
    : {
        primary: '#00A5C8',
        secondary: '#0077A3',
        deep: '#005678',
        highlight: '#DFF4F7',
        wordmark: '#07222d',
        subtext: '#0077A3',
      };

  const gradIdMain = `sahulat-grad-main-${theme}`;
  const gradIdRibbon = `sahulat-grad-ribbon-${theme}`;
  const gradIdFacet = `sahulat-grad-facet-${theme}`;

  return (
    <div className="inline-flex items-center gap-3 select-none group">
      <div
        className="relative flex items-center justify-center transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Sahulat Brand Emblem"
        >
          <defs>
            <linearGradient id={gradIdMain} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={colors.secondary} />
            </linearGradient>

            <linearGradient id={gradIdRibbon} x1="14" y1="12" x2="50" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={colors.highlight} />
              <stop offset="55%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={colors.deep} />
            </linearGradient>

            <linearGradient id={gradIdFacet} x1="32" y1="8" x2="32" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Outer Squircle Shield */}
          <rect
            x="4"
            y="4"
            width="56"
            height="56"
            rx="18"
            fill={`url(#${gradIdMain})`}
          />
          <rect
            x="4.75"
            y="4.75"
            width="54.5"
            height="54.5"
            rx="17.25"
            stroke={`url(#${gradIdFacet})`}
            strokeWidth="1.5"
          />

          {/* Upper Dimensional Ribbon forming the top arc of 'S' */}
          <path
            d="M44 21.5C44 16.8 39.2 14 32.5 14C25.2 14 20 17.8 20 23.2C20 28.4 24.6 30.8 32 32.2L39.5 26.8C36.4 25.9 28.5 25.2 28.5 22.3C28.5 20.4 30.6 19.3 33.4 19.3C36.4 19.3 38.4 20.5 39 22.4L44 21.5Z"
            fill={colors.highlight}
          />

          {/* Lower Interlocking Ribbon forming the bottom sweep of 'S' */}
          <path
            d="M20 42.5C20 47.2 24.8 50 31.5 50C38.8 50 44 46.2 44 40.8C44 35.6 39.4 33.2 32 31.8L24.5 37.2C27.6 38.1 35.5 38.8 35.5 41.7C35.5 43.6 33.4 44.7 30.6 44.7C27.6 44.7 25.6 43.5 25 41.6L20 42.5Z"
            fill={`url(#${gradIdRibbon})`}
          />

          {/* Central Precision Spark / Node */}
          <circle cx="32" cy="32" r="3.2" fill="#ffffff" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span
            className="text-xl font-extrabold tracking-tight transition-colors duration-300"
            style={{ color: colors.wordmark }}
          >
            Sahulat
          </span>
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.22em] mt-1 transition-colors duration-300"
            style={{ color: colors.subtext }}
          >
            Ease • Redefined
          </span>
        </div>
      )}
    </div>
  );
}