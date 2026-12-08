import React from 'react';
import { Sun, Moon, LogOut, LayoutDashboard } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import SahulatLogo from './SahulatLogo';
import LiveNotificationBell from './LiveNotificationBell';

export default function Navbar({
  currentUser,
  onOpenAuth,
  onLogout,
  onNewNotification,
  onLogoClick,
  onNavigateDashboard,
}) {
  const { theme, toggleTheme } = useTheme();

  const handleLogoPress = (e) => {
    e.preventDefault();
    if (onLogoClick) {
      onLogoClick();
    }
  };

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-8 pt-4">
      <nav
        className="glass-panel max-w-7xl mx-auto rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4 border"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <a
          href="#top"
          onClick={handleLogoPress}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <SahulatLogo size={36} />
        </a>

        <div className="flex items-center gap-2.5">
          {currentUser && (
            <LiveNotificationBell
              currentUser={currentUser}
              onNewNotification={onNewNotification}
            />
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border cursor-pointer"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2">
              {onNavigateDashboard && (
                <button
                  type="button"
                  onClick={onNavigateDashboard}
                  className="btn-sahulat-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                </button>
              )}
              <span
                className="hidden sm:inline text-xs font-extrabold px-2.5 py-1.5 rounded-xl border"
                style={{ borderColor: 'var(--color-border)' }}
              >
                {currentUser.name} ({currentUser.role})
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer"
                style={{ borderColor: 'var(--color-border)' }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="btn-sahulat-primary px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
