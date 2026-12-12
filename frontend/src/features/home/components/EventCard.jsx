// Carte d'événement extensible : replié = titre + bouton rond ; ouvert = détails dans la même carte.
function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
      <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DetailsBody(props) {
  const { details, join } = props;

  // Pendant un rechargement on garde les anciennes données affichées (pas de saut de hauteur)
  if (details.loading && !details.data) {
    return <p className="event-card__info">Chargement des détails...</p>;
  }
  if (details.error && !details.data) {
    return (
      <div className="event-card__info">
        <p>Impossible de charger les détails.</p>
        <button type="button" className="btn btn--primary btn--small" onClick={props.onRetry}>
          Réessayer
        </button>
      </div>
    );
  }

  const d = details.data;
  if (!d) return null;

  const unavailable = d.cancelled || d.past || d.remaining === 0;
  let blockedText = "";
  if (d.cancelled) blockedText = "Cet événement a été annulé.";
  else if (d.past) blockedText = "La date de cet événement est dépassée.";
  else if (d.remaining === 0 && !d.participating) blockedText = "Cet événement est complet.";

  const message = join.message || (d.participating ? "" : blockedText);

  return (
    <>
      <div className="event-card__details">
        <dl>
          <div><dt>Heure :</dt><dd>{d.time || "—"}</dd></div>
          <div><dt>Lieu :</dt><dd>{d.location || "—"}</dd></div>
          <div><dt>Places restantes :</dt><dd>{d.remaining ?? "—"}</dd></div>
          <div><dt>Places maximum :</dt><dd>{d.max ?? "—"}</dd></div>
        </dl>
      </div>

      <div className="event-card__side">
        <p
          className={`event-card__message${join.kind === "success" ? " is-success" : message ? " is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
        <button
          type="button"
          className="btn btn--primary event-card__join"
          onClick={props.onJoin}
          disabled={d.participating || join.pending || unavailable}
          aria-busy={join.pending}
        >
          {d.participating ? "INSCRIT" : join.pending ? "ENVOI..." : "PARTICIPER"}
        </button>
      </div>
    </>
  );
}

function EventCard(props) {
  const { event, open } = props;
  const bodyId = `event-body-${event.id}`;

  return (
    <article className={`event-card${open ? " is-open" : ""}`}>
      <div className="event-card__head">
        <h3 className="event-card__title">{event.title}</h3>
        <button
          type="button"
          className="btn-circle"
          onClick={props.onToggle}
          aria-expanded={open}
          aria-controls={bodyId}
          aria-label={`${open ? "Masquer" : "Voir"} les détails : ${event.title}`}
        >
          <Chevron />
        </button>
      </div>

      <div className="event-card__body" id={bodyId} aria-hidden={!open}>
        <div className="event-card__body-inner">
          {props.details && (
            <DetailsBody
              details={props.details}
              join={props.join}
              onJoin={props.onJoin}
              onRetry={props.onRetry}
            />
          )}
        </div>
      </div>
    </article>
  );
}

export default EventCard;
