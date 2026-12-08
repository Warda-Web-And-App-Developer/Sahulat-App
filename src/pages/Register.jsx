import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/client.js";
import { homeFor } from "../utils/roles.js";
import Icon from "../components/Icon.jsx";
import ServiceBadge from "../components/ServiceBadge.jsx";
import { SERVICES, AREAS } from "../utils/services.js";
import { btn, errorText, input, label } from "../utils/ui.js";

const ROLES = [
  { value: "customer", title: "I need services", desc: "Book and track services", icon: "user", grad: "from-amber-400 to-orange-500" },
  { value: "provider", title: "I provide services", desc: "Take jobs and earn", icon: "briefcase", grad: "from-brand to-emerald-500" },
];

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { isSubmitting } } = useForm({
    defaultValues: { role: "customer", area: "DHA", category: "Home Services" },
  });
  const role = watch("role");
  const [error, setError] = useState("");

  const onSubmit = async (values) => {
    setError("");
    try {
      const user = await signUp(values);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-6 mesh">
      <span className="animate-drift pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-gold/25 blur-3xl" aria-hidden="true" />
      <form onSubmit={handleSubmit(onSubmit)} className="animate-rise card relative w-full max-w-lg space-y-6 p-7 shadow-[0_30px_60px_-30px_rgba(10,77,60,0.4)]">
        <div>
          <h1 className="text-3xl font-bold">Create your account</h1>
          <p className="mt-1 text-slate-600">Choose how you will use Sahulat.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`card-lift cursor-pointer rounded-2xl border-2 p-4 transition duration-300 ${
                role === r.value
                  ? "border-brand bg-gradient-to-br from-brand-soft to-white shadow-glow"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <input type="radio" value={r.value} className="sr-only" {...register("role")} />
              <span className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${r.grad}`}>
                <Icon name={r.icon} className="h-5 w-5" />
              </span>
              <p className="mt-3 font-semibold">{r.title}</p>
              <p className="mt-1 text-xs text-slate-500">{r.desc}</p>
            </label>
          ))}
        </div>

        {error && <p className={errorText}>{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={label}>Full name</label>
            <input className={input} placeholder="Your name" {...register("name", { required: true })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Email</label>
            <input className={input} type="email" placeholder="you@example.com" {...register("email", { required: true })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label}>Password</label>
            <input className={input} type="password" placeholder="At least 8 characters" {...register("password", { required: true, minLength: 8 })} />
          </div>
          <div>
            <label className={label}>Area</label>
            <select className={input} {...register("area")}>
              {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          {role === "provider" && (
            <div className="animate-rise">
              <label className={label}>Service</label>
              <select className={input} {...register("category", { required: true })}>
                {SERVICES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>
          )}
        </div>

        {role === "provider" && (
          <div className="animate-rise flex items-center gap-3 rounded-xl bg-gradient-to-r from-brand-soft to-white p-3 text-sm text-slate-600 ring-1 ring-brand/20">
            <ServiceBadge category={watch("category")} size="h-9 w-9" />
            An admin will verify your account before requests appear.
          </div>
        )}

        <button className={`${btn} w-full py-3`} disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="font-semibold text-brand hover:underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
