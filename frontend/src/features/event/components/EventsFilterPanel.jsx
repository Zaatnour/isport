import { SPORTS } from "../../../shared/constants/sports";

// Panneau de filtres : tous les champs du formulaire d'organisation, sauf le détail.
function EventsFilterPanel(props) {
  const { filters } = props;

  function update(field) {
    return (e) => props.onChange({ ...filters, [field]: e.target.value });
  }

  return (
    <form
      aria-label="Filtres des événements"
      onSubmit={(e) => e.preventDefault()}
    >
      <div>
        <label htmlFor="filter-title">Titre</label>
        <input id="filter-title" type="text" value={filters.title} onChange={update("title")} />
      </div>

      <div>
        <label htmlFor="filter-sport">Sport</label>
        <select id="filter-sport" value={filters.sport} onChange={update("sport")}>
          <option value="">Tous les sports</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-date">Date</label>
        <input id="filter-date" type="date" value={filters.date} onChange={update("date")} />
      </div>

      <div>
        <label htmlFor="filter-time">Heure (à partir de)</label>
        <input id="filter-time" type="time" value={filters.time} onChange={update("time")} />
      </div>

      <div>
        <label htmlFor="filter-location">Lieu</label>
        <input id="filter-location" type="text" value={filters.location} onChange={update("location")} />
      </div>

      <div>
        <label htmlFor="filter-max">Nombre maximum de participants (au moins)</label>
        <input id="filter-max" type="number" min="2" step="1" value={filters.maxParticipants} onChange={update("maxParticipants")} />
      </div>

      <button type="button" className="btn btn--ghost btn--small" onClick={props.onReset}>
        Réinitialiser
      </button>
    </form>
  );
}

export default EventsFilterPanel;
