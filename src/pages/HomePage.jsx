import { API_URL } from "../api/client.js";
import React, { useEffect, useMemo, useState } from 'react';
import {
  Wrench,
  Zap,
  Sparkles,
  Wind,
  Paintbrush,
  ShieldCheck,
  Search,
  Clock,
  CheckCircle2,
  UserCheck,
  MapPin,
  X,
} from 'lucide-react';
import AuthModal from '../components/AuthModal';
import SahulatScene3D from '../components/SahulatScene3D';
import ServiceCard3D from '../components/ServiceCard3D';
import SahulatLogo from '../components/SahulatLogo';

const SERVICES = [
  {
    id: 'ac-repair',
    category: 'appliances',
    tags: ['ac repair', 'ac service', 'ac master tune up', 'cooling', 'ac'],
    title: 'AC Master Tune-Up & Gas',
    description: 'Deep jet-wash servicing, cooling coil diagnostics, and leak-free refrigerant balancing.',
    price: 1800,
    displayPrice: '1,800',
    rating: '4.9',
    eta: '45 mins',
    icon: Wind,
  },
  {
    id: 'electrical',
    category: 'repairs',
    tags: ['electrical', 'ups', 'wiring', 'breaker', 'inverter'],
    title: 'Smart Electrical & UPS',
    description: 'Breaker panel safety audits, inverter wiring, and precision fixture installations.',
    price: 950,
    displayPrice: '950',
    rating: '4.8',
    eta: '30 mins',
    icon: Zap,
  },
  {
    id: 'plumbing',
    category: 'repairs',
    tags: ['plumbing', 'pipe', 'leak', 'motor', 'sanitary'],
    title: 'Rapid Plumbing & Leak Seal',
    description: 'Concealed pipe repair, water motor servicing, and sanitary fittings with zero mess.',
    price: 1100,
    displayPrice: '1,100',
    rating: '4.9',
    eta: '40 mins',
    icon: Wrench,
  },
  {
    id: 'deep-clean',
    category: 'cleaning',
    tags: ['cleaning', 'deep clean', 'sanitization', 'sofa', 'steam'],
    title: 'Home & Sofa Deep Sanitization',
    description: 'Hospital-grade steam extraction, kitchen degreasing, and eco-safe surface detailing.',
    price: 3200,
    displayPrice: '3,200',
    rating: '5.0',
    eta: 'Same Day',
    icon: Sparkles,
  },
  {
    id: 'painting',
    category: 'renovation',
    tags: ['painting', 'renovation', 'wall', 'dampness', 'interior'],
    title: 'Express Interior Refresh',
    description: 'Dust-free wall prep, dampness treatment, and weather-shield architectural finishes.',
    price: 4500,
    displayPrice: '4,500',
    rating: '4.8',
    eta: 'Next Day',
    icon: Paintbrush,
  },
  {
    id: 'warranty-care',
    category: 'appliances',
    tags: ['appliances', 'washing machine', 'refrigerator', 'fridge', 'microwave'],
    title: 'Home Appliance Protection',
    description: 'Complete diagnostics for washing machines, refrigerators, and microwave units.',
    price: 1350,
    displayPrice: '1,350',
    rating: '4.9',
    eta: '50 mins',
    icon: ShieldCheck,
  },
];

const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'appliances', label: 'Appliances' },
  { id: 'repairs', label: 'Quick Repairs' },
  { id: 'cleaning', label: 'Deep Clean' },
  { id: 'renovation', label: 'Renovation' },
];

const normalizeTerm = (val = '') =>
  String(val)
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const mapCategoryGroup = (rawCategory = '') => {
  const norm = normalizeTerm(rawCategory);
  if (
    norm.includes('ac') ||
    norm.includes('appliance') ||
    norm.includes('fridge') ||
    norm.includes('washing')
  ) {
    return 'appliances';
  }
  if (norm.includes('clean') || norm.includes('sanitiz')) {
    return 'cleaning';
  }
  if (norm.includes('paint') || norm.includes('renovat') || norm.includes('interior')) {
    return 'renovation';
  }
  return 'repairs';
};

export default function HomePage({
  currentUser: externalUser,
  onOpenAuth,
  onOpenDashboard,
  onOpenCustomerDashboard,
}) {
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [localUser, setLocalUser] = useState(null);
  const [providers, setProviders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingService, setBookingService] = useState(null);
  const [bookingArea, setBookingArea] = useState('DHA');
  const [bookingAddress, setBookingAddress] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const activeUser = externalUser || localUser;

  useEffect(() => {
    let active = true;
    const token =
      localStorage.getItem('sahulat-token') || localStorage.getItem('sahulat_token') || '';
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    fetch(`${API_URL}/providers`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.providers)
          ? data.providers
          : [];
        setProviders(list);
      })
      .catch(() => {
        if (active) setProviders([]);
      });

    return () => {
      active = false;
    };
  }, [activeUser]);

  const normalizedQuery = normalizeTerm(searchQuery);

  const filteredServices = useMemo(() => {
    return SERVICES.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      if (!normalizedQuery) return matchesCat;

      const haystack = [
        item.title,
        item.description,
        item.category,
        item.id,
        ...(item.tags || []),
      ]
        .map(normalizeTerm)
        .join(' ');

      return matchesCat && haystack.includes(normalizedQuery);
    });
  }, [selectedCategory, normalizedQuery]);

  const filteredProviders = useMemo(() => {
    return providers.filter((p) => {
      const catValue = p.category || p.serviceCategory || p.specialty || p.title || '';
      const group = mapCategoryGroup(catValue);
      const matchesCat = selectedCategory === 'all' || group === selectedCategory;
      if (!normalizedQuery) return matchesCat;

      const providerName = p.user?.name || p.name || '';
      const areasText = Array.isArray(p.areas) ? p.areas.join(' ') : p.area || '';
      const haystack = [providerName, p.title || '', catValue, areasText, p.description || '', p.bio || '']
        .map(normalizeTerm)
        .join(' ');

      return matchesCat && haystack.includes(normalizedQuery);
    });
  }, [providers, selectedCategory, normalizedQuery]);

  const openAuthModal = (mode = 'login') => {
    if (onOpenAuth) {
      onOpenAuth(mode);
    } else {
      setAuthModal({ open: true, mode });
    }
  };

  const handleStartBookingFromProvider = (provider) => {
    const rawCat =
      provider.user?.category || provider.category || provider.serviceCategory || 'ac-repair';
    const normCat = normalizeTerm(rawCat);
    const matchedService =
      SERVICES.find(
        (s) =>
          normalizeTerm(s.id).includes(normCat) ||
          normCat.includes(normalizeTerm(s.id)) ||
          (s.tags || []).some((t) => normCat.includes(t) || t.includes(normCat))
      ) || SERVICES[0];

    const defaultArea =
      Array.isArray(provider.areas) && provider.areas[0]
        ? provider.areas[0]
        : 'DHA';

    const priceVal = Number(provider.price) || matchedService.price;

    setBookingError('');
    setBookingArea(defaultArea);
    setBookingService({
      ...matchedService,
      price: priceVal,
      displayPrice: Number(priceVal).toLocaleString(),
      category: rawCat,
      title: `${provider.title || matchedService.title} • ${
        provider.user?.name || provider.name || 'Specialist'
      }`,
    });
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError('');

    const token =
      localStorage.getItem('sahulat-token') || localStorage.getItem('sahulat_token') || '';
    if (!token) {
      openAuthModal('login');
      return;
    }

    const numericAmount = Number(String(bookingService.price ?? 0).replace(/,/g, ''));

    if (submitting) return;
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          category: bookingService.category || bookingService.title,
          area: bookingArea.trim() || 'DHA',
          address: bookingAddress.trim(),
          amount: Number.isNaN(numericAmount) ? 0 : numericAmount,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBookingError(data.message || 'Could not create booking.');
        return;
      }
    } catch {
      setBookingError('Could not reach the server.');
      return;
    } finally {
      setSubmitting(false);
    }

    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingService(null);
      setBookingAddress('');
      const goDash = onOpenDashboard || onOpenCustomerDashboard;
      if (goDash && activeUser) {
        goDash();
      }
    }, 1200);
  };

  return (
    <div id="top" className="min-h-screen relative overflow-hidden">
      <div
        className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full blur-3xl opacity-80 -z-10"
        style={{ background: 'var(--gradient-glow)' }}
      />

      {!onOpenAuth && (
        <AuthModal
          isOpen={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onAuthSuccess={(user) => setLocalUser(user)}
        />
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-24">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center min-h-[76vh]">
          <div className="lg:col-span-6 space-y-6">
            <div
              className="animate-rise inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border"
              style={{
                backgroundColor: 'var(--color-surface-raised)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-primary)',
              }}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Technicians • 30-Min Rapid Dispatch</span>
            </div>

            <h1 className="animate-rise delay-1 text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Home &amp; Everyday Care,{' '}
              <span className="text-gradient-brand">Engineered for Ease.</span>
            </h1>

            <p
              className="animate-rise delay-2 text-base sm:text-lg max-w-xl leading-relaxed"
              style={{ color: 'var(--color-muted)' }}
            >
              Book vetted electricians, AC specialists, plumbers, and home sanitization pros in seconds—backed by transparent upfront pricing and Sahulat Wallet protection.
            </p>

            <div className="animate-rise delay-3 glass-panel p-2 rounded-2xl flex flex-col sm:flex-row gap-2 max-w-xl">
              <div className="flex items-center gap-3 px-3.5 py-2.5 flex-1">
                <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--color-primary)' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search AC service, UPS wiring, plumbing..."
                  className="w-full bg-transparent text-sm font-medium focus:outline-none"
                />
              </div>
              <a
                href="#services"
                className="btn-sahulat-primary px-6 py-3 rounded-xl text-sm font-bold text-center"
              >
                Explore Services
              </a>
            </div>

            <div className="animate-rise delay-4 grid grid-cols-3 gap-4 pt-3 max-w-md">
              <div>
                <div className="text-2xl font-extrabold">4.9★</div>
                <div className="text-xs font-medium" style={{ color: 'var(--color-muted)' }}>
                  Avg. Rating
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold">30 min</div>
                <div className="text-xs font-medium" style={{ color: 'var(--color-muted)' }}>
                  Doorstep Arrival
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold">100%</div>
                <div className="text-xs font-medium" style={{ color: 'var(--color-muted)' }}>
                  Service Warranty
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-[32px] overflow-hidden glass-panel p-2">
              <SahulatScene3D activeCategory={selectedCategory} />

              <div className="absolute bottom-5 left-5 right-5 sm:right-auto glass-panel rounded-2xl px-4 py-3 flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                  style={{ background: 'var(--gradient-primary)' }}
                >
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">Live Dispatch Active</div>
                  <div className="text-[11px]" style={{ color: 'var(--color-muted)' }}>
                    {filteredProviders.length > 0
                      ? `${filteredProviders.length} matching specialists available`
                      : '18 certified Sahulat specialists nearby'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="pt-20 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span
                className="text-xs font-extrabold uppercase tracking-[0.2em]"
                style={{ color: 'var(--color-primary)' }}
              >
                On-Demand Catalog
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
                Precision Services at Your Doorstep
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                      active ? 'btn-sahulat-primary' : 'glass-panel hover:opacity-80'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredServices.map((service) => (
                <ServiceCard3D
                  key={service.id}
                  service={{ ...service, price: service.displayPrice || String(service.price) }}
                  onBook={(srv) => {
                    setBookingError('');
                    setBookingService({ ...service, ...srv, category: service.id });
                  }}
                />
              ))}
            </div>
          ) : (
            <div
              className="glass-panel rounded-2xl p-8 text-center text-sm"
              style={{ color: 'var(--color-muted)' }}
            >
              No fixed service packages matched &ldquo;{searchQuery}&rdquo;. Check matching providers below or clear your search.
            </div>
          )}

          {filteredProviders.length > 0 && (
            <div className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold">
                  Available Specialists {searchQuery ? `for "${searchQuery}"` : ''}
                </h3>
                <span className="text-xs font-bold" style={{ color: 'var(--color-muted)' }}>
                  {filteredProviders.length} found
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredProviders.map((prov, idx) => {
                  const provName = prov.user?.name || prov.name || 'Sahulat Specialist';
                  const provCat = prov.category || prov.serviceCategory || 'Service Pro';
                  const provAreas = Array.isArray(prov.areas) && prov.areas.length > 0
                    ? prov.areas.join(', ')
                    : prov.area || 'All Areas';
                  const isVerified =
                    prov.verificationStatus === 'verified' ||
                    prov.verified === true ||
                    prov.user?.approvalStatus === 'approved';

                  return (
                    <div
                      key={prov._id || prov.id || idx}
                      className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase"
                            style={{ color: 'var(--color-primary)' }}
                          >
                            <UserCheck className="w-4 h-4" />
                            {provCat}
                          </span>
                          <span
                            className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                            style={{ borderColor: 'var(--color-border)' }}
                          >
                            {isVerified ? 'Verified' : 'Registered'}
                          </span>
                        </div>
                        <h4 className="text-lg font-extrabold">{provName}</h4>
                        {prov.title && (
                          <p className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                            {prov.title} {prov.price ? `• PKR ${prov.price}` : ''}
                          </p>
                        )}
                        <p
                          className="text-xs flex items-center gap-1.5"
                          style={{ color: 'var(--color-muted)' }}
                        >
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{provAreas}</span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartBookingFromProvider(prov)}
                        className="btn-sahulat-primary w-full py-2.5 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Book This Specialist
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <section id="how-it-works" className="pt-24">
          <div className="glass-panel rounded-[32px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <span
                className="text-xs font-extrabold uppercase tracking-widest"
                style={{ color: 'var(--color-primary)' }}
              >
                01 • Select
              </span>
              <h3 className="text-xl font-extrabold mt-2 mb-2">Pick Your Service</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                Choose from transparent fixed-rate packages with zero hidden inspection fees.
              </p>
            </div>
            <div>
              <span
                className="text-xs font-extrabold uppercase tracking-widest"
                style={{ color: 'var(--color-primary)' }}
              >
                02 • Track
              </span>
              <h3 className="text-xl font-extrabold mt-2 mb-2">Live Pro Arrival</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                Receive instant notifications and verified technician ID details before arrival.
              </p>
            </div>
            <div>
              <span
                className="text-xs font-extrabold uppercase tracking-widest"
                style={{ color: 'var(--color-primary)' }}
              >
                03 • Relax
              </span>
              <h3 className="text-xl font-extrabold mt-2 mb-2">Pay via Sahulat Wallet</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                Approve completed work digitally and enjoy a 14-day Sahulat service guarantee.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="border-t py-10 px-4 sm:px-8"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <SahulatLogo size={34} />
          <p className="text-xs font-medium" style={{ color: 'var(--color-muted)' }}>
            © {new Date().getFullYear()} Sahulat Platform. Crafted in Sea Escape &amp; Midnight Luxe.
          </p>
        </div>
      </footer>

      {bookingService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="glass-panel w-full max-w-md rounded-3xl p-6 sm:p-8 relative animate-rise">
            <button
              type="button"
              onClick={() => setBookingService(null)}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 rounded-xl border cursor-pointer"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <X className="w-4 h-4" />
            </button>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle2
                  className="w-12 h-12 mx-auto"
                  style={{ color: 'var(--color-primary)' }}
                />
                <h3 className="text-xl font-extrabold">Booking Confirmed!</h3>
                <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                  Dispatching a verified Sahulat pro for {bookingService.title}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div>
                  <span
                    className="text-xs font-extrabold uppercase tracking-widest"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    Instant Dispatch ({bookingService.eta || '45 mins'})
                  </span>
                  <h3 className="text-2xl font-extrabold mt-1">{bookingService.title}</h3>
                </div>

                {bookingError && (
                  <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 text-xs font-bold">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold mb-1.5">Area</label>
                  <input
                    type="text"
                    required
                    value={bookingArea}
                    onChange={(e) => setBookingArea(e.target.value)}
                    placeholder="e.g. DHA, Gulshan, Clifton"
                    className="w-full px-4 py-2.5 rounded-xl border bg-transparent text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-border)' }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1.5">Service Address</label>
                  <input
                    type="text"
                    required
                    value={bookingAddress}
                    onChange={(e) => setBookingAddress(e.target.value)}
                    placeholder="House / Street / Block"
                    className="w-full px-4 py-2.5 rounded-xl border bg-transparent text-sm focus:outline-none"
                    style={{ borderColor: 'var(--color-border)' }}
                  />
                </div>

                <div
                  className="p-4 rounded-2xl flex items-center justify-between"
                  style={{ backgroundColor: 'var(--color-surface-raised)' }}
                >
                  <span className="text-xs font-bold">Estimated Total</span>
                  <span className="text-lg font-extrabold">
                    PKR {bookingService.displayPrice || bookingService.price}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-sahulat-primary w-full py-3.5 rounded-xl text-sm font-bold cursor-pointer"
                >
                  Confirm &amp; Dispatch Pro
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}