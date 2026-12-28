import ImagePlaceholder from "../../home/components/ImagePlaceholder";
import "./event-card-image.css";

// Photo affichée selon le sport (fichiers dans public/images/sports).
const SPORT_IMAGES = {
  Football: "/images/sports/football.jpg",
  Basketball: "/images/sports/basketball.jpg",
  Tennis: "/images/sports/tennis.jpg",
  Volleyball: "/images/sports/volleyball.jpg",
  Running: "/images/sports/running.jpg",
  Handball: "/images/sports/handball.jpg",
  Cyclisme: "/images/sports/cyclisme.jpg",
};

function placesText(event) {
  if (event.cancelled) return "Annulé";
  if (event.remaining === null) return "";
  if (event.remaining === 0) return "Complet";
  return `${event.remaining} place${event.remaining > 1 ? "s" : ""} restante${event.remaining > 1 ? "s" : ""}`;
}

// Carte d'un événement dans la liste : image du sport, nom, sport, disponibilité, DÉTAIL et REJOINDRE.
function EventListCard(props) {
  const { event, join } = props;
  const full = event.remaining === 0;
  const state = join || { pending: false, kind: "", message: "" };
  const canJoin = !event.participating && !event.isOrganizer && !full && !event.cancelled && !state.pending;

  let joinLabel = "REJOINDRE";
  if (event.isOrganizer) joinLabel = "ORGANISATEUR";
  else if (event.participating) joinLabel = "INSCRIT";
  else if (full) joinLabel = "COMPLET";

  return (
    <article>
      <ImagePlaceholder slot="event-image" src={SPORT_IMAGES[event.sport]} alt={event.sport} className="event-photo" />
      <h3>{event.title}</h3>
      <p>{event.sport}</p>
      <p>
        {event.date} {event.time && `à ${event.time}`}
        {event.location && ` - ${event.location}`}
      </p>
      <p>{placesText(event)}</p>

      <button type="button" className="btn btn--secondary btn--small" onClick={() => props.onDetails(event)}>
        DÉTAIL
      </button>
      <button
        type="button"
        className="btn btn--primary btn--small"
        disabled={!canJoin}
        aria-busy={state.pending}
        onClick={() => props.onJoin(event)}
      >
        {state.pending ? "..." : joinLabel}
      </button>

      {state.message && <p role="status">{state.message}</p>}
    </article>
  );
}

export default EventListCard;
