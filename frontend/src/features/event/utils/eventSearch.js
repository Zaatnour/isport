import { toIsoDate } from "../../home/utils/eventFilters";

// Filtres de la page Événements : sport, date et disponibilité des places.
export const EMPTY_EVENT_FILTERS = {
  sport: "",
  date: "",
  availability: "", // "" = tous, "available" = places disponibles, "full" = complet
};

// Plusieurs critères peuvent être combinés ; un critère vide est ignoré.
export function matchesEventFilters(e, f) {
  if (f.sport && String(e.sport).toLowerCase() !== f.sport.toLowerCase()) return false;
  if (f.date && toIsoDate(e.date) !== f.date) return false;
  if (f.availability === "available" && e.remaining === 0) return false;
  if (f.availability === "full" && e.remaining !== 0) return false;
  return true;
}

export function isFavoriteSport(sport, favoriteSports) {
  return favoriteSports.some((s) => s.toLowerCase() === String(sport).toLowerCase());
}
