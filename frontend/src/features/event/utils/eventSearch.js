import { toIsoDate } from "../../home/utils/eventFilters";

// Filtres de la page Événements : tous les champs du formulaire d'organisation, sauf le détail.
export const EMPTY_EVENT_FILTERS = {
  title: "",
  sport: "",
  date: "",
  time: "",
  location: "",
  maxParticipants: "",
};

function contains(value, search) {
  return String(value || "").toLowerCase().includes(search.trim().toLowerCase());
}

// Plusieurs critères peuvent être combinés ; un critère vide est ignoré.
export function matchesEventFilters(e, f) {
  if (f.title && !contains(e.title, f.title)) return false;
  if (f.sport && String(e.sport).toLowerCase() !== f.sport.toLowerCase()) return false;
  if (f.date && toIsoDate(e.date) !== f.date) return false;
  if (f.time && !(e.time && e.time >= f.time)) return false; // à partir de cette heure
  if (f.location && !contains(e.location, f.location)) return false;
  if (f.maxParticipants && !(e.max !== null && e.max >= Number(f.maxParticipants))) return false; // au moins N places
  return true;
}

export function isFavoriteSport(sport, favoriteSports) {
  return favoriteSports.some((s) => s.toLowerCase() === String(sport).toLowerCase());
}
