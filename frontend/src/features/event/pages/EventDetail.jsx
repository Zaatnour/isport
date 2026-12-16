import { useCallback, useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getErrorMessage } from "../../../shared/api/apiClient";
import { getEvent, cancelEvent } from "../api/eventApi";
import { joinEvent, leaveEvent } from "../../participation/api/participationApi";
import { describeJoinError } from "../../home/utils/joinErrors";
import EventMap from "../components/EventMap";
import ChatPanel from "../../communication/components/ChatPanel";

function statusText(event) {
  if (event.cancelled) return "Annulé";
  if (event.past) return "Passé";
  if (event.remaining === 0) return "Complet";
  return "Ouvert";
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
        err && (err.status === 404 || err.status === 409)
          ? "Vous ne participez pas (ou plus) à cet événement."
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

  return (
    <section>
      <button type="button" onClick={() => props.onNavigate("events")}>← Retour aux événements</button>

      {notFound ? (
        <p>Cet événement est introuvable.</p>
      ) : (
        <AsyncContent loading={eventQuery.loading && !event} error={eventQuery.error} onRetry={eventQuery.reload}>
          {event && (
            <article>
              <h1>{event.title}</h1>
              <p><strong>Statut :</strong> {statusText(event)}</p>
              <p><strong>Sport :</strong> {event.sport}</p>
              <p><strong>Date :</strong> {event.date}{event.time && ` à ${event.time}`}</p>
              {event.location && <p><strong>Lieu :</strong> {event.location}</p>}
              <p><strong>Organisateur :</strong> {event.organizerName || "—"}</p>
              {event.max !== null && <p><strong>Capacité maximale :</strong> {event.max}</p>}
              {event.remaining !== null && (
                <p>
                  <strong>Places restantes :</strong> {event.remaining}
                  {event.remaining === 0 && " (complet)"}
                </p>
              )}
              {event.description && <p>{event.description}</p>}

              <h2>Participants</h2>
              {event.participants.length === 0 ? (
                <p>Aucun participant pour le moment.</p>
              ) : (
                <ul>
                  {event.participants.map((p) => (
                    <li key={p.id ?? p.username}>{p.username}</li>
                  ))}
                </ul>
              )}

              <h2>Emplacement</h2>
              <EventMap latitude={event.latitude} longitude={event.longitude} />

              <div>
                {event.isOrganizer ? (
                  <>
                    <p>Vous êtes l'organisateur de cet événement.</p>
                    {!event.cancelled && !event.past && (
                      <button type="button" className="btn btn--secondary" disabled={action.pending} onClick={handleCancel}>
                        Annuler l'événement
                      </button>
                    )}
                  </>
                ) : event.participating ? (
                  <button
                    type="button"
                    className="btn btn--secondary"
                    disabled={action.pending || event.cancelled || event.past}
                    onClick={handleLeave}
                  >
                    Quitter
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={action.pending || event.cancelled || event.past || event.remaining === 0}
                    onClick={handleJoin}
                  >
                    {event.remaining === 0 ? "Complet" : "Rejoindre"}
                  </button>
                )}
                {action.message && <p role="status">{action.message}</p>}
              </div>

              {event.isOrganizer || event.participating ? (
                <ChatPanel eventId={eventId} />
              ) : (
                <p>Rejoignez cet événement pour accéder au chat.</p>
              )}
            </article>
          )}
        </AsyncContent>
      )}
    </section>
  );
}

export default EventDetail;
