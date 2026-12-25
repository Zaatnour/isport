import EventTile from "./EventTile";

function MyParticipations({ events, onOpen }) {
  return (
    <section>
      <h2>Événements à participer</h2>
      {events.length === 0 ? (
        <p className="state-box">Vous ne participez à aucun événement pour le moment.</p>
      ) : (
        <div className="tiles">
          {events.map((e) => <EventTile key={e.id} event={e} onOpen={onOpen} />)}
        </div>
      )}
    </section>
  );
}

export default MyParticipations;
