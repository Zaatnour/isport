import { toIsoDate } from "../utils/eventFilters";

// Appels backend (Spring Boot) propres à la page d'accueil, centralisés ici.
// Les fichiers partagés du projet ne sont pas modifiés.
//
// ⚠️ Contrat supposé (à ajuster ICI uniquement) :
//  GET  /api/profile/me                -> 200 si le token JWT est valide, 401 sinon (endpoint existant)
//  GET  /api/events/recent?limit=N     -> PUBLIC  [{ id, title }]
//  GET  /api/events/{id}               -> JWT     { id, title, date, time, location,
//                                                   remainingPlaces, maxPlaces, participating, status }
//  POST /api/participations/{id}/join  -> JWT     (endpoint existant)
//       erreurs : 409 / 400 / 410 avec { code } parmi
//       ALREADY_REGISTERED, EVENT_FULL, EVENT_CANCELLED, EVENT_PAST

const API_URL = import.meta.env.VITE_API_URL; // http://localhost:8080/api
const RECENT_LIMIT = 4;

// Lève une erreur avec error.status (code HTTP) et error.data (corps JSON du backend).
async function request(path, { auth = true, ...options } = {}) {
  const headers = { ...options.headers };
  const token = localStorage.getItem("token");
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const error = new Error("Request failed");
    error.status = response.status;
    error.data = await response.json().catch(() => null);
    throw error;
  }
  return response.json().catch(() => null);
}

// Vérifie auprès du backend que la session est valide
export function checkSession() {
  return request("/profile/me");
}

// Public : le token n'est pas envoyé (un token expiré ne doit pas casser la liste)
export async function getRecentEvents() {
  const list = await request(`/events/recent?limit=${RECENT_LIMIT}`, { auth: false });
  return (list || []).map((e) => ({ id: e.id, title: e.title ?? e.name }));
}

function startsInThePast(date, time) {
  const iso = toIsoDate(date);
  if (!iso) return false;
  const start = new Date(`${iso}T${String(time || "23:59").slice(0, 5)}`);
  return !Number.isNaN(start.getTime()) && start < new Date();
}

// Protégé : détails d'un événement
export async function getEventDetails(id) {
  const e = await request(`/events/${id}`);
  const max = e.maxPlaces ?? e.maxParticipants ?? null;
  const remaining =
    e.remainingPlaces ??
    e.availablePlaces ??
    (max !== null ? Math.max(0, max - (e.participantsCount ?? 0)) : null);

  return {
    id: e.id,
    title: e.title ?? e.name,
    time: String(e.time ?? "").slice(0, 5),
    location: e.location,
    remaining,
    max,
    participating: Boolean(e.participating ?? e.registered ?? e.alreadyJoined),
    cancelled: String(e.status ?? "").toUpperCase() === "CANCELLED",
    past: startsInThePast(e.date, e.time),
  };
}

// Protégé : participer à un événement
export function joinEvent(id) {
  return request(`/participations/${id}/join`, { method: "POST" });
}
