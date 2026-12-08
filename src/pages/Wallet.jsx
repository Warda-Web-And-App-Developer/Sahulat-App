import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import api, { errorMessage } from "../api/client.js";
import Icon from "../components/Icon.jsx";
import CountUp from "../components/CountUp.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { btn, card, errorText, input, label } from "../utils/ui.js";

export default function Wallet() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { register, handleSubmit, reset, setValue, formState: { isSubmitting } } = useForm();
  const topupKey = useRef(null);

  const load = () =>
    api.get("/wallet").then((r) => setBalance(r.data.balance)).catch((e) => setError(errorMessage(e)));

  useEffect(() => { load(); }, []);

  const onTopUp = async (v) => {
    setError("");
    setMessage("");
    topupKey.current = topupKey.current || crypto.randomUUID();
    try {
      const { data } = await api.post(
        "/wallet/topup",
        { amount: Number(v.amount) },
        { headers: { "Idempotency-Key": topupKey.current } }
      );
      topupKey.current = null;
      setMessage(data.replayed ? "This top-up was already processed." : "Money added to your wallet.");
      reset();
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <section className="animate-rise group relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-emerald-600 to-brand-deep p-7 text-white shadow-[0_30px_60px_-24px_rgba(10,77,60,0.75)] transition duration-500 hover:-translate-y-1">
        <span className="animate-drift absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold/35 blur-2xl" aria-hidden="true" />
        <span className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
        <div className="relative flex items-center justify-between">
          <span className="font-display text-lg font-bold">Sahulat Wallet</span>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/20 backdrop-blur transition group-hover:rotate-12">
            <Icon name="wallet" className="h-6 w-6 text-gold" />
          </span>
        </div>
        <p className="relative mt-12 text-sm text-white/75">Available balance</p>
        <p className="relative font-display text-5xl font-extrabold">
          Rs <CountUp value={balance ?? 0} />
        </p>
        <p className="relative mt-10 text-sm text-white/85">{user.name}</p>
        <p className="relative mt-1 text-xs text-white/60">Simulated balance, not real money</p>
      </section>

      <form onSubmit={handleSubmit(onTopUp)} className={`${card} animate-rise space-y-5`} style={{ animationDelay: "120ms" }}>
        <div>
          <h2 className="text-2xl font-bold">Add money</h2>
          <p className="mt-1 text-sm text-slate-600">You need a wallet balance to pay for bookings.</p>
        </div>
        {error && <p className={errorText}>{error}</p>}
        {message && (
          <p className="animate-rise rounded-xl bg-gradient-to-r from-brand-soft to-emerald-50 px-3.5 py-2.5 text-sm font-medium text-brand-deep ring-1 ring-brand/20">
            {message}
          </p>
        )}
        <div>
          <label className={label}>Amount (Rs)</label>
          <input className={input} type="number" min="1" placeholder="e.g. 5000" {...register("amount", { required: true, min: 1 })} />
          <div className="mt-3 flex flex-wrap gap-2">
            {[1000, 2000, 5000].map((v) => (
              <button type="button" key={v} className="chip" onClick={() => setValue("amount", v)}>
                Rs {v}
              </button>
            ))}
          </div>
        </div>
        <button className={`${btn} w-full py-3`} disabled={isSubmitting}>Top up</button>
      </form>
    </div>
  );
}
