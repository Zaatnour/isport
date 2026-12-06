import { apiFetch } from "../../../shared/api/apiClient";

// GET /api/profile/me
// -> { username, photoUrl, createdEventsCount, joinedEventsCount }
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
