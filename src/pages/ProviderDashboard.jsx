import { API_URL } from "../api/client.js";
import React, { useEffect, useState, useRef } from 'react';
import { Upload, Check, X, Award, Image as ImageIcon, AlertCircle, RefreshCw } from 'lucide-react';
import SahulatLogo from '../components/SahulatLogo';
import { actionsFor } from '../utils/roles.js';
import { BOOKABLE_SERVICES } from '../utils/services.js';

const DISMISSED_KEY = 'sahulat-dismissed-jobs';

function readDismissed() {
  try {
    return JSON.parse(localStorage.getItem(DISMISSED_KEY)) || [];
  } catch {
    return [];
  }
}

function isValidPhone11Or12(value) {
  const digitsOnly = String(value || '').replace(/\D/g, '');
  return digitsOnly.length === 11 || digitsOnly.length === 12;
}

export default function ProviderDashboard({ refreshTrigger }) {
  const [data, setData] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: '',
    phone: '',
    area: '',
    category: '',
    bio: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const [serviceForm, setServiceForm] = useState({
    title: '',
    category: '',
    description: '',
    price: '',
    eta: '45 mins',
  });
  const [cnicFile, setCnicFile] = useState(null);
  const [serviceImg, setServiceImg] = useState(null);
  const [msg, setMsg] = useState('');
  const [loadError, setLoadError] = useState('');

  const profileDirtyRef = useRef(false);
  const serviceDirtyRef = useRef(false);

  const getToken = () =>
    localStorage.getItem('sahulat-token') || localStorage.getItem('sahulat_token') || '';

  const loadDashboard = async () => {
    const token = getToken();
    if (!token) {
      setLoadError('Please log in to view your provider dashboard.');
      return;
    }

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [meRes, bookRes, availRes] = await Promise.all([
        fetch(`${API_URL}/providers/me`, { headers }),
        fetch(`${API_URL}/bookings`, { headers }),
        fetch(`${API_URL}/bookings/available`, { headers }),
      ]);

      const meJson = await meRes.json().catch(() => ({}));
      if (!meRes.ok) {
        setLoadError(
          meJson.message ||
            'Could not load provider dashboard. If your account is newly registered, an admin may still need to approve it.'
        );
        return;
      }

      setLoadError('');
      setData(meJson);

      if (!profileDirtyRef.current) {
        setProfileForm({
          name: meJson.provider?.name || '',
          phone: String(meJson.provider?.phone || '').replace(/\D/g, '').slice(0, 12),
          area: meJson.provider?.area || '',
          category: meJson.provider?.category || '',
          bio: meJson.provider?.bio || '',
        });
      }

      const assignedList = bookRes.ok ? await bookRes.json().catch(() => []) : [];
      const openList = availRes.ok ? await availRes.json().catch(() => []) : [];

      const mergedMap = new Map();
      for (const b of Array.isArray(assignedList) ? assignedList : []) {
        if (b?._id) mergedMap.set(String(b._id), b);
      }
      for (const b of Array.isArray(openList) ? openList : []) {
        if (b?._id && !mergedMap.has(String(b._id))) {
          mergedMap.set(String(b._id), b);
        }
      }

      const dismissed = readDismissed();
      const visible = Array.from(mergedMap.values()).filter(
        (b) => b.provider || !dismissed.includes(String(b._id))
      );
      const merged = visible.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
      setBookings(merged);
    } catch {
      setLoadError('Could not connect to the server while loading provider dashboard.');
    }
  };

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(() => {
      loadDashboard();
    }, 8000);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadDashboard();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshTrigger]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setMsg('');

    if (profileForm.phone && !isValidPhone11Or12(profileForm.phone)) {
      setMsg('Phone number must be 11 or 12 digits.');
      return;
    }

    const token = getToken();
    const fd = new FormData();
    Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
    if (avatarFile) fd.append('avatar', avatarFile);
    if (coverFile) fd.append('cover', coverFile);

    const formElement = e.target;
    const res = await fetch(`${API_URL}/providers/me`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }).catch(() => null);
    if (!res) {
      setMsg('Could not reach the server.');
      return;
    }
    const out = await res.json().catch(() => ({}));
    if (res.ok) {
      profileDirtyRef.current = false;
      setMsg('Profile & images updated!');
      setAvatarFile(null);
      setCoverFile(null);
      formElement.querySelectorAll('input[type="file"]').forEach((el) => (el.value = ''));
      loadDashboard();
    } else {
      setMsg(out.message || 'Could not update profile.');
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setMsg('');

    if (!cnicFile) {
      setMsg('CNIC or Certificate file is required.');
      return;
    }

    const token = getToken();
    const fd = new FormData();
    Object.entries(serviceForm).forEach(([k, v]) => fd.append(k, v));
    fd.append('cnicOrCertificate', cnicFile);
    if (serviceImg) fd.append('serviceImage', serviceImg);

    const formElement = e.target;
    const res = await fetch(`${API_URL}/providers/services`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    }).catch(() => null);
    if (!res) {
      setMsg('Could not reach the server.');
      return;
    }
    const out = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(out.message || 'Could not add service');
      return;
    }

    serviceDirtyRef.current = false;
    setMsg('Service published with verified CNIC/Certificate!');
    setServiceForm({ title: '', category: '', description: '', price: '', eta: '45 mins' });
    setCnicFile(null);
    setServiceImg(null);
    formElement.reset();
    loadDashboard();
  };

  // Declining only hides the request for you, so other providers can still take it
  const handleDecline = (bookingId) => {
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify([...readDismissed(), String(bookingId)]));
    } catch {
      // Storage unavailable: the request is hidden until the next refresh
    }
    setBookings((prev) => prev.filter((b) => b._id !== bookingId));
  };

  const handleStatus = async (bookingId, status) => {
    setMsg('');
    try {
      const res = await fetch(`${API_URL}/bookings/${bookingId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ status }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) setMsg(out.message || 'Could not update the booking.');
      loadDashboard();
    } catch {
      setMsg('Could not reach the server.');
    }
  };

  if (loadError) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-12">
        <div className="p-5 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500 text-sm font-bold flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-2">
            <div>{loadError}</div>
            <button
              type="button"
              onClick={loadDashboard}
              className="btn-sahulat-primary px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!data) return <div className="p-8 text-sm">Loading provider dashboard...</div>;

  const serviceCount = data.serviceCount ?? data.services?.length ?? 0;
  const hasBadge = Boolean(data.hasSahulatBadge ?? serviceCount >= 10);

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div
        className="glass-panel rounded-3xl overflow-hidden border"
        style={{ borderColor: 'var(--color-border)' }}
      >
        {data.provider?.coverUrl && (
          <img src={data.provider.coverUrl} alt="Cover" className="w-full h-44 object-cover" />
        )}
        <div className="p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {data.provider?.avatarUrl && (
              <img
                src={data.provider.avatarUrl}
                alt={data.provider.name}
                className="w-16 h-16 rounded-2xl object-cover border"
              />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold">{data.provider?.name}</h1>
                {hasBadge && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border"
                    style={{
                      borderColor: 'var(--color-primary)',
                      background: 'var(--color-surface-raised)',
                    }}
                  >
                    <SahulatLogo size={18} showWordmark={false} />
                    <Award className="w-3.5 h-3.5" style={{ color: 'var(--color-primary)' }} />
                    Sahulat Verified Pro (10+ Services)
                  </span>
                )}
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                Services Listed: <strong>{serviceCount}</strong>{' '}
                {hasBadge
                  ? '• Sahulat Badge Unlocked!'
                  : `• Add ${Math.max(0, 10 - serviceCount)} more for Sahulat Badge`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="px-3.5 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Status
          </button>
        </div>
      </div>

      {msg && (
        <div
          className="p-3 rounded-xl text-xs font-bold border"
          style={{ borderColor: 'var(--color-primary)' }}
        >
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="glass-panel rounded-3xl p-6 space-y-3 border"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <ImageIcon className="w-4 h-4" /> Edit Profile &amp; Upload Images
          </h2>
          <input
            type="text"
            placeholder="Display Name"
            value={profileForm.name}
            onChange={(e) => {
              profileDirtyRef.current = true;
              setProfileForm({ ...profileForm, name: e.target.value });
            }}
            className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="tel"
              inputMode="numeric"
              minLength={11}
              maxLength={12}
              placeholder="Phone (11–12 digits)"
              value={profileForm.phone}
              onChange={(e) => {
                profileDirtyRef.current = true;
                setProfileForm({
                  ...profileForm,
                  phone: e.target.value.replace(/\D/g, '').slice(0, 12),
                });
              }}
              className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
            />
            <input
              type="text"
              placeholder="Area"
              value={profileForm.area}
              onChange={(e) => {
                profileDirtyRef.current = true;
                setProfileForm({ ...profileForm, area: e.target.value });
              }}
              className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
            />
          </div>
          <select
            value={profileForm.category}
            onChange={(e) => {
              profileDirtyRef.current = true;
              setProfileForm({ ...profileForm, category: e.target.value });
            }}
            className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
          >
            <option value="">Select your service</option>
            {profileForm.category &&
              !BOOKABLE_SERVICES.some((item) => item.id === profileForm.category) && (
                <option value={profileForm.category}>{profileForm.category}</option>
              )}
            {BOOKABLE_SERVICES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <textarea
            rows={2}
            placeholder="Short bio"
            value={profileForm.bio}
            onChange={(e) => {
              profileDirtyRef.current = true;
              setProfileForm({ ...profileForm, bio: e.target.value });
            }}
            className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label
              className="p-2.5 rounded-xl border cursor-pointer"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="font-bold block mb-1">Profile Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  profileDirtyRef.current = true;
                  setAvatarFile(e.target.files?.[0] || null);
                }}
              />
            </label>
            <label
              className="p-2.5 rounded-xl border cursor-pointer"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="font-bold block mb-1">Cover Banner</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  profileDirtyRef.current = true;
                  setCoverFile(e.target.files?.[0] || null);
                }}
              />
            </label>
          </div>
          <button
            type="submit"
            className="btn-sahulat-primary w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            Save Dashboard Changes
          </button>
        </form>

        <form
          onSubmit={handleAddService}
          className="glass-panel rounded-3xl p-6 space-y-3 border"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Upload className="w-4 h-4" /> Add Service (CNIC / Certificate Required)
          </h2>
          <input
            type="text"
            required
            placeholder="Service Title"
            value={serviceForm.title}
            onChange={(e) => {
              serviceDirtyRef.current = true;
              setServiceForm({ ...serviceForm, title: e.target.value });
            }}
            className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Category"
              value={serviceForm.category}
              onChange={(e) => {
                serviceDirtyRef.current = true;
                setServiceForm({ ...serviceForm, category: e.target.value });
              }}
              className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
            />
            <input
              type="number"
              required
              placeholder="Price (PKR)"
              value={serviceForm.price}
              onChange={(e) => {
                serviceDirtyRef.current = true;
                setServiceForm({ ...serviceForm, price: e.target.value });
              }}
              className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
            />
          </div>
          <textarea
            rows={2}
            required
            placeholder="Service description"
            value={serviceForm.description}
            onChange={(e) => {
              serviceDirtyRef.current = true;
              setServiceForm({ ...serviceForm, description: e.target.value });
            }}
            className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label
              className="p-2.5 rounded-xl border cursor-pointer"
              style={{ borderColor: 'var(--color-primary)' }}
            >
              <span className="font-bold block mb-1">Upload CNIC / Certificate *</span>
              <input
                type="file"
                required
                accept="image/*,.pdf"
                onChange={(e) => setCnicFile(e.target.files?.[0] || null)}
              />
            </label>
            <label
              className="p-2.5 rounded-xl border cursor-pointer"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="font-bold block mb-1">Service Image</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setServiceImg(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <button
            type="submit"
            className="btn-sahulat-primary w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
          >
            Publish Verified Service
          </button>
        </form>
      </div>

      <div
        className="glass-panel rounded-3xl p-6 space-y-4 border"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <h2 className="text-lg font-extrabold">Customer Service Requests</h2>
        {bookings.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
            No customer bookings yet.
          </p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b._id}
                className="p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div>
                  <div className="font-extrabold text-sm">
                    {b.trackingNumber ? `${b.trackingNumber} • ` : ''}
                    {b.serviceName || b.category}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    Customer: {b.customer?.name || 'Customer'} (
                    {b.customer?.phone || b.customer?.email || 'No contact'}) • Area:{' '}
                    {b.area || 'Not specified'} • Address: {b.address || 'Not specified'}
                    {typeof b.amount === 'number' ? ` • PKR ${b.amount}` : ''}
                  </div>
                </div>
                {b.status === 'Requested' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatus(b._id, 'Accepted')}
                      className="btn-sahulat-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecline(b._id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold border border-red-500/40 text-red-500 flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase">{b.status}</span>
                    {actionsFor(b, { role: 'provider' }).map((next) => (
                      <button
                        key={next}
                        type="button"
                        onClick={() => handleStatus(b._id, next)}
                        className="btn-sahulat-primary px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Mark {next}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}