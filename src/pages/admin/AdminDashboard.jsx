import { API_URL } from "../../api/client.js";
import React, { useEffect, useState } from 'react';
import { Check, X, FileText, Users, Clock, CheckCircle2, XCircle } from 'lucide-react';
import SahulatLogo from '../../components/SahulatLogo';

const FILTERS = ['all', 'pending', 'approved', 'declined'];

const getAuthToken = () =>
  localStorage.getItem('sahulat-token') || localStorage.getItem('sahulat_token') || '';

export default function AdminDashboard({ refreshTrigger }) {
  const [providers, setProviders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const fetchProviders = async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/admin/providers`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const list = await res.json().catch(() => []);
        setProviders(Array.isArray(list) ? list : []);
      }
    } catch {
      setStatusMessage('Could not reach the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [refreshTrigger]);

  const handleDecision = async (id, decision) => {
    const token = getAuthToken();
    if (!token) return;

    setBusyId(id);
    setStatusMessage('');
    try {
      const res = await fetch(`${API_URL}/admin/providers/${id}/${decision}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setProviders((prev) =>
          prev.map((p) => (p._id === id ? { ...p, ...data } : p))
        );
        setStatusMessage(
          decision === 'accept'
            ? `Approved ${data.name || 'provider'} — they now have access.`
            : `Declined ${data.name || 'provider'} — access blocked.`
        );
      } else {
        setStatusMessage(data.message || 'Could not update provider status.');
      }
    } catch {
      setStatusMessage('Could not reach the server.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredProviders =
    filter === 'all'
      ? providers
      : providers.filter((p) => p.approvalStatus === filter);

  const counts = {
    all: providers.length,
    pending: providers.filter((p) => p.approvalStatus === 'pending').length,
    approved: providers.filter((p) => p.approvalStatus === 'approved').length,
    declined: providers.filter((p) => p.approvalStatus === 'declined').length,
  };

  return (
    <section className="max-w-6xl mx-auto px-4 py-8 space-y-6 depth-scene animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Users className="w-7 h-7" style={{ color: 'var(--color-primary)' }} />
            Admin Control Center
          </h1>
          <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
            Review all providers, inspect uploaded CNIC/Certificates, and accept or decline access in real time.
          </p>
        </div>

        <div
          className="glass-panel flex flex-wrap gap-1.5 p-1 rounded-2xl border"
          style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
        >
          {FILTERS.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold capitalize cursor-pointer transition-all duration-200 ${
                  active ? 'btn-sahulat-primary text-white' : ''
                }`}
                style={!active ? { color: 'var(--color-text)' } : undefined}
              >
                {tab} ({counts[tab]})
              </button>
            );
          })}
        </div>
      </div>

      {statusMessage && (
        <div
          className="glass-panel p-3.5 rounded-2xl text-xs font-bold border"
          style={{
            borderColor: 'var(--color-primary)',
            background: 'var(--color-surface-raised)',
          }}
        >
          {statusMessage}
        </div>
      )}

      {loading ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm animate-pulse" style={{ color: 'var(--color-muted)' }}>
          Loading providers...
        </div>
      ) : filteredProviders.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm" style={{ color: 'var(--color-muted)' }}>
          No {filter === 'all' ? '' : filter} providers found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProviders.map((p) => {
            const isBusy = busyId === p._id;
            return (
              <div
                key={p._id}
                className="glass-panel sahulat-card-3d rounded-3xl p-5 space-y-3.5 border flex flex-col justify-between"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {p.avatarUrl ? (
                        <img
                          src={p.avatarUrl}
                          alt={p.name}
                          className="w-12 h-12 rounded-2xl object-cover border shadow-sm"
                          style={{ borderColor: 'var(--color-border)' }}
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm border"
                          style={{
                            borderColor: 'var(--color-border)',
                            background: 'var(--color-surface-raised)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {p.name?.charAt(0)?.toUpperCase() || 'P'}
                        </div>
                      )}

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-extrabold">{p.name}</h3>
                          {p.hasSahulatBadge && (
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border"
                              style={{
                                borderColor: 'var(--color-primary)',
                                background: 'var(--color-surface-raised)',
                              }}
                            >
                              <SahulatLogo size={14} showWordmark={false} /> 10+ Services Badge
                            </span>
                          )}
                        </div>
                        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                          {p.email} • {p.category || 'General'} • {p.area || 'Area not set'}
                        </p>
                      </div>
                    </div>

                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase border shrink-0"
                      style={{
                        borderColor: 'var(--color-border)',
                        backgroundColor: 'var(--color-surface-raised)',
                      }}
                    >
                      {p.approvalStatus === 'approved' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                      {p.approvalStatus === 'declined' && <XCircle className="w-3.5 h-3.5 text-red-500" />}
                      {p.approvalStatus === 'pending' && <Clock className="w-3.5 h-3.5 text-amber-500" />}
                      {p.approvalStatus}
                    </span>
                  </div>

                  <div className="text-xs font-bold">
                    Services Listed: <span>{p.serviceCount ?? 0}</span>
                  </div>

                  {p.services?.length > 0 && (
                    <div
                      className="p-3 rounded-xl border space-y-1.5"
                      style={{
                        borderColor: 'var(--color-border)',
                        background: 'var(--color-surface)',
                      }}
                    >
                      <div className="text-[11px] font-extrabold uppercase" style={{ color: 'var(--color-muted)' }}>
                        Uploaded CNIC / Certificates
                      </div>
                      {p.services.map((srv) => (
                        <a
                          key={srv._id}
                          href={srv.cnicOrCertificateUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs font-semibold underline"
                          style={{ color: 'var(--color-primary)' }}
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>{srv.title} — View Document</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    disabled={isBusy || p.approvalStatus === 'approved'}
                    onClick={() => handleDecision(p._id, 'accept')}
                    className="btn-sahulat-primary flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" /> Accept
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || p.approvalStatus === 'declined'}
                    onClick={() => handleDecision(p._id, 'decline')}
                    className="flex-1 py-2 rounded-xl text-xs font-bold border border-red-500/40 text-red-500 flex items-center justify-center gap-1 transition-colors hover:bg-red-500/10 cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-4 h-4" /> Decline
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}