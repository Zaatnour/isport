const SPORT_TYPES = [
  "Football",
  "Basketball",
  "Tennis",
  "Volleyball",
  "Running",
  "Swimming",
  "Cycling",
];

const TIME_SLOTS = ["Morning", "Afternoon", "Evening"];

// Filters sidebar: controlled by the parent through `filters` / `onChange`
function EventFilters(props) {
  const f = props.filters;

  function update(field, value) {
    props.onChange({ ...f, [field]: value });
  }

  return (
    <aside className="card">
      <h2>Filters</h2>

      <div>
        <label htmlFor="filter-sport">Sport type</label>
        <select
          id="filter-sport"
          value={f.sport}
          onChange={(e) => update("sport", e.target.value)}
        >
          <option value="">All sports</option>
          {SPORT_TYPES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-time">Time</label>
        <select
          id="filter-time"
          value={f.time}
          onChange={(e) => update("time", e.target.value)}
        >
          <option value="">Any time</option>
          {TIME_SLOTS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filter-date">Date</label>
        <input
          type="date"
          id="filter-date"
          value={f.date}
          onChange={(e) => update("date", e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="filter-location">Location</label>
        <input
          type="search"
          id="filter-location"
          placeholder="Search by city or location"
          value={f.location}
          onChange={(e) => update("location", e.target.value)}
        />
      </div>

      <button type="button" className="btn" onClick={props.onReset}>
        Reset filters
      </button>
    </aside>
  );
}

export default EventFilters;
