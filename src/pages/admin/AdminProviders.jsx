import { useEffect, useState } from "react";
import api, { errorMessage } from "../../api/client.js";
import ServiceBadge from "../../components/ServiceBadge.jsx";
import Icon from "../../components/Icon.jsx";
import Skeleton from "../../components/Skeleton.jsx";
import { initials } from "../../utils/services.js";
import { btn, btnOutline, errorText } from "../../utils/ui.js";

const FILTERS = [
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

const STRIP = {
  pending: "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
  verified: "var(--gradient-primary)",
  rejected: "linear-gradient(90deg, #ef4444 0%, #f43f5e 100%)",
};

export default function AdminProviders() {
  const [status, setStatus] = useState("pending");
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const params = status ? { status } : {};
      const { data } = await api.get("/admin/providers", { params });
      setItems(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoaded(true);
    }
  };

  useEffect(() => {
    setLoaded(false);
    load();
  }, [status]);

  const act = async (id, action) => {
    let reason;
    if (action === "reject") {
      reason = window.prompt("Reason for rejection?", "Documents not clear");
      if (reason === null) return;
    }
    try {
      await api.patch(`/admin/providers/${id}/verify`, { action, reason });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="space-y-8 depth-scene animate-rise">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Providers</h1>
          <p className="mt-2 text-sm" style={{ color: "var(--color-muted)" }}>
            Review documents, then verify or reject.
          </p>
        </div>
        <div
          className="glass-panel flex flex-wrap gap-1.5 rounded-full p-1 border"
          style={{ borderColor: "var(--color-border)" }}
        >
          {FILTERS.map((f) => {
            const active = status === f.value;
            return (
              <button
                key={f.label}
                type="button"
                onClick={() => setStatus(f.value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  active ? "btn-sahulat-primary text-white" : ""
                }`}
                style={!active ? { color: "var(--color-text)" } : undefined}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className={errorText}>{error}</p>}

      {!loaded && <Skeleton count={2} className="md:grid-cols-2" />}

      {loaded && items.length === 0 && (
        <div className="glass-panel sahulat-card-3d rounded-3xl animate-rise py-14 text-center">
          <p className="font-display text-xl font-bold">No providers here</p>
          <p className="mt-1 text-sm" style={{ color: "var(--color-muted)" }}>
            Nobody matches this filter right now.
          </p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {items.map((p, i) => (
          <article
            key={p._id}
            className="glass-panel sahulat-card-3d animate-rise rounded-3xl overflow-hidden p-0 border"
            style={{
              animationDelay: `${i * 60}ms`,
              borderColor: "var(--color-border)",
            }}
          >
            <div
              className="h-1.5 w-full"
              style={{
                background:
                  STRIP[p.verificationStatus] || "var(--color-surface-raised)",
              }}
            />
            <div className="space-y-4 p-5">
              <div className="flex items-center gap-4">
                <span
                  className="grid h-12 w-12 place-items-center rounded-full text-sm font-bold text-white shadow-md"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  {initials(p.user?.name)}
                </span>
                <div className="flex-1">
                  <p className="font-display text-lg font-bold">{p.user?.name}</p>
                  <p className="text-sm" style={{ color: "var(--color-muted)" }}>
                    {p.user?.email}
                  </p>
                </div>
                <span
                  className="text-xs font-semibold capitalize"
                  style={{ color: "var(--color-muted)" }}
                >
                  {p.verificationStatus}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm">
                <ServiceBadge category={p.category} size="h-8 w-8" />
                <span className="font-medium">{p.category}</span>
                <span
                  className="flex items-center gap-1"
                  style={{ color: "var(--color-muted)" }}
                >
                  <Icon name="pin" className="h-3.5 w-3.5" /> {p.areas.join(", ")}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {p.documents.map((d, idx) => (
                  <a
                    key={idx}
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full px-3 py-1.5 text-sm font-medium border transition-all duration-200 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: "var(--color-surface-raised)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-secondary)",
                    }}
                  >
                    {d.docType} {idx + 1}
                  </a>
                ))}
                {p.documents.length === 0 && (
                  <span className="text-sm" style={{ color: "var(--color-muted)" }}>
                    No documents
                  </span>
                )}
              </div>

              {p.verificationStatus === "pending" && (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    className={`${btn} btn-sahulat-primary cursor-pointer`}
                    onClick={() => act(p._id, "verify")}
                  >
                    Verify
                  </button>
                  <button
                    type="button"
                    className={`${btnOutline} cursor-pointer`}
                    onClick={() => act(p._id, "reject")}
                  >
                    Reject
                  </button>
                </div>
              )}
              {p.verificationStatus === "verified" && (
                <button
                  type="button"
                  className={`${btnOutline} cursor-pointer`}
                  onClick={() => act(p._id, "reject")}
                >
                  Remove verification
                </button>
              )}
              {p.verificationStatus === "rejected" && (
                <button
                  type="button"
                  className={`${btn} btn-sahulat-primary cursor-pointer`}
                  onClick={() => act(p._id, "verify")}
                >
                  Verify
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}