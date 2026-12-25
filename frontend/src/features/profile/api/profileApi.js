import { apiFetch } from "../../../shared/api/apiClient";
import { normalizeEvent, sortByStart } from "../../event/api/eventApi";

// GET /api/profile/me
// -> { username, email, bio?, photoUrl, createdEventsCount, joinedEventsCount }
export function getProfile() {
  return apiFetch("/profile/me");
}

// POST /api/profile/me/photo (multipart, champ "photo")
// -> { photoUrl }
export function uploadPhoto(file) {
  const formData = new FormData();
  formData.append("photo", file);
  return apiFetch("/profile/me/photo", { method: "POST", body: formData });
}

// PATCH /api/profile/me/password { currentPassword, newPassword } (contrat supposé)
// Mot de passe actuel incorrect : 400 ou 403.
export function changePassword(currentPassword, newPassword) {
  return apiFetch("/profile/me/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function updateProfile(username, bio) {
  return apiFetch("/profile/me", { method: "PATCH", body: JSON.stringify({ username, bio }) });
}

export function getSports() {
  return apiFetch("/preferences/favorite-sports/options");
}

export const PHOTO_TYPES = "image/jpeg,image/png,image/gif,image/webp";

export function photoProblem(file) {
  if (!PHOTO_TYPES.split(",").includes(file.type)) return "Format accepté : JPEG, PNG, GIF ou WebP.";
  if (file.size > 5 * 1024 * 1024) return "L'image ne doit pas dépasser 5 Mo.";
  return "";
}

// GET /api/profile/me/history (contrat supposé)
// -> tableau d'événements créés ou rejoints : { ...événement, role: "ORGANIZER" | "PARTICIPANT",
//    participationStatus?: "LEFT" } ; le classement À venir / Passés est fait côté Front.
export function getHistory() {
  return apiFetch("/profile/me/history").then((result) => {
    const list = Array.isArray(result) ? result : (result && result.content) || [];
    return list
      .map((item) => ({
        ...normalizeEvent(item),
        role: String(item.role || "").toUpperCase(),
        left: String(item.participationStatus ?? item.userStatus ?? "").toUpperCase() === "LEFT" || item.left === true,
      }))
      .sort(sortByStart);
  });
}
