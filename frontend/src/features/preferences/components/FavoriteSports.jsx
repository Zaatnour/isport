import { useState } from "react";
import { saveFavoriteSports } from "../api/preferencesApi";
import { getErrorMessage } from "../../../shared/api/apiClient";
import { SPORTS } from "../../../shared/constants/sports";

// Choix (facultatif) d'un ou plusieurs sports préférés : zéro, un ou plusieurs.
function FavoriteSports(props) {
  const [selected, setSelected] = useState(props.initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function toggle(sport) {
    setMessage("");
    setSelected((current) =>
      current.includes(sport) ? current.filter((s) => s !== sport) : [...current, sport]
    );
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await saveFavoriteSports(selected);
      setMessage("Sports préférés enregistrés.");
      props.onSaved();
    } catch (err) {
      setMessage(getErrorMessage(err));
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSave}>
      <fieldset>
        <legend>Mes sports préférés (facultatif)</legend>
        {SPORTS.map((sport) => (
          <label key={sport}>
            <input
              type="checkbox"
              checked={selected.includes(sport)}
              onChange={() => toggle(sport)}
            />
            {sport}
          </label>
        ))}
      </fieldset>
      <button type="submit" className="btn btn--primary btn--small" disabled={saving}>
        Enregistrer mes sports
      </button>
      {message && <p role="status">{message}</p>}
    </form>
  );
}

export default FavoriteSports;
