const API_URL = "http://localhost:8080";

export async function createEvent(data) {
  const reponse = await fetch(`${API_URL}/api/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!reponse.ok) {
    throw new Error("Création impossible");
  }
  return reponse.json();
}