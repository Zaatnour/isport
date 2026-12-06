import { useState } from "react";
import Event from "../../event/components/Event";
import AsyncContent from "../../../shared/components/AsyncContent";
import { joinEvent } from "../../participation/api/participationApi";
import { getErrorMessage } from "../../../shared/api/apiClient";

function DiscoverEvents(props) {
  const events = props.events || [];
  const [joiningId, setJoiningId] = useState(null);
  const [joinError, setJoinError] = useState("");

  async function handleJoin(eventId) {
    setJoinError("");
    setJoiningId(eventId);
    try {
      await joinEvent(eventId);
      props.onJoined(); // recharge statistiques et listes
    } catch (err) {
      if (err.status === 409) {
        setJoinError("Impossible de rejoindre : événement complet ou déjà rejoint.");
      } else {
        setJoinError(getErrorMessage(err));
      }
    } finally {
      setJoiningId(null);
    }
  }

  return (
    <section>
      <h2>Découvrir des événements</h2>

      {joinError && <p>{joinError}</p>}

      <AsyncContent loading={props.loading} error={props.error} onRetry={props.onRetry}>
        {events.length === 0 ? (
          <p>Aucun nouvel événement à découvrir pour le moment.</p>
        ) : (
          events.map((e) => (
            <div key={e.id}>
              <Event
                titre={e.title}
                sport={e.sport}
                date={e.date}
                heure={e.time}
                lieu={e.location}
                onClick={() => props.onSelect(e)}
              />
              <button
                type="button"
                onClick={() => handleJoin(e.id)}
                disabled={joiningId === e.id}
              >
                {joiningId === e.id ? "Inscription..." : "Rejoindre"}
              </button>
            </div>
          ))
        )}
      </AsyncContent>
    </section>
  );
}

export default DiscoverEvents;
