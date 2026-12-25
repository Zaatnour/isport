import { useState } from "react";
import { saveFavoriteSports, getFavoriteSports } from "../api/preferencesApi";
import { getSports } from "../../profile/api/profileApi";
import { getErrorMessage } from "../../../shared/api/apiClient";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";

// Choix des sports préférés (enregistré dans user_favorite_sports).
function FavoriteSports({ onSaved }) {
  const sports = useApi(getSports);
  const favorites = useApi(getFavoriteSports);
  const [picked, setPicked] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const selected = picked ?? favorites.data ?? [];

  function toggle(sport) {
    setMessage("");
    setPicked(selected.includes(sport) ? selected.filter((s) => s !== sport) : [...selected, sport]);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await saveFavoriteSports(selected);
      setMessage("Sports préférés enregistrés.");
      onSaved();
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
    setSaving(false);
  }

  return (
    <AsyncContent
      loading={(sports.loading && !sports.data) || (favorites.loading && !favorites.data)}
      error={sports.error || favorites.error}
      onRetry={() => { sports.reload(); favorites.reload(); }}
    >
      <form onSubmit={handleSave}>
        <fieldset className="sport-grid">
          <legend>Choisissez un ou plusieurs sports</legend>
          {(sports.data || []).map((sport) => (
            <label key={sport}>
              <input type="checkbox" checked={selected.includes(sport)} onChange={() => toggle(sport)} />
              {sport}
            </label>
          ))}
        </fieldset>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Enregistrement..." : "Enregistrer"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </AsyncContent>
  );
}

export default FavoriteSports;
