import { useState } from "react";
import { SPORTS } from "../../../shared/constants/sports";
import { EMPTY_EVENT_FILTERS } from "../utils/eventSearch";

// Sidebar de filtres : les critères choisis ne sont pris en compte qu'au clic sur APPLIQUER.
function EventsFilterPanel(props) {
  const [draft, setDraft] = useState(EMPTY_EVENT_FILTERS);

  function update(field) {
    return (e) => setDraft({ ...draft, [field]: e.target.value });
  }

  function handleApply(e) {
    e.preventDefault();
    props.onApply(draft);
  }

  function handleReset() {
    setDraft(EMPTY_EVENT_FILTERS);
    props.onReset();
  }

  return (
    <aside id="events-filters" className="events-layout__sidebar">
      <div>
        <form aria-label="Filtres des événements" onSubmit={handleApply}>
          <div>
            <label htmlFor="filter-sport">Sport</label>
            <select id="filter-sport" value={draft.sport} onChange={update("sport")}>
              <option value="">Tous les sports</option>
              {SPORTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-date">Date</label>
            <input id="filter-date" type="date" value={draft.date} onChange={update("date")} />
          </div>

          <div>
            <label htmlFor="filter-availability">Disponibilité des places</label>
            <select id="filter-availability" value={draft.availability} onChange={update("availability")}>
              <option value="">Tous les événements</option>
              <option value="available">Places disponibles</option>
              <option value="full">Complet</option>
            </select>
          </div>

          <button type="submit" className="btn btn--primary btn--small">
            Appliquer
          </button>
          <button type="button" className="btn btn--ghost btn--small" onClick={handleReset}>
            Réinitialiser
          </button>
        </form>
      </div>
    </aside>
  );
}

export default EventsFilterPanel;
