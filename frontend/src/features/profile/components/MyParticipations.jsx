import Event from "../../event/components/Event";
import AsyncContent from "../../../shared/components/AsyncContent";

// « Événements à participer » : ouvre la page de détail de l'événement au clic.
function MyParticipations(props) {
  const events = props.events || [];

  return (
    <section>
      <h2>Événements à participer</h2>

      <AsyncContent loading={props.loading} error={props.error} onRetry={props.onRetry}>
        {events.length === 0 ? (
          <p>Vous ne participez à aucun événement pour le moment.</p>
        ) : (
          events.map((e) => (
            <Event
              key={e.id}
              titre={e.title}
              sport={e.sport}
              date={e.date}
              heure={e.time}
              lieu={e.location}
              onClick={() => props.onSelect(e)}
            />
          ))
        )}
      </AsyncContent>
    </section>
  );
}

export default MyParticipations;
