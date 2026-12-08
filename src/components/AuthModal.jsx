import { API_URL } from "../api/client.js";
import { useEffect, useState } from "react";
import {
  X,
  UserCheck,
  Briefcase,
  ShieldAlert,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import SahulatLogo from "./SahulatLogo";
import { BOOKABLE_SERVICES } from "../utils/services.js";

const ROLES = [
  { id: "customer", label: "Customer", desc: "Book & track services", icon: UserCheck },
  { id: "provider", label: "Provider", desc: "Offer & manage jobs", icon: Briefcase },
  { id: "admin", label: "Admin", desc: "Invite code required", icon: ShieldAlert },
];

function isValidPhone11Or12(value) {
  const digitsOnly = String(value || "").replace(/\D/g, "");
  return digitsOnly.length === 11 || digitsOnly.length === 12;
}

export default function AuthModal({ isOpen, onClose, initialMode = "login", onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [role, setRole] = useState("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    area: "",
    category: "",
    inviteCode: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState("");
  const [doneUser, setDoneUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // The modal stays mounted, so follow the button the user pressed each time it opens
  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setError("");
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const isAdmin = role === "admin";
  const setField = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 12);
    setForm((prev) => ({ ...prev, phone: digitsOnly }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "signup" && isAdmin && !form.inviteCode.trim()) {
      setError("Admin invite code is required.");
      return;
    }

    if (mode === "signup" && !isAdmin) {
      if (!isValidPhone11Or12(form.phone)) {
        setError("Phone number must be 11 or 12 digits.");
        return;
      }
    }

    setLoading(true);
    const url =
      mode === "login"
        ? `${API_URL}/auth/login`
        : isAdmin
        ? `${API_URL}/auth/admin/register`
        : `${API_URL}/auth/register`;

    const body =
      mode === "login"
        ? { email: form.email.trim(), password: form.password }
        : isAdmin
        ? {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            inviteCode: form.inviteCode.trim(),
          }
        : {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            role,
            phone: form.phone.trim() || undefined,
            area: form.area.trim() || undefined,
            category: role === "provider" ? form.category.trim() : undefined,
          };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "Authentication failed.");
        setLoading(false);
        return;
      }
      if (data.token) {
        localStorage.setItem("sahulat-token", data.token);
        localStorage.setItem("sahulat_token", data.token);
      }
      const userObj = data.user || { name: form.name || form.email, email: form.email, role };
      localStorage.setItem("sahulat_user", JSON.stringify(userObj));
      localStorage.setItem("sahulat-user", JSON.stringify(userObj));
      setDoneUser(userObj);
      setForm((prev) => ({ ...prev, password: "", inviteCode: "" }));
      onAuthSuccess?.(userObj);
      setTimeout(() => {
        setDoneUser(null);
        setLoading(false);
        onClose();
      }, 1100);
    } catch {
      setError("Could not connect to the server.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6 sm:p-7 relative animate-rise max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-xl border cursor-pointer"
          style={{ borderColor: "var(--color-border)" }}
        >
          <X className="w-4 h-4" />
        </button>

        <SahulatLogo size={34} />

        {doneUser ? (
          <div className="py-10 text-center space-y-2">
            <CheckCircle2 className="w-11 h-11 mx-auto" style={{ color: "var(--color-primary)" }} />
            <h3 className="text-lg font-extrabold">
              {mode === "login" ? "Welcome back!" : "Account created!"}
            </h3>
            <p className="text-xs" style={{ color: "var(--color-muted)" }}>
              Signed in as <strong className="capitalize">{doneUser.role}</strong>
            </p>
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-2 gap-1.5 p-1 rounded-xl my-4 border"
              style={{ borderColor: "var(--color-border)" }}
            >
              {["login", "signup"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    mode === m ? "btn-sahulat-primary" : ""
                  }`}
                >
                  {m === "signup" ? "Sign Up" : "Login"}
                </button>
              ))}
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {ROLES.map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRole(item.id);
                        setError("");
                        if (item.id !== "admin") setForm((p) => ({ ...p, inviteCode: "" }));
                      }}
                      className="p-2.5 rounded-2xl border text-left cursor-pointer transition-all"
                      style={{
                        borderColor: active ? "var(--color-primary)" : "var(--color-border)",
                        background: active ? "var(--color-surface-raised)" : "var(--color-surface)",
                      }}
                    >
                      <Icon className="w-4 h-4 mb-1" style={{ color: "var(--color-primary)" }} />
                      <div className="text-xs font-extrabold">{item.label}</div>
                      <div className="text-[10px]" style={{ color: "var(--color-muted)" }}>
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {error && (
              <div className="mb-3 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === "signup" && (
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={setField("name")}
                  className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
                />
              )}

              <input
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={setField("email")}
                className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
              />

              {mode === "signup" && !isAdmin && (
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    minLength={11}
                    maxLength={12}
                    placeholder="Phone"
                    value={form.phone}
                    onChange={handlePhoneChange}
                    className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Area"
                    required={role === "provider"}
                    value={form.area}
                    onChange={setField("area")}
                    className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
                  />
                </div>
              )}

              {mode === "signup" && role === "provider" && (
                <select
                  required
                  value={form.category}
                  onChange={setField("category")}
                  className="sahulat-input w-full px-3.5 py-2.5 rounded-xl border text-sm"
                >
                  <option value="">Select your service</option>
                  {BOOKABLE_SERVICES.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              )}

              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  placeholder="Password"
                  value={form.password}
                  onChange={setField("password")}
                  className="sahulat-input w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {mode === "signup" && isAdmin && (
                <div
                  className="p-3.5 rounded-2xl border space-y-1.5"
                  style={{
                    borderColor: "var(--color-primary)",
                    background: "var(--color-surface-raised)",
                  }}
                >
                  <label className="flex items-center gap-1.5 text-xs font-extrabold">
                    <KeyRound className="w-3.5 h-3.5" /> Admin Invite Code
                  </label>
                  <div className="relative">
                    <input
                      type={showCode ? "text" : "password"}
                      required
                      placeholder="Secret invite code"
                      value={form.inviteCode}
                      onChange={setField("inviteCode")}
                      className="sahulat-input w-full px-3 py-2 pr-10 rounded-xl border text-sm font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label="Toggle invite code visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 cursor-pointer"
                    >
                      {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-sahulat-primary w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
              >
                {loading ? "Submitting..." : mode === "login" ? "Login" : `Sign Up as ${role}`}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}