import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client.js";
import usePolling from "../hooks/usePolling.js";
import Icon from "../components/Icon.jsx";
import { btnOutline, errorText } from "../utils/ui.js";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/notifications");
      setItems(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  usePolling(load, 10000, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  const markAll = async () => {
    await api.patch("/notifications/read-all");
    load();
  };

  const unreadCount = items.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">Notifications</h1>
          <p className="mt-2 text-slate-600">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && <button className={btnOutline} onClick={markAll}>Mark all as read</button>}
      </div>

      {error && <p className={errorText}>{error}</p>}

      {items.length === 0 && (
        <div className="card animate-rise flex flex-col items-center bg-gradient-to-br from-white to-gold-soft/50 py-14 text-center">
          <span className="animate-float grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-gold to-amber-500 text-ink shadow-gold">
            <Icon name="bell" className="h-7 w-7" />
          </span>
          <p className="mt-5 font-display text-2xl font-bold">No notifications yet</p>
          <p className="mt-1 text-slate-600">Updates about your bookings will show up here.</p>
        </div>
      )}

      <div className="space-y-3">
        {items.map((n, i) => (
          <div
            key={n._id}
            className={`card card-lift animate-rise flex gap-4 ${n.read ? "opacity-70" : "ring-1 ring-gold/50 bg-gradient-to-r from-gold-soft/60 to-white"}`}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-slate-300" : "bg-gradient-to-br from-gold to-amber-500 animate-pulse"}`} />
            <div className="flex-1">
              <p className="font-medium">{n.message}</p>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span>{new Date(n.createdAt).toLocaleString()}</span>
                {n.booking && (
                  <Link to={`/bookings/${n.booking}`} className="font-semibold text-brand hover:underline">View booking</Link>
                )}
                {!n.read && (
                  <button onClick={() => markRead(n._id)} className="font-semibold text-brand hover:underline">Mark as read</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
