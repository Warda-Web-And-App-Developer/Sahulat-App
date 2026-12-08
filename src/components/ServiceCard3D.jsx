import React, { useRef } from "react";
import { ArrowUpRight, Star } from "lucide-react";

export default function ServiceCard3D({ service, onBook }) {
  const cardRef = useRef(null);
  const Icon = service.icon;

  const handleMouseMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1100px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(
      x * 10
    ).toFixed(2)}deg) translateY(-6px) translateZ(8px)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform =
      "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) translateZ(0px)";
  };

  return (
    <div className="depth-scene h-full">
      <article
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="glass-panel depth-card h-full rounded-3xl p-6 flex flex-col justify-between cursor-pointer group transition-all duration-300"
        style={{ borderColor: "var(--color-border)" }}
        onClick={() => onBook(service)}
      >
        <div>
          <div className="flex items-start justify-between gap-4 mb-5">
            <div
              className="w-13 h-13 rounded-2xl flex items-center justify-center text-white shadow-lg depth-layer-pop transition-transform duration-300 group-hover:scale-110"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Icon className="w-6 h-6" />
            </div>

            <span
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
              style={{
                backgroundColor: "var(--color-surface-raised)",
                color: "var(--color-primary)",
              }}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {service.rating}
            </span>
          </div>

          <h3 className="text-lg font-extrabold tracking-tight mb-2">{service.title}</h3>
          <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--color-muted)" }}>
            {service.description}
          </p>
        </div>

        <div
          className="pt-4 border-t flex items-center justify-between"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div>
            <span
              className="text-[11px] uppercase tracking-wider font-semibold block"
              style={{ color: "var(--color-muted)" }}
            >
              Starting at
            </span>
            <span className="text-base font-extrabold">PKR {service.price}</span>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 group-hover:translate-x-0.5 cursor-pointer"
            style={{
              backgroundColor: "var(--color-surface-raised)",
              color: "var(--color-text)",
            }}
          >
            <span>Book</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </article>
    </div>
  );
}