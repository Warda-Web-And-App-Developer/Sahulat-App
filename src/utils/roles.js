export const homeFor = (role) =>
  ({ customer: "/bookings", provider: "/jobs", admin: "/admin" }[role] || "/login");

export const navFor = (role) =>
  ({
    customer: [
      ["/bookings", "My bookings", "list"],
      ["/bookings/new", "Book a service", "plus"],
      ["/wallet", "Wallet", "wallet"],
    ],
    provider: [
      ["/bookings", "My jobs", "briefcase"],
      ["/jobs", "Open requests", "pin"],
      ["/provider/apply", "Verification", "shieldCheck"],
    ],
    admin: [
      ["/admin", "Overview", "chart"],
      ["/admin/providers", "Providers", "shield"],
      ["/bookings", "All bookings", "list"],
    ],
  }[role] || []);

export const BOOKING_STATUSES = ["Requested", "Accepted", "On the way", "In Progress", "Completed", "Cancelled"];

const TRANSITIONS = {
  Requested: ["Accepted", "Cancelled"],
  Accepted: ["On the way", "Cancelled"],
  "On the way": ["In Progress", "Cancelled"],
  "In Progress": ["Completed"],
  Completed: [],
  Cancelled: [],
};

const PROVIDER_STATUSES = ["Accepted", "On the way", "In Progress", "Completed"];

export function actionsFor(booking, user) {
  const next = TRANSITIONS[booking.status] || [];
  if (user.role === "admin") return next;
  if (user.role === "customer") return next.filter((s) => s === "Cancelled");
  if (user.role === "provider") {
    if (!booking.provider) return booking.status === "Requested" ? ["Accepted"] : [];
    return next.filter((s) => PROVIDER_STATUSES.includes(s));
  }
  return [];
}
