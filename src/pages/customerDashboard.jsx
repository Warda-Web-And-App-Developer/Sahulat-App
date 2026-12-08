import { API_URL } from "../api/client.js";
import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, XCircle, RefreshCw, ArrowLeft } from 'lucide-react';

function getAuthToken() {
  return (
    localStorage.getItem('sahulat-token') ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    ''
  );
}

export default function CustomerDashboard({ user, refreshTrigger, onBackHome }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    const token = getAuthToken();
    if (!token) {
      setError('Session token missing. Please log out and log in again.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setError('Your session expired or is invalid. Please log out and log in again.');
      } else if (!res.ok) {
        setError(data.message || `Could not load your bookings (${res.status}).`);
      } else {
        setError('');
        setBookings(Array.isArray(data) ? data : []);
      }
    } catch {
      setError('Could not reach the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();

    const interval = setInterval(loadBookings, 8000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') loadBookings();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshTrigger]);

  return (
    <section
      className="max-w-5xl mx-auto px-4 py-10 space-y-6"
      style={{ color: 'var(--color-text, #f8fafc)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Customer Dashboard</h1>
          <p className="text-xs mt-1" style={{ color: 'var(--color-muted, #94a3b8)' }}>
            Live status updates as providers accept or update your service requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadBookings}
            className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              borderColor: 'var(--color-border, #334155)',
              background: 'var(--color-surface, #0f172a)',
              color: 'var(--color-text, #f8fafc)',
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          {onBackHome && (
            <button
              type="button"
              onClick={onBackHome}
              className="btn-sahulat-primary px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Browse Services
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold">
          {error}
        </div>
      )}

      {loading ? (
        <div
          className="glass-panel rounded-2xl p-8 text-center text-sm"
          style={{
            background: 'var(--color-surface, #0f172a)',
            borderColor: 'var(--color-border, #1e293b)',
            color: 'var(--color-muted, #94a3b8)',
          }}
        >
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div
          className="glass-panel rounded-2xl p-8 text-center text-sm border"
          style={{
            background: 'var(--color-surface, #0f172a)',
            borderColor: 'var(--color-border, #1e293b)',
            color: 'var(--color-muted, #94a3b8)',
          }}
        >
          You haven&apos;t booked any services yet, {user?.name || 'customer'}.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => {
            const st = String(b.status || 'Requested');
            const isDone =
              st === 'Completed' ||
              st === 'Accepted' ||
              st === 'On the way' ||
              st === 'In Progress';
            const isCancelled = st === 'Cancelled';
            return (
              <div
                key={b._id}
                className="glass-panel rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"
                style={{
                  background: 'var(--color-surface, #0f172a)',
                  borderColor: 'var(--color-border, #1e293b)',
                }}
              >
                <div>
                  <div className="font-extrabold text-sm">
                    {b.trackingNumber ? `${b.trackingNumber} • ` : ''}
                    {b.category || 'Service Booking'}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-muted, #94a3b8)' }}>
                    Area: {b.area || 'Not specified'} • Address: {b.address || 'Not specified'}
                    {typeof b.amount === 'number' ? ` • PKR ${b.amount}` : ''}
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold uppercase border"
                  style={{ borderColor: 'var(--color-border, #334155)' }}
                >
                  {isCancelled && <XCircle className="w-3.5 h-3.5 text-red-500" />}
                  {!isCancelled && isDone && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  {!isCancelled && !isDone && <Clock className="w-3.5 h-3.5 text-amber-500" />}
                  {st}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}