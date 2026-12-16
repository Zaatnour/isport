const API_URL = import.meta.env.VITE_API_URL; // http://localhost:8080/api (voir .env)

// Appelle le backend : POST /api/auth/login
// Retourne { ok, data } ; une erreur réseau lève une exception (gérée dans Login.jsx)
export async function login(email, password) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}

// POST /api/auth/register { username, email, password }
// Retourne { ok, data } ; une erreur réseau lève une exception (gérée dans Signup.jsx)
export async function register(username, email, password) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}
