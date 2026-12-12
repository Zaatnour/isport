// Transforme une erreur de participation en message affichable.
// `refresh: true` = l'état affiché doit être relu auprès du backend
// (le compteur ou le statut a probablement changé côté serveur).
export function describeJoinError(err) {
  const status = err && err.status;
  const code = String((err && err.data && (err.data.code || err.data.error)) || "").toUpperCase();

  if (!status) {
    return { kind: "network", refresh: false, text: "Le serveur ne répond pas. Vérifiez votre connexion et réessayez." };
  }
  if (status === 401) {
    return { kind: "auth", refresh: false, text: "Votre session a expiré. Veuillez vous reconnecter." };
  }
  if (code.includes("ALREADY")) {
    return { kind: "already", refresh: true, text: "Vous êtes déjà inscrit à cet événement." };
  }
  if (code.includes("FULL")) {
    return { kind: "full", refresh: true, text: "Cet événement est complet." };
  }
  if (code.includes("CANCEL")) {
    return { kind: "cancelled", refresh: true, text: "Cet événement a été annulé." };
  }
  if (code.includes("PAST") || code.includes("EXPIRED") || code.includes("ENDED")) {
    return { kind: "past", refresh: true, text: "La date de cet événement est dépassée." };
  }
  if (status === 409) {
    return { kind: "conflict", refresh: true, text: "Inscription impossible : l'événement est complet ou vous êtes déjà inscrit." };
  }
  if (status >= 500) {
    return { kind: "server", refresh: false, text: "Erreur du serveur. Veuillez réessayer plus tard." };
  }
  return { kind: "other", refresh: true, text: "Inscription impossible. Veuillez réessayer." };
}
