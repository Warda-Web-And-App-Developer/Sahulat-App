const TONE = {
  Requested:
    "bg-amber-100/90 text-amber-900 ring-amber-300/70 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/30",
  Accepted:
    "bg-[#DFF4F7] text-[#0077A3] ring-[#00A5C8]/40 dark:bg-[#405873]/45 dark:text-[#F3F7FB] dark:ring-[#748BA7]/40",
  "On the way":
    "bg-sky-100/90 text-sky-900 ring-sky-300/70 dark:bg-[#405873]/55 dark:text-[#F3F7FB] dark:ring-[#748BA7]/45",
  "In Progress":
    "bg-cyan-100/90 text-cyan-950 ring-cyan-300/70 dark:bg-[#405873]/60 dark:text-[#F3F7FB] dark:ring-[#748BA7]/50",
  Completed:
    "bg-emerald-100/90 text-emerald-900 ring-emerald-300/70 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-400/30",
  Cancelled:
    "bg-rose-100/90 text-rose-800 ring-rose-300/70 dark:bg-rose-500/15 dark:text-rose-200 dark:ring-rose-400/30",
};

export default function StatusBadge({ status }) {
  const active = status !== "Completed" && status !== "Cancelled";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 transition-colors duration-200 ${
        TONE[status] ||
        "bg-[#DFF4F7] text-[#0B2530] ring-[#0077A3]/25 dark:bg-[#18233A] dark:text-[#F3F7FB] dark:ring-[#748BA7]/30"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full bg-current ${active ? "animate-pulse" : ""}`}
      />
      {status}
    </span>
  );
}