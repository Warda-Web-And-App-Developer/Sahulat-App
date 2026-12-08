import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { BOOKING_STATUSES } from "../utils/roles.js";
import { STATUS_ORDER, serviceFor } from "../utils/services.js";
import { errorText, input } from "../utils/ui.js";

const progressOf = (status) =>
  status === "Cancelled"
    ? 0
    : ((Math.max(0, STATUS_ORDER.indexOf(status)) + 1) / STATUS_ORDER.length) * 100;

export default function Bookings() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = async () => {
    try {
      const params = user?.role === "admin" && status ? { status } : {};
      const { data } = await api.get("/bookings", { params });
      if (!mountedRef.current) return;
      setItems(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorMessage(err));
    } finally {
      if (mountedRef.current) setLoaded(true);
    }
  };

  usePolling(load, 10000, [status, user?.role]);

  const queryText = search.trim().toLowerCase();
  const shown = items.filter((b) =>
    String(b.trackingNumber || "").toLowerCase().includes(queryText)
  );
  const title =
    user?.role === "provider"
      ? "My jobs"
      : user?.role === "admin"
        ? "All bookings"
        : "My bookings";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">{title}</h1>
          <p className="mt-2 text-slate-600">Live status for every booking appears here.</p>
        </div>
        {user?.role === "customer" && (
          <Link to="/bookings/new" className="btn">
            <Icon name="plus" className="h-4 w-4" /> New booking
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative w-full max-w-xs">
          <Icon
            name="list"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            className={`${input} pl-10`}
            placeholder="Tracking number, e.g. SH-2026-0001"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {user?.role === "admin" && (
          <select
            className={`${input} max-w-xs`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && <p className={errorText}>{error}</p>}

      {!loaded && (
        <div className="grid gap-5 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="card space-y-4">
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </div>
      )}

      {loaded && shown.length === 0 && (
        <div className="card animate-rise flex flex-col items-center bg-gradient-to-br from-white to-brand-soft/50 py-14 text-center">
          <span className="animate-float grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-brand to-emerald-500 text-white shadow-glow">
            <Icon name="list" className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-2xl font-bold">No bookings yet</p>
          <p className="mt-1 text-slate-600">
            Create your first booking and track its status here.
          </p>
          {user?.role === "customer" && (
            <Link to="/bookings/new" className="btn mt-6">
              Book a service
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {shown.map((b, i) => {
          const meta = serviceFor(b.category) || {
            label: b.category || "Service",
            grad: "from-brand to-emerald-500",
          };
          return (
            <Link
              key={b._id}
              to={`/bookings/${b._id}`}
              className="group card card-lift animate-rise overflow-hidden p-0"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${meta.grad}`} />
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <ServiceBadge category={b.category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-lg font-bold">{b.trackingNumber}</p>
                      <StatusBadge status={b.status} />
                    </div>
                    <p className="text-sm text-slate-600">
                      {meta.label} · {b.area}
                    </p>
                  </div>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand to-emerald-400 transition-all duration-700"
                    style={{ width: `${progressOf(b.status)}%` }}
                  />
                </div>
                <div className="mt-3 flex justify-between text-sm">
                  <span className="font-display text-base font-bold">Rs {b.amount}</span>
                  <span className="text-slate-500">
                    {b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ""}
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}