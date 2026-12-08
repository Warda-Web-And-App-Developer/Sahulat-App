import React from "react";
import { MapPin, Wrench, Sparkles, ShieldCheck, Layers } from "lucide-react";

const ICONS = {
  pin: MapPin,
  wrench: Wrench,
  sparkles: Sparkles,
  shield: ShieldCheck,
};

export default function Icon({ name, className = "h-5 w-5" }) {
  const Cmp = ICONS[name] || Layers;
  return (
    <span
      className="inline-flex items-center justify-center rounded-xl p-1.5 transition-transform duration-200"
      style={{
        backgroundColor: "var(--color-surface-raised)",
        color: "var(--color-secondary)",
      }}
    >
      <Cmp className={className} />
    </span>
  );
}