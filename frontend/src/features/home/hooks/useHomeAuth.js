import { useCallback, useEffect, useState } from "react";
import { checkSession } from "../api/homeApi";

// État de connexion de la page d'accueil, vérifié auprès du backend à chaque affichage
// (le token stocké seul ne prouve rien). status : "loading" | "authenticated" | "visitor"
export function useHomeAuth() {
  const [status, setStatus] = useState(() =>
    localStorage.getItem("token") ? "loading" : "visitor"
  );

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    let cancelled = false;

    checkSession()
      .then(() => {
        if (!cancelled) setStatus("authenticated");
      })
      .catch((err) => {
        if (cancelled) return;
        // Token refusé : supprimé. Serveur injoignable : on le garde pour plus tard.
        if (err.status === 401 || err.status === 403) localStorage.removeItem("token");
        setStatus("visitor");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Session expirée détectée pendant une action
  const expire = useCallback(() => {
    localStorage.removeItem("token");
    setStatus("visitor");
  }, []);

  return { status, expire };
}
