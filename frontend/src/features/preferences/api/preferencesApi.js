import { apiFetch } from "../../../shared/api/apiClient";

// Contrat supposé avec le backend (à confirmer) :
//   GET /api/preferences/favorite-sports        -> ["Football", ...] ou { sports: [...] }
//   PUT /api/preferences/favorite-sports { sports: [...] }
function normalizeSports(result) {
  const list = Array.isArray(result) ? result : (result && (result.sports || result.favoriteSports)) || [];
  return list.map((s) => (typeof s === "string" ? s : s.name)).filter(Boolean);
}

export function getFavoriteSports() {
  return apiFetch("/preferences/favorite-sports").then(normalizeSports);
}

export function saveFavoriteSports(sports) {
  return apiFetch("/preferences/favorite-sports", { method: "PUT", body: JSON.stringify({ sports }) });
}
