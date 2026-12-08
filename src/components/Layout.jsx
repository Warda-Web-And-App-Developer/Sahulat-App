import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import AuthModal from "./AuthModal.jsx";

export default function Layout({ user, onLogout, onAuthSuccess, children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("sahulat-theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
    localStorage.setItem("sahulat-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const openAuth = (mode = "login") => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  return (
    <div
      className="relative min-h-screen flex flex-col overflow-x-clip transition-colors duration-300"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
      }}
    >
      <div
        className="pointer-events-none fixed -top-44 left-1/2 -translate-x-1/2 h-[560px] w-[900px] rounded-full blur-3xl opacity-85 -z-10"
        style={{ background: "var(--gradient-glow)" }}
      />

      <Navbar
        user={user}
        onLogout={onLogout}
        onOpenAuth={openAuth}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 animate-rise">
        {children || <Outlet />}
      </main>

      <footer
        className="glass-panel border-t py-5 text-xs"
        style={{
          borderColor: "var(--color-border)",
          color: "var(--color-muted)",
        }}
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold" style={{ color: "var(--color-text)" }}>
            Sahulat
          </span>
          <span>Local Service Booking &amp; Dispatch Platform</span>
        </div>
      </footer>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode={authMode}
        onSuccess={(authedUser, token) => {
          if (onAuthSuccess) onAuthSuccess(authedUser, token);
        }}
      />
    </div>
  );
}