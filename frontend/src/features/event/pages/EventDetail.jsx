import { useCallback, useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getErrorMessage } from "../../../shared/api/apiClient";
import { getEvent, cancelEvent } from "../api/eventApi";
import { joinEvent, leaveEvent } from "../../participation/api/participationApi";
import { describeJoinError } from "../../home/utils/joinErrors";
import EventMap from "../components/EventMap";
import ChatPanel from "../../communication/components/ChatPanel";
import "../event-detail.css";

function statusText(event) {
  if (event.cancelled) return "Annulé";
  if (event.past) return "Passé";
  if (event.remaining === 0) return "Complet";
  return "Ouvert";
}

// "2027-01-15" -> "15/01/2027"
function formatDay(value) {
  const iso = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : value;
}

// Fiche détaillée d'un événement : informations, organisateur, participants, places restantes,
// carte, actions (rejoindre / quitter / annuler) et chat.
function EventDetail(props) {
  const eventId = props.eventId;
  const fetcher = useCallback(() => getEvent(eventId), [eventId]);
  const eventQuery = useApi(fetcher);
  const [action, setAction] = useState({ pending: false, kind: "", message: "" });

  const event = eventQuery.data;

  async function handleJoin() {
    if (action.pending) return;
    setAction({ pending: true, kind: "", message: "" });
    try {
      await joinEvent(eventId);
      setAction({ pending: false, kind: "success", message: "Inscription confirmée !" });
    } catch (err) {
      const problem = describeJoinError(err);
      setAction({ pending: false, kind: problem.kind, message: problem.text });
    }
    eventQuery.reload();
  }

  async function handleLeave() {
    if (action.pending) return;
    if (!window.confirm("Voulez-vous vraiment quitter cet événement ?")) return;
    setAction({ pending: true, kind: "", message: "" });
    try {
      await leaveEvent(eventId);
      setAction({ pending: false, kind: "success", message: "Vous avez quitté l'événement." });
    } catch (err) {
      const message =
        err && err.status === 404
          ? "Vous ne participez pas (ou plus) à cet événement."
          : err && err.status === 409
            ? "Impossible de quitter un événement annulé ou passé."
            : getErrorMessage(err);
      setAction({ pending: false, kind: "error", message });
    }
    eventQuery.reload();
  }

  async function handleCancel() {
    if (action.pending) return;
    if (!window.confirm("Annuler cet événement ? Les participants seront prévenus.")) return;
    setAction({ pending: true, kind: "", message: "" });
    try {
      await cancelEvent(eventId);
      setAction({ pending: false, kind: "success", message: "L'événement a été annulé." });
    } catch (err) {
      const message =
        err && err.status === 403
          ? "Seul l'organisateur peut annuler cet événement."
          : getErrorMessage(err);
      setAction({ pending: false, kind: "error", message });
    }
    eventQuery.reload();
  }

  const notFound = eventQuery.error && eventQuery.error.status === 404;
  const open = event && !event.cancelled && !event.past;
  const member = event && (event.isOrganizer || event.participating);
  const message = action.message && <p role="status">{action.message}</p>;

  return (
    <section className="event-detail">
      <button type="button" onClick={() => props.onNavigate("events")}>← Retour aux événements</button>

      {notFound ? (
        <p>Cet événement est introuvable.</p>
      ) : (
        <AsyncContent loading={eventQuery.loading && !event} error={eventQuery.error} onRetry={eventQuery.reload}>
          {event && (
            <>
              <div className="event-detail__grid">
                <div className="event-detail__card event-detail__info">
              <header className="event-detail__header">
                <h1>{event.title}</h1>
                <span className={`event-detail__status${open ? " is-open" : ""}`}>{statusText(event)}</span>
              </header>
                  <dl>
                    <div><dt>Sport</dt><dd>{event.sport}</dd></div>
                    <div><dt>Date et heure</dt><dd>{formatDay(event.date)}{event.time && ` à ${event.time}`}</dd></div>
                    <div><dt>Organisateur</dt><dd>{event.organizerName || "—"}</dd></div>
                    <div><dt>Capacité maximale</dt><dd>{event.max ?? "—"}</dd></div>
                    <div><dt>Total des participants</dt><dd>{event.total ?? "—"}</dd></div>
                    <div><dt>Places restantes</dt><dd>{event.remaining ?? "—"}</dd></div>
                  </dl>

                  <h2>Description</h2>
                  <p className="event-detail__text">{event.description || "Aucune description."}</p>

                  <h2>Participants</h2>
                  {event.participants.length === 0 ? (
                    <p>Aucun participant pour le moment.</p>
                  ) : (
                    <ul className="event-detail__people">
                      {event.participants.map((p) => (
                        <li key={p.id ?? p.username}>{p.username}</li>
                      ))}
                    </ul>
                  )}

                  {event.isOrganizer ? (
                    <p><strong>Vous organisez cet événement.</strong></p>
                  ) : (
                    <div className="event-detail__actions">
                      {open && event.participating && (
                        <button type="button" className="btn btn--secondary" disabled={action.pending} onClick={handleLeave}>
                          Quitter l'événement
                        </button>
                      )}
                      {open && !event.participating && event.remaining !== 0 && (
                        <button type="button" className="btn btn--primary" disabled={action.pending} onClick={handleJoin}>
                          Participer
                        </button>
                      )}
                      {!event.participating && (!open || event.remaining === 0) && (
                        <p><strong>Les inscriptions sont fermées.</strong></p>
                      )}
                      {message}
                    </div>
                  )}
                </div>

                <div className="event-detail__card event-detail__map">
                  <h2>Emplacement</h2>
                  <p><strong>{event.location || "Nom du lieu non renseigné"}</strong></p>
                  <EventMap latitude={event.latitude} longitude={event.longitude} />
                </div>
              </div>

              <div className="event-detail__card">
                {member ? (
                  <ChatPanel key={eventId} eventId={eventId} readOnly={event.cancelled} />
                ) : (
                  <p>Rejoignez cet événement pour accéder au chat.</p>
                )}
              </div>

              {event.isOrganizer && (
                <div className="event-detail__manage">
                  {open && (
                    <button type="button" className="btn btn--secondary" disabled={action.pending} onClick={handleCancel}>
                      Annuler l'événement
                    </button>
                  )}
                  {message}
                </div>
              )}
            </>
          )}
        </AsyncContent>
      )}
    </section>
  );
}

export default EventDetail;
