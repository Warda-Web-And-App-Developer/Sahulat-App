import { useEffect, useRef } from "react";

// Runs fn now and then every `ms` milliseconds (used instead of Socket.IO)
export default function usePolling(fn, ms = 5000, deps = []) {
  const saved = useRef(fn);
  const inFlight = useRef(false);
  saved.current = fn;

  useEffect(() => {
    let active = true;

    const tick = async () => {
      if (!active || inFlight.current) return;
      if (typeof document !== "undefined" && document.hidden) return;

      inFlight.current = true;
      try {
        await saved.current();
      } finally {
        inFlight.current = false;
      }
    };

    tick();
    const id = setInterval(tick, ms);

    return () => {
      active = false;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

