import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import ServiceArt from "../components/ServiceArt.jsx";
import HeroArt from "../components/HeroArt.jsx";
import Stepper from "../components/Stepper.jsx";
import CountUp from "../components/CountUp.jsx";
import { SERVICES, AREAS } from "../utils/services.js";

const FEATURES = [
  { icon: "shieldCheck", title: "Verified providers", text: "Every provider uploads documents and is checked by an admin before taking jobs.", grad: "from-brand to-emerald-500" },
  { icon: "wallet", title: "Wallet payments", text: "Top up once and pay for any booking in a single tap. No cash handling.", grad: "from-gold to-amber-500" },
  { icon: "pin", title: "Matched by area", text: "Requests reach verified providers in your service and your area.", grad: "from-sky-400 to-blue-600" },
];

export default function Landing() {
  const stats = [
    { value: SERVICES.length, label: "Service categories" },
    { value: AREAS.length, label: "Areas covered" },
    { value: 5, label: "Live tracking stages" },
  ];

  return (
    <div className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <span className="font-display text-2xl font-extrabold text-brand-deep">Sahulat</span>
        <div className="flex gap-2">
          <Link to="/login" className="btn-ghost">Log in</Link>
          <Link to="/register" className="btn">Get started</Link>
        </div>
      </header>

      <section className="relative mesh">
        <span className="animate-drift pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-gold/25 blur-3xl" aria-hidden="true" />
        <span className="animate-drift pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 lg:grid-cols-2">
          <div className="animate-rise">
            <div className="flex flex-wrap gap-2">
              {["Live tracking", "Wallet payments", "Verified providers"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-sm font-medium text-brand-deep shadow-sm">
                  <Icon name="check" className="h-3.5 w-3.5" /> {t}
                </span>
              ))}
            </div>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] md:text-6xl">
              Everyday services,{" "}
              <span className="text-gradient animate-gradient">one booking away.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-slate-600">
              Home services, health appointments, bills and tutoring. Pay from your Sahulat
              wallet and follow every step, live.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn px-6 py-3 text-base">
                Book a service <Icon name="arrow" className="h-4 w-4" />
              </Link>
              <Link to="/register" className="btn-ghost px-6 py-3 text-base">Offer your services</Link>
            </div>
          </div>

          <div className="animate-rise" style={{ animationDelay: "120ms" }}>
            <HeroArt />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4">
        <div className="grid gap-4 rounded-3xl bg-white/80 p-6 shadow-[0_12px_40px_-20px_rgba(10,77,60,0.3)] backdrop-blur sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-4xl font-extrabold text-brand-deep">
                <CountUp value={s.value} />
              </p>
              <p className="mt-1 text-sm text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-24">
        <div className="max-w-xl">
          <h2 className="text-4xl font-extrabold">Everything in one app</h2>
          <p className="mt-3 text-slate-600">Pick a service. A verified provider in your area can accept it within minutes.</p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Link
              key={s.key}
              to="/register"
              className="group card card-lift animate-rise flex flex-col gap-4 p-4"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <ServiceArt category={s.key} />
              <div>
                <p className="font-display text-xl font-bold">{s.label}</p>
                <p className="mt-1 text-sm text-slate-600">{s.blurb}</p>
              </div>
              <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-brand transition group-hover:gap-2">
                Book now <Icon name="arrow" className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-24 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <h2 className="text-4xl font-extrabold">Every booking, step by step</h2>
          <p className="mt-3 max-w-md text-slate-600">
            From the request to the final receipt, you always know where your booking stands.
          </p>
          <div className="mt-10 grid gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="card card-lift flex gap-4">
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-md ${f.grad}`}>
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold">{f.title}</p>
                  <p className="text-sm text-slate-600">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <span className="animate-drift pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-gold/30 blur-2xl" aria-hidden="true" />
          <div className="card relative p-8 shadow-[0_30px_60px_-30px_rgba(10,77,60,0.45)]">
            <p className="font-display text-lg font-bold">Booking SH-2026-0001</p>
            <p className="text-sm text-slate-500">AC servicing · DHA</p>
            <div className="mt-10">
              <Stepper status="In Progress" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand via-emerald-600 to-brand-deep p-10 text-white animate-gradient md:p-14">
          <span className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/30 blur-2xl" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-4xl font-extrabold">Ready when you are.</h2>
              <p className="mt-2 max-w-md text-white/85">Create a free account and book your first service in under two minutes.</p>
            </div>
            <Link to="/register" className="btn-gold px-7 py-3 text-base">
              Create free account <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 py-8 text-center text-sm text-slate-500">
        Sahulat. Everyday services, made simple.
      </footer>
    </div>
  );
}
