import Icon from "./Icon.jsx";
import { serviceFor } from "../utils/services.js";

export default function ServiceBadge({ category, size = "h-11 w-11" }) {
  const s = serviceFor(category);
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl text-white shadow-md transition-transform duration-300 group-hover:scale-105 ${size}`}
      style={{ background: "var(--gradient-primary)" }}
    >
      <Icon name={s.icon} className="h-5 w-5" />
    </span>
  );
}