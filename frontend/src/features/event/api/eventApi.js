import { apiFetch } from "../../../shared/api/apiClient";
import { toIsoDate } from "../../home/utils/eventFilters";

// ---------------------------------------------------------------------------
// Contrat supposé avec le backend (à confirmer, voir le compte rendu) :
//   GET   /api/events              -> liste des événements (tableau, ou { content: [...] })
//   GET   /api/events/{id}         -> détail (+ description, organizer, participants, isOrganizer, participating)
//   POST  /api/events              -> création (token JWT obligatoire : le créateur vient du token)
//   PATCH /api/events/{id}/cancel  -> annulation (organisateur uniquement)
// Champs lus (plusieurs noms acceptés) : id, title|name, sport, date, time, location,
// latitude, longitude, maxParticipants, remainingPlaces, status, organizer{username},
// isOrganizer, participating, participants[{id, username}].
// ---------------------------------------------------------------------------

function startsAtOf(date, time) {
  const iso = toIsoDate(date);
  return iso ? `${iso}T${time || "00:00"}` : "";
}

export function normalizeEvent(raw) {
  const e = raw || {};
  const participants = Array.isArray(e.participants)
    ? e.participants.map((p) =>
        typeof p === "string" ? { id: p, username: p } : { id: p.id, username: p.username || p.name || "" }
      )
    : [];

  const max = e.maxParticipants ?? e.maxPlaces ?? null;
  const taken = e.participantsCount ?? e.activeParticipants ?? (participants.length || null);
  let remaining = e.remainingPlaces ?? e.remainingSeats ?? e.availablePlaces ?? null;
  if (remaining === null && max !== null && taken !== null) remaining = Math.max(0, max - taken);

  const organizer = e.organizer && typeof e.organizer === "object" ? e.organizer : null;
  const time = String(e.time ?? "").slice(0, 5);
  const startsAt = startsAtOf(e.date, time);

  return {
    id: e.id,
    title: e.title ?? e.name ?? "",
    sport: (e.sport && typeof e.sport === "object" ? e.sport.name : e.sport) ?? "",
    description: e.description ?? "",
    date: e.date ?? "",
    time,
    startsAt,
    past: startsAt ? new Date(startsAt).getTime() < Date.now() : false,
    location: e.location ?? e.locationLabel ?? "",
    latitude: e.latitude ?? null,
    longitude: e.longitude ?? null,
    max,
    total: taken,
    remaining,
    cancelled: String(e.status ?? "").toUpperCase().startsWith("CANCEL"),
    organizerName: organizer ? organizer.username || organizer.name || "" : String(e.organizerName ?? e.organizer ?? ""),
    isOrganizer: Boolean(e.isOrganizer ?? e.mine ?? false),
    participating: Boolean(e.participating ?? e.registered ?? e.alreadyJoined ?? false),
    participants,
  };
}

export function sortByStart(a, b) {
  return a.startsAt < b.startsAt ? -1 : a.startsAt > b.startsAt ? 1 : 0;
}

export function getEvents() {
  return apiFetch("/events").then((result) => {
    const list = Array.isArray(result) ? result : (result && result.content) || [];
    return list.map(normalizeEvent).sort(sortByStart);
  });
}

export function getEvent(id) {
  return apiFetch(`/events/${id}`).then(normalizeEvent);
}

// data : { title, sport, date, time, latitude, longitude, maxParticipants, description }
export function createEvent(data) {
  return apiFetch("/events", { method: "POST", body: JSON.stringify(data) });
}

export function cancelEvent(id) {
  return apiFetch(`/events/${id}/cancel`, { method: "PATCH" });
}
