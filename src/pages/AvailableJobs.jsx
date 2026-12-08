import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import ServiceArt from "../components/ServiceArt.jsx";
import { serviceFor } from "../utils/services.js";
import { btn, btnOutline, errorText } from "../utils/ui.js";

export default function AvailableJobs() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");
  const [acceptingId, setAcceptingId] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = async () => {
    try {
      const { data } = await api.get("/bookings/available");
      if (!mountedRef.current) return;
      setJobs(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorMessage(err));
    }
  };

  usePolling(load, 10000, []);

  const accept = async (id) => {
    setError("");
    setAcceptingId(id);
    try {
      await api.patch(`/bookings/${id}/status`, { status: "Accepted" });
      await load();
    } catch (err) {
      if (mountedRef.current) {
        setError(errorMessage(err));
      }
    } finally {
      if (mountedRef.current) {
        setAcceptingId(null);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span
          className="text-xs font-extrabold uppercase tracking-[0.2em]"
          style={{ color: "var(--color-primary)" }}
        >
          Live Dispatch Queue
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight mt-1">Open requests</h1>
        <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--color-muted)" }}>
          New requests in your service and area. Accept one to get started.
        </p>
      </div>

      {error && <p className={errorText}>{error}</p>}

      {jobs.length === 0 && (
        <div
          className="glass-panel card animate-rise flex flex-col items-center py-14 px-6 text-center rounded-3xl"
          style={{ borderColor: "var(--color-border)" }}
        >
          <span
            className="animate-float grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Icon name="pin" className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-2xl font-bold">No open requests</p>
          <p className="mt-1 text-sm" style={{ color: "var(--color-muted)" }}>
            New bookings will appear here automatically.
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {jobs.map((j, i) => {
          const meta = serviceFor(j.category) || { label: j.category || "Service" };
          return (
            <article
              key={j._id}
              className="glass-panel card card-lift animate-rise rounded-3xl p-4 transition-all duration-300"
              style={{ animationDelay: `${i * 70}ms`, borderColor: "var(--color-border)" }}
            >
              <ServiceArt category={j.category} />
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-xl font-bold">{meta.label}</p>
                  <p
                    className="mt-1 flex items-center gap-1 text-sm"
                    style={{ color: "var(--color-muted)" }}
                  >
                    <Icon name="pin" className="h-3.5 w-3.5" /> {j.area}
                  </p>
                </div>
                <p
                  className="text-gradient-brand font-display text-2xl font-extrabold"
                  style={{ color: "var(--color-primary)" }}
                >
                  Rs {j.amount}
                </p>
              </div>
              <p className="mt-3 text-sm" style={{ color: "var(--color-muted)" }}>
                {j.trackingNumber}
              </p>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  className={btn}
                  disabled={acceptingId === j._id}
                  onClick={() => accept(j._id)}
                >
                  {acceptingId === j._id ? "Accepting..." : "Accept job"}
                </button>
                <Link to={`/bookings/${j._id}`} className={btnOutline}>
                  Details
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}