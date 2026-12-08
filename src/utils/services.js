export const SERVICES = [
  { key: "Home Services", label: "Home services", icon: "wrench", grad: "from-amber-400 to-orange-500", soft: "bg-amber-100 text-amber-800", blurb: "AC, plumbing, electrical and cleaning" },
  { key: "Health", label: "Health", icon: "heart", grad: "from-rose-400 to-pink-600", soft: "bg-rose-100 text-rose-700", blurb: "Doctor and lab appointments" },
  { key: "Bills", label: "Bills", icon: "bolt", grad: "from-sky-400 to-blue-600", soft: "bg-sky-100 text-sky-800", blurb: "Utility bills paid for you" },
  { key: "Tutoring", label: "Tutoring", icon: "book", grad: "from-violet-400 to-indigo-600", soft: "bg-violet-100 text-violet-800", blurb: "Home tutors for every class" },
];

export const serviceFor = (key) =>
  SERVICES.find((s) => s.key === key) || {
    key, label: key, icon: "sparkle", grad: "from-slate-400 to-slate-600", soft: "bg-slate-100 text-slate-700", blurb: "",
  };

export const AREAS = ["DHA", "Clifton", "Gulshan-e-Iqbal", "North Nazimabad", "Bahria Town"];

export const STATUS_ORDER = ["Requested", "Accepted", "On the way", "In Progress", "Completed"];

export const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join("") || "S";

// Values must match between provider profiles and customer bookings
export const BOOKABLE_SERVICES = [
  { id: "ac-repair", label: "AC Repair & Service" },
  { id: "electrical", label: "Electrical & UPS" },
  { id: "plumbing", label: "Plumbing" },
  { id: "deep-clean", label: "Deep Cleaning" },
  { id: "painting", label: "Painting" },
  { id: "warranty-care", label: "Home Appliances" },
];