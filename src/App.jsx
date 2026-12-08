import { API_URL } from "./api/client.js";
import React, { useEffect, useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import CustomerDashboard from './pages/customerDashboard';

export default function App() {
  const [auth, setAuth] = useState({ open: false, mode: 'login' });
  const [user, setUser] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' | 'main'

  const bumpRefresh = () => setRefreshTick((t) => t + 1);

  const goToMainSahulatPage = () => {
    setViewMode('main');
    bumpRefresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPersonalDashboard = () => {
    if (!user) {
      setAuth({ open: true, mode: 'login' });
      return;
    }
    setViewMode('dashboard');
    bumpRefresh();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const token = localStorage.getItem('sahulat-token');
    if (!token) return;

    fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const restored = data?.user || data;
        if (restored?.role) {
          setUser(restored);
          setViewMode('dashboard');
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    ['sahulat-token', 'sahulat_token', 'sahulat-user', 'sahulat_user'].forEach((key) =>
      localStorage.removeItem(key)
    );
    setUser(null);
    setViewMode('dashboard');
  };

  const renderScreen = () => {
    if (!user || viewMode === 'main') {
      return (
        <HomePage
          currentUser={user}
          onOpenAuth={(mode = 'login') => setAuth({ open: true, mode })}
          onOpenDashboard={goToPersonalDashboard}
          onOpenCustomerDashboard={goToPersonalDashboard}
        />
      );
    }

    if (user.role === 'admin') {
      return <AdminDashboard refreshTrigger={refreshTick} onGoMain={goToMainSahulatPage} />;
    }

    if (user.role === 'provider') {
      return <ProviderDashboard refreshTrigger={refreshTick} onGoMain={goToMainSahulatPage} />;
    }

    return (
      <CustomerDashboard
        user={user}
        refreshTrigger={refreshTick}
        onBackHome={goToMainSahulatPage}
      />
    );
  };

  return (
    <ThemeProvider>
      <Navbar
        currentUser={user}
        onOpenAuth={(mode = 'login') => setAuth({ open: true, mode })}
        onLogout={handleLogout}
        onNewNotification={bumpRefresh}
        onLogoClick={goToMainSahulatPage}
        onNavigateDashboard={goToPersonalDashboard}
      />

      {renderScreen()}

      <AuthModal
        isOpen={auth.open}
        initialMode={auth.mode}
        onClose={() => setAuth((s) => ({ ...s, open: false }))}
        onAuthSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setViewMode('dashboard');
          bumpRefresh();
        }}
      />
    </ThemeProvider>
  );
}