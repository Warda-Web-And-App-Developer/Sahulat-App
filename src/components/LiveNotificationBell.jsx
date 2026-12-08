import React, { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import api, { API_URL } from "../api/client.js";

export default function LiveNotificationBell({ currentUser, onNewNotification }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const boxRef = useRef(null);
  const onNewRef = useRef(onNewNotification);
  onNewRef.current = onNewNotification;

  const unreadCount = items.filter((n) => !n.read).length;

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get("/notifications");
      if (Array.isArray(data)) {
        setItems(data);
      } else if (Array.isArray(data?.notifications)) {
        setItems(data.notifications);
      }
    } catch {
      // Keep current list on transient polling/network errors
    }
  };

  useEffect(() => {
    if (!currentUser) return;
    fetchNotifications();
    // Backup for hosts such as Vercel that cannot keep a live stream open
    const poll = setInterval(fetchNotifications, 20000);

    const token =
      localStorage.getItem("sahulat-token") || localStorage.getItem("sahulat_token") || "";
    if (!token || typeof EventSource === "undefined") return () => clearInterval(poll);

    const es = new EventSource(`${API_URL}/notifications/stream?token=${encodeURIComponent(token)}`);

    const handleIncoming = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        const doc = parsed?.notification || parsed;
        if (!doc || !doc.message) return;

        onNewRef.current?.();
        setItems((prev) => {
          const exists = doc._id && prev.some((item) => item._id === doc._id);
          if (exists) return prev;
          return [
            {
              _id: doc._id || `${Date.now()}-${Math.random()}`,
              title: doc.title || "Sahulat Update",
              message: doc.message,
              read: Boolean(doc.read),
              createdAt: doc.createdAt || new Date().toISOString(),
            },
            ...prev,
          ].slice(0, 30);
        });
      } catch {
        // Ignore non-JSON ping/comment events
      }
    };

    es.onmessage = handleIncoming;
    es.addEventListener("notification", handleIncoming);

    es.onerror = () => {
      if (es.readyState === EventSource.CLOSED) {
        es.close();
      }
    };

    return () => {
      clearInterval(poll);
      es.removeEventListener("notification", handleIncoming);
      es.close();
    };
  }, [currentUser?._id]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const markAllRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // Ignore error
    }
  };

  const markOneRead = async (id) => {
    if (!id) return;
    setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // Ignore error
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        className="relative grid h-9 w-9 place-items-center rounded-xl border transition cursor-pointer"
        style={{
          backgroundColor: "var(--color-surface-raised)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            className="absolute -right-1 -top-1 grid h-4 min-w-[16px] px-1 place-items-center rounded-full text-[10px] font-extrabold text-white"
            style={{ background: "var(--gradient-primary)" }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="glass-panel absolute right-0 mt-2 w-80 rounded-3xl border p-4 shadow-2xl z-50"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: "var(--color-border)" }}>
            <h3 className="font-display text-sm font-extrabold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                style={{ color: "var(--color-primary)" }}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="mt-2 max-h-72 overflow-y-auto space-y-2 pr-1">
            {items.length === 0 ? (
              <p className="py-6 text-center text-xs" style={{ color: "var(--color-muted)" }}>
                No notifications yet.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => markOneRead(item._id)}
                  className="w-full text-left rounded-2xl p-3 transition cursor-pointer border"
                  style={{
                    backgroundColor: item.read
                      ? "transparent"
                      : "var(--color-surface-raised)",
                    borderColor: item.read ? "transparent" : "var(--color-border)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-extrabold">{item.title || "Update"}</p>
                    {!item.read && (
                      <span
                        className="mt-1 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--color-primary)" }}
                      />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--color-muted)" }}>
                    {item.message}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}