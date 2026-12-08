import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Stepper from "../components/Stepper.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { actionsFor } from "../utils/roles.js";
import { serviceFor } from "../utils/services.js";
import { btn, btnOutline, btnGold, errorText } from "../utils/ui.js";

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const mountedRef = useRef(true);
  // Same key is reused on retry, so the backend never charges twice
  const payKey = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = async () => {
    if (!id) return;
    try {
      const { data } = await api.get(`/bookings/${id}`);
      if (!mountedRef.current) return;
      setBooking(data);
      setError("");
    } catch (err) {
      if (!mountedRef.current) return;
      setError(errorMessage(err));
    }
  };

  usePolling(load, 5000, [id]);

  useEffect(() => {
    if (booking?.paid && id) {
      api
        .get(`/bookings/${id}/receipt`)
        .then((r) => {
          if (mountedRef.current) setReceipt(r.data);
        })
        .catch(() => {});
    }
  }, [booking?.paid, id]);

  const changeStatus = async (status) => {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/bookings/${id}/status`, { status });
      await load();
    } catch (err) {
      if (mountedRef.current) setError(errorMessage(err));
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  const pay = async () => {
    setBusy(true);
    setError("");
    if (!payKey.current) {
      payKey.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `pay-${id}-${Date.now()}`;
    }
    try {
      await api.post(
        `/wallet/pay/${id}`,
        {},
        { headers: { "Idempotency-Key": payKey.current } }
      );
      payKey.current = null;
      await load();
    } catch (err) {
      if (mountedRef.current) setError(errorMessage(err));
    } finally {
      if (mountedRef.current) setBusy(false);
    }
  };

  if (!booking) {
    return (
      <div className="space-y-4">
        {error ? (
          <p className={errorText}>{error}</p>
        ) : (
          <Skeleton className="h-64 w-full" />
        )}
      </div>
    );
  }

  const service = serviceFor(booking.category) || {
    label: booking.category || "Service",
    icon: "list",
    grad: "from-brand to-emerald-600",
  };
  const actions = actionsFor(booking, user) || [];
  const canPay =
    user?.role === "customer" && !booking.paid && booking.status !== "Cancelled";
  const history = Array.isArray(booking.statusHistory) ? booking.statusHistory : [];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-6">
        <section className="card overflow-hidden p-0">
          <div className={`relative bg-gradient-to-br p-6 text-white ${service.grad}`}>
            <span
              className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15"
              aria-hidden="true"
            />
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/25 backdrop-blur">
                  <Icon name={service.icon} className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-sm text-white/85">
                    {service.label} · {booking.area}
                  </p>
                  <h1 className="font-display text-2xl font-bold">{booking.trackingNumber}</h1>
                </div>
              </div>
              <StatusBadge status={booking.status} />
            </div>
          </div>

          <div className="p-6">
            <div className="mt-2">
              <Stepper status={booking.status} />
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-4 rounded-2xl bg-gradient-to-br from-paper to-white p-5 text-sm ring-1 ring-slate-200/70">
              <div>
                <dt className="text-slate-500">Amount</dt>
                <dd className="font-display text-xl font-bold">Rs {booking.amount}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Payment</dt>
                <dd className={`font-semibold ${booking.paid ? "text-brand" : "text-amber-700"}`}>
                  {booking.paid ? "Paid" : "Pending"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Address</dt>
                <dd className="font-medium">{booking.address || "Not added"}</dd>
              </div>
            </dl>
          </div>
        </section>

        {actions.length > 0 && (
          <section className="card flex flex-wrap gap-3">
            {actions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={busy}
                onClick={() => changeStatus(s)}
                className={s === "Cancelled" ? btnOutline : btn}
              >
                {s === "Accepted" && user?.role === "provider"
                  ? "Accept job"
                  : `Mark as ${s}`}
              </button>
            ))}
          </section>
        )}

        <section className="card">
          <h2 className="text-xl font-bold">History</h2>
          <ol className="mt-5 space-y-6 border-l-2 border-brand/20 pl-6">
            {history.map((h, i) => (
              <li
                key={i}
                className="animate-rise relative"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <span className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full bg-gradient-to-br from-brand to-emerald-400 ring-4 ring-white" />
                <p className="font-semibold">{h.status}</p>
                <p className="text-sm text-slate-500">
                  {h.at ? new Date(h.at).toLocaleString() : ""}
                  {h.note && ` · ${h.note}`}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="space-y-6">
        {error && <p className={errorText}>{error}</p>}

        {canPay && (
          <section className="animate-rise relative overflow-hidden rounded-2xl bg-gradient-to-br from-gold-soft via-white to-amber-100 p-6 shadow-gold ring-1 ring-gold/40">
            <span
              className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gold/30"
              aria-hidden="true"
            />
            <h2 className="relative text-xl font-bold">Pay for this booking</h2>
            <p className="relative mt-1 text-sm text-slate-600">
              Rs {booking.amount} will be deducted from your Sahulat wallet.
            </p>
            <button
              type="button"
              className={`${btnGold} relative mt-5 w-full py-3`}
              disabled={busy}
              onClick={pay}
            >
              <Icon name="wallet" className="h-4 w-4" /> Pay Rs {booking.amount}
            </button>
            <Link
              to="/wallet"
              className="relative mt-3 block text-center text-sm font-semibold text-brand hover:underline"
            >
              Add money to wallet
            </Link>
          </section>
        )}

        {receipt && (
          <section className="animate-rise rounded-2xl border-2 border-dashed border-brand/40 bg-gradient-to-br from-white to-brand-soft/60 p-6">
            <div className="flex items-center gap-2 text-brand">
              <span className="animate-pulse-ring grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand to-emerald-500 text-white">
                <Icon name="check" className="h-4 w-4" />
              </span>
              <h2 className="font-display text-xl font-bold">Receipt</h2>
            </div>
            <p className="mt-4 text-gradient font-display text-4xl font-extrabold">
              Rs {receipt.amount}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {receipt.paidAt
                ? `Paid on ${new Date(receipt.paidAt).toLocaleString()}`
                : "Paid"}
            </p>
            <p className="mt-4 text-sm text-slate-500">
              {receipt.trackingNumber} · {receipt.category}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}