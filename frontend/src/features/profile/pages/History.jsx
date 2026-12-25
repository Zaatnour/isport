import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getHistory } from "../api/profileApi";
import EventTile from "../components/EventTile";
import "../profile.css";

function HistorySection(props) {
  return (
    <section>
      <h2>{props.title}</h2>
      {props.items.length === 0 ? (
        <p className="state-box">Aucun événement.</p>
      ) : (
        <div className="tiles">
          {props.items.map((item) => (
            <EventTile key={`${item.id}-${item.role}`} event={item} showOrganizer onOpen={props.onOpen} />
          ))}
        </div>
      )}
    </section>
  );
}

// Historique des événements créés ou rejoints : section « À venir » et section « Passés », ordre chronologique.
function History(props) {
  const history = useApi(getHistory);
  const items = history.data || [];

  // Un événement annulé ou quitté n'est plus une activité à venir : il est classé dans « Passés ».
  const upcoming = items.filter((i) => !i.past && !i.cancelled && !i.left);
  const past = items.filter((i) => i.past || i.cancelled || i.left);

  function open(item) {
    props.onNavigate("event-details", { eventId: item.id });
  }

  return (
    <div>
      <button type="button" onClick={() => props.onNavigate("profile")}>← Retour au profil</button>
      <h1>Historique</h1>

      <AsyncContent loading={history.loading && !history.data} error={history.error} onRetry={history.reload}>
        <HistorySection title="À venir" items={upcoming} onOpen={open} />
        <HistorySection title="Passés" items={past} onOpen={open} />
      </AsyncContent>
    </div>
  );
}

export default History;
