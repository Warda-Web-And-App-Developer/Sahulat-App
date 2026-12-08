import React, { useRef } from "react";
import { ShieldCheck, Sparkles, Clock } from "lucide-react";

export default function HeroArt({ className = "" }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(
      x * 6
    ).toFixed(2)}deg) translateY(-4px)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <div className={`depth-scene h-full ${className}`}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="depth-card relative overflow-hidden rounded-3xl p-6 sm:p-7 border h-full transition-all duration-300"
        style={{
          borderColor: "var(--color-border)",
          background: "var(--gradient-primary)",
          boxShadow: "var(--shadow-elevated)",
        }}
      >
        <span
          className="animate-drift pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full blur-xl"
          style={{ backgroundColor: "rgba(223, 244, 247, 0.28)" }}
        />
        <span
          className="pointer-events-none absolute -bottom-14 -left-10 h-48 w-48 rounded-full blur-lg"
          style={{ backgroundColor: "rgba(24, 35, 58, 0.26)" }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 text-white h-full">
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold backdrop-blur-md"
              style={{
                backgroundColor: "rgba(24, 35, 58, 0.34)",
                border: "1px solid rgba(255, 255, 255, 0.25)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sahulat Dispatch</span>
            </span>

            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold backdrop-blur-md"
              style={{
                backgroundColor: "rgba(24, 35, 58, 0.34)",
                border: "1px solid rgba(255, 255, 255, 0.25)",
              }}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Live Updates</span>
            </span>
          </div>

          <div className="space-y-2">
            <p className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              Trusted local help, booked in seconds.
            </p>
            <p className="text-xs sm:text-sm opacity-90 max-w-md leading-relaxed">
              Connect with verified service providers, track booking progress step by step, and manage payments seamlessly.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div
              className="rounded-2xl p-3.5 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: "rgba(24, 35, 58, 0.32)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
              }}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Verified Pros</span>
              </div>
              <p className="mt-1 text-[11px] opacity-85">Reviewed profiles &amp; clear pricing</p>
            </div>

            <div
              className="rounded-2xl p-3.5 backdrop-blur-md transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                backgroundColor: "rgba(24, 35, 58, 0.32)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
              }}
            >
              <p className="text-xs font-bold">Real-Time Status</p>
              <p className="mt-1 text-[11px] opacity-85">Requested → Accepted → Completed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}