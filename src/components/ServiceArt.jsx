import Icon from "./Icon.jsx";
import { serviceFor } from "../utils/services.js";

// Illustrated header for service cards: gradient scene with floating shapes
export default function ServiceArt({ category }) {
  const s = serviceFor(category);
  return (
    <div
      className="relative h-36 w-full overflow-hidden rounded-2xl transition-transform duration-300"
      style={{ background: "var(--gradient-primary)" }}
    >
      <span
        className="absolute -left-8 -top-8 h-28 w-28 rounded-full blur-[2px] animate-drift"
        style={{ backgroundColor: "rgba(223, 244, 247, 0.24)" }}
      />
      <span
        className="absolute -bottom-10 right-4 h-36 w-36 rounded-full"
        style={{ backgroundColor: "rgba(255, 255, 255, 0.14)" }}
      />
      <span
        className="absolute right-10 top-5 h-9 w-9 rotate-12 rounded-xl"
        style={{ backgroundColor: "rgba(255, 255, 255, 0.22)" }}
      />
      <span
        className="absolute bottom-5 left-8 h-3 w-16 rounded-full"
        style={{ backgroundColor: "rgba(255, 255, 255, 0.32)" }}
      />
      <div className="absolute inset-0 grid place-items-center">
        <span
          className="animate-float grid h-16 w-16 place-items-center rounded-2xl text-white shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: "rgba(24, 35, 58, 0.28)",
            border: "1px solid rgba(255, 255, 255, 0.28)",
          }}
        >
          <Icon name={s.icon} className="h-8 w-8" />
        </span>
      </div>
    </div>
  );
}