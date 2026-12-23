import { useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getEvents } from "../api/eventApi";
import { joinEvent } from "../../participation/api/participationApi";
import { getFavoriteSports } from "../../preferences/api/preferencesApi";
import { describeJoinError } from "../../home/utils/joinErrors";
import { EMPTY_EVENT_FILTERS, matchesEventFilters, isFavoriteSport } from "../utils/eventSearch";
import EventListCard from "../components/EventListCard";
import EventsFilterPanel from "../components/EventsFilterPanel";
import Pagination from "../components/Pagination";

const PAGE_SIZE = 6; // 3 colonnes x 2 lignes (wireframe)

// Page ÉVÉNEMENT : événements à venir, filtres, « Pour vous » (sports préférés), pagination,
// accès au détail et inscription directe depuis la liste.
function Events(props) {
  const events = useApi(getEvents);
  const favorites = useApi(getFavoriteSports);

  const [filters, setFilters] = useState(EMPTY_EVENT_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [forYou, setForYou] = useState(false);
  const [page, setPage] = useState(1);
  const [joinById, setJoinById] = useState({});

  const favoriteSports = favorites.data || [];

  // Seuls les événements à venir et non annulés sont listés, triés par date/heure croissante
  const upcoming = (events.data || []).filter((e) => !e.past && !e.cancelled);
  const visible = upcoming.filter(
    (e) => matchesEventFilters(e, filters) && (!forYou || isFavoriteSport(e.sport, favoriteSports))
  );

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function handleFiltersChange(next) {
    setFilters(next);
    setPage(1);
  }

  function handleReset() {
    setFilters(EMPTY_EVENT_FILTERS);
    setForYou(false);
    setPage(1);
  }

  function patchJoin(id, patch) {
    setJoinById((current) => ({ ...current, [id]: { ...current[id], ...patch } }));
  }

  async function handleJoin(event) {
    if (joinById[event.id] && joinById[event.id].pending) return;

    patchJoin(event.id, { pending: true, kind: "", message: "" });
    try {
      await joinEvent(event.id);
      patchJoin(event.id, { pending: false, kind: "success", message: "Inscription confirmée !" });
      events.reload();
    } catch (err) {
      const problem = describeJoinError(err);
      patchJoin(event.id, { pending: false, kind: problem.kind, message: problem.text });
      if (problem.refresh) events.reload();
    }
  }

  return (
    <section className={filterOpen ? "events-page is-open" : "events-page"}>
      <h1>Événements</h1>

      <button
        type="button"
        className="btn btn--secondary btn--small"
        aria-expanded={filterOpen}
        aria-controls="events-filters"
        onClick={() => setFilterOpen(!filterOpen)}
      >
        FILTRE
      </button>
      {favoriteSports.length > 0 && (
        <button
          type="button"
          className="btn btn--secondary btn--small"
          aria-pressed={forYou}
          onClick={() => {
            setForYou(!forYou);
            setPage(1);
          }}
        >
          POUR VOUS
        </button>
      )}

      <div className="events-layout">
        <EventsFilterPanel onApply={handleFiltersChange} onReset={handleReset} />

        <div>
          <AsyncContent loading={events.loading && !events.data} error={events.error} onRetry={events.reload}>
            {visible.length === 0 ? (
              <p>Aucun événement à venir ne correspond à votre recherche.</p>
            ) : (
              <div>
                {pageItems.map((event) => (
                  <EventListCard
                    key={event.id}
                    event={event}
                    join={joinById[event.id]}
                    onJoin={handleJoin}
                    onDetails={(e) => props.onNavigate("event-details", { eventId: e.id })}
                  />
                ))}
              </div>
            )}
            <Pagination page={currentPage} pageCount={pageCount} onChange={setPage} />
          </AsyncContent>
        </div>
      </div>
    </section>
  );
}

export default Events;
