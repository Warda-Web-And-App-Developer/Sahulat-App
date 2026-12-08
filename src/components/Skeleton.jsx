import React from "react";

export default function Skeleton({ count = 3, className = "" }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="glass-panel rounded-3xl p-5 border animate-pulse space-y-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="h-11 w-11 rounded-xl"
                style={{ backgroundColor: "var(--color-surface-raised)" }}
              />
              <div className="space-y-2">
                <div
                  className="h-3.5 w-28 rounded-full"
                  style={{ backgroundColor: "var(--color-surface-raised)" }}
                />
                <div
                  className="h-2.5 w-20 rounded-full"
                  style={{ backgroundColor: "var(--color-surface-raised)" }}
                />
              </div>
            </div>
            <div
              className="h-6 w-16 rounded-full"
              style={{ backgroundColor: "var(--color-surface-raised)" }}
            />
          </div>

          <div
            className="h-3 w-full rounded-full"
            style={{ backgroundColor: "var(--color-surface-raised)" }}
          />
          <div
            className="h-3 w-2/3 rounded-full"
            style={{ backgroundColor: "var(--color-surface-raised)" }}
          />

          <div className="pt-3 flex items-center justify-between">
            <div
              className="h-5 w-24 rounded-full"
              style={{ backgroundColor: "var(--color-surface-raised)" }}
            />
            <div
              className="h-9 w-24 rounded-xl"
              style={{ backgroundColor: "var(--color-surface-raised)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}