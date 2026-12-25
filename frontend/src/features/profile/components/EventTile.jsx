function formatDay(value) {
  const [y, m, d] = String(value).split("-");
  return d ? `${d}/${m}/${y}` : value;
}

function eventStatus(e) {
  if (e.cancelled) return "Annulé";
  if (e.left) return "Quitté";
  return e.past ? "Terminé" : "À venir";
}

function EventTile({ event, showOrganizer, onOpen }) {
  const tone = event.cancelled ? "off" : event.past || event.left ? "done" : "live";
  return (
    <article className="tile">
      <div className="tile__top">
        <h3>{event.title}</h3>
        <span className={`badge badge--${tone}`}>{eventStatus(event)}</span>
      </div>
      <p>{event.sport}</p>
      <p>{formatDay(event.date)}{event.time && ` à ${event.time}`}</p>
      {showOrganizer && <p>Organisé par {event.organizerName || "—"}{event.role === "ORGANIZER" && " (vous)"}</p>}
      <button type="button" className="btn btn--small" onClick={() => onOpen(event)}>Voir les détails</button>
    </article>
  );
}

export default EventTile;
