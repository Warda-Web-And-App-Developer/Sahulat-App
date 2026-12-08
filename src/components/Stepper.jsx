import React from "react";
import { Check } from "lucide-react";

const DEFAULT_STEPS = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];

export default function Stepper({ steps = DEFAULT_STEPS, currentStatus = "Requested" }) {
  if (currentStatus === "Cancelled") {
    return (
      <div
        className="rounded-2xl px-4 py-3 text-xs font-bold border"
        style={{
          backgroundColor: "rgba(244, 63, 94, 0.12)",
          borderColor: "rgba(244, 63, 94, 0.35)",
          color: "#fb7185",
        }}
      >
        This booking was cancelled.
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    steps.findIndex((s) => s.toLowerCase() === String(currentStatus).toLowerCase())
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2">
        {steps.map((label, index) => {
          const done = index < activeIndex;
          const current = index === activeIndex;

          return (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center text-center min-w-0">
                <div
                  className="grid h-8 w-8 place-items-center rounded-full text-xs font-extrabold transition-all duration-300"
                  style={
                    done || current
                      ? {
                          background: "var(--gradient-primary)",
                          color: "#ffffff",
                          boxShadow: current ? "0 0 0 4px rgba(0, 165, 200, 0.22)" : "none",
                        }
                      : {
                          backgroundColor: "var(--color-surface-raised)",
                          color: "var(--color-muted)",
                          border: "1px solid var(--color-border)",
                        }
                  }
                >
                  {done ? <Check className="h-4 w-4" /> : index + 1}
                </div>
                <span
                  className="mt-2 text-[11px] font-bold truncate max-w-[76px] sm:max-w-none transition-colors"
                  style={{
                    color: current || done ? "var(--color-text)" : "var(--color-muted)",
                  }}
                >
                  {label}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className="h-1 flex-1 rounded-full -mt-5 transition-all duration-300"
                  style={{
                    background:
                      index < activeIndex
                        ? "var(--gradient-primary)"
                        : "var(--color-surface-raised)",
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}