// Carte d'événement extensible : replié = titre + bouton rond ; ouvert = détails dans la même carte.
// Toute la ligne du titre est cliquable ; le bouton rond reste l'élément accessible au clavier.
function Icon(props) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"
         fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {props.children}
    </svg>
  );
}
const Chevron = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"
       fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6" />
  </svg>
);
const ClockIcon = () => <Icon><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>;
const PinIcon = () => <Icon><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Icon>;
const UsersIcon = () => <Icon><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .6 3.3 2.3 3.6 5.2" /></Icon>;
const CheckIcon = () => <Icon><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;

function DetailsSkeleton() {
  return (
    <div className="event-card__details" aria-busy="true">
      <span className="sr-only">Chargement des détails...</span>
      <div className="skeleton skeleton-line" style={{ width: "34%" }} />
      <div className="skeleton skeleton-line" style={{ width: "46%" }} />
      <div className="skeleton skeleton-line" style={{ width: "58%" }} />
      <div className="skeleton skeleton-line" style={{ width: "52%" }} />
    </div>
  );
}

function DetailsBody(props) {
  const { details, join } = props;

  // Pendant un rechargement on garde les anciennes données affichées (pas de saut de hauteur)
  if (details.loading && !details.data) return <DetailsSkeleton />;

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

  const hasCapacity = d.max > 0 && d.remaining !== null;
  const taken = hasCapacity ? Math.max(0, d.max - d.remaining) : 0;
  const ratio = hasCapacity ? Math.min(1, taken / d.max) : 0;

  return (
    <>
      <div className="event-card__details">
        <dl>
          <div><dt><ClockIcon /> Heure :</dt><dd>{d.time || "—"}</dd></div>
          <div><dt><PinIcon /> Lieu :</dt><dd>{d.location || "—"}</dd></div>
          <div><dt><UsersIcon /> Places restantes :</dt><dd>{d.remaining ?? "—"}</dd></div>
          <div><dt><UsersIcon /> Places maximum :</dt><dd>{d.max ?? "—"}</dd></div>
        </dl>
      </div>

      <div className="event-card__side">
        {hasCapacity && (
          <div className="places" role="img" aria-label={`${taken} places prises sur ${d.max}`}>
            <span className="places__fill" style={{ "--ratio": ratio }} />
          </div>
        )}
        <p
          className={`event-card__message${join.kind === "success" ? " is-success" : message ? " is-error" : ""}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
        <button
          type="button"
          className={`btn btn--primary event-card__join${d.participating ? " is-joined" : ""}`}
          onClick={props.onJoin}
          disabled={d.participating || join.pending || unavailable}
          aria-busy={join.pending}
        >
          {join.pending && <span className="spinner" aria-hidden="true" />}
          {d.participating && <CheckIcon />}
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
    <article className={`event-card${open ? " is-open" : ""}`} style={{ "--i": props.index || 0 }}>
      {/* Clic sur toute la ligne = ouvrir/fermer (le clic du bouton rond remonte jusqu'ici) */}
      <div className="event-card__head" onClick={props.onToggle}>
        <h3 className="event-card__title">{event.title}</h3>
        <button
          type="button"
          className="btn-circle"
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
