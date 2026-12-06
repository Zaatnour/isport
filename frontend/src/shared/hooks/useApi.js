import { useEffect, useState } from "react";

// Charge des données au montage et fournit : data, loading, error, reload
// `fetcher` doit être une fonction stable (définie hors du composant).
export function useApi(fetcher) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetcher()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, version]);

  function reload() {
    setLoading(true);
    setVersion((v) => v + 1);
  }

  return { data, loading, error, reload };
}
