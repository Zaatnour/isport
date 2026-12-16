import { apiFetch } from "../../../shared/api/apiClient";

// Chaque événement : { id, title, sport, date, time, location, description }

// GET /api/participations/me : événements auxquels l'utilisateur est inscrit
export function getMyParticipations() {
  return apiFetch("/participations/me");
}

// GET /api/participations/discover : événements auxquels il ne participe pas encore
export function getDiscoverEvents() {
  return apiFetch("/participations/discover");
}

// POST /api/participations/{eventId}/join
export function joinEvent(eventId) {
  return apiFetch(`/participations/${eventId}/join`, { method: "POST" });
}

// POST /api/participations/{eventId}/leave (contrat supposé, symétrique de /join)
export function leaveEvent(eventId) {
  return apiFetch(`/participations/${eventId}/leave`, { method: "POST" });
}
