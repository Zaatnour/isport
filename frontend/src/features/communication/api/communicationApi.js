import { apiFetch } from "../../../shared/api/apiClient";

// ---------------------------------------------------------------------------
// Contrat supposé avec le backend (à confirmer) :
//   GET   /api/events/{id}/messages        -> [{ id, content, createdAt, sender: { username } | senderName }]
//   POST  /api/events/{id}/messages        { content } -> message créé
//   GET   /api/notifications               -> [{ id, eventId, type, title, body, createdAt, readAt }]
//   PATCH /api/notifications/{id}/read
// ---------------------------------------------------------------------------

function toList(result) {
  return Array.isArray(result) ? result : (result && result.content) || [];
}

function normalizeMessage(m) {
  return {
    id: m.id,
    content: m.content ?? "",
    createdAt: m.createdAt ?? "",
    author: m.senderName ?? (m.sender && (m.sender.username || m.sender.name)) ?? "",
  };
}

export function getMessages(eventId) {
  return apiFetch(`/events/${eventId}/messages`).then((r) => toList(r).map(normalizeMessage));
}

export function sendMessage(eventId, content) {
  return apiFetch(`/events/${eventId}/messages`, { method: "POST", body: JSON.stringify({ content }) });
}

function normalizeNotification(n) {
  return {
    id: n.id,
    eventId: n.eventId ?? (n.event && n.event.id) ?? null,
    type: String(n.type ?? "").toUpperCase(),
    title: n.title ?? "",
    body: n.body ?? n.message ?? "",
    createdAt: n.createdAt ?? "",
    read: Boolean(n.readAt ?? n.read),
  };
}

export function getNotifications() {
  return apiFetch("/notifications").then((r) => toList(r).map(normalizeNotification));
}

export function markNotificationRead(id) {
  return apiFetch(`/notifications/${id}/read`, { method: "PATCH" });
}
