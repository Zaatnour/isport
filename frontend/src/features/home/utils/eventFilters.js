// Logique de filtrage des événements (sport / créneau / date / lieu).
// Déplacée depuis Home.jsx : elle sera réutilisée par la page Événements.

export const EMPTY_FILTERS = { sport: "", time: "", date: "", location: "" };

// French / alternative names -> sport names used by the filter
const SPORT_ALIASES = {
  course: "running",
  footing: "running",
  natation: "swimming",
  cyclisme: "cycling",
  basket: "basketball",
  volley: "volleyball",
  foot: "football",
};

function normalizeSport(sport) {
  const s = String(sport || "").trim().toLowerCase();
  return SPORT_ALIASES[s] || s;
}

// Accepts "2026-12-12" (ISO) or "12/12/2026" and returns "2026-12-12"
export function toIsoDate(date) {
  const d = String(date || "");
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10);
  const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

function getTimeSlot(time) {
  const hour = parseInt(String(time || "").slice(0, 2), 10);
  if (Number.isNaN(hour)) return "";
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

export function matchesFilters(e, f) {
  if (f.sport && normalizeSport(e.sport) !== normalizeSport(f.sport)) return false;
  if (f.time && getTimeSlot(e.time) !== f.time) return false;
  if (f.date && toIsoDate(e.date) !== f.date) return false;
  if (
    f.location &&
    !String(e.location || "").toLowerCase().includes(f.location.trim().toLowerCase())
  ) {
    return false;
  }
  return true;
}
