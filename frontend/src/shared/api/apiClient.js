const API_URL = import.meta.env.VITE_API_URL; // http://localhost:8080/api

// Transforme un chemin renvoyé par le backend (ex: /uploads/photo.jpg) en URL complète
export function fileUrl(path) {
  return `${new URL(API_URL).origin}${path}`;
}

// Appel API avec le token JWT. Lève une erreur (avec .status) si la réponse n'est pas OK.
export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { ...options.headers };

  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    const error = new Error("Request failed");
    error.status = response.status;
    error.data = await response.json().catch(() => null); // corps d'erreur du backend (ex. { code })
    throw error;
  }

  return response.json().catch(() => null);
}

export function getErrorMessage(error) {
  if (error && error.status === 401) {
    return "Votre session a expiré. Veuillez vous reconnecter.";
  }
  if (error && error.status) {
    return "Une erreur est survenue. Veuillez réessayer.";
  }
  return "Le serveur ne répond pas.";
}
