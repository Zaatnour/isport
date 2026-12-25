import { useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import { HOME_ROUTES } from "../homeRoutes";
import { getEventDetails, joinEvent } from "../api/homeApi";
import { getHomeEvents } from "../api/recommendations";
import { useHomeAuth } from "../hooks/useHomeAuth";
import { describeJoinError } from "../utils/joinErrors";
import HomeHeader from "../components/HomeHeader";
import HomeNav from "../components/HomeNav";
import ImagePlaceholder from "../components/ImagePlaceholder";
import EventCard from "../components/EventCard";
import "../home.css";

const NO_JOIN = { pending: false, kind: "", message: "" };

// `onNavigate(destination)` est fourni par l'application (voir homeRoutes.js)
function Home(props) {
  const { status, expire } = useHomeAuth();
  const isAuthenticated = status === "authenticated";
  const isVisitor = status === "visitor";

  function navigate(destination) {
    if (props.onNavigate) props.onNavigate(destination);
  }

  // Éléments de navigation : les visiteurs sont renvoyés vers l'inscription
  function handleNavSelect(key) {
    if (status === "loading") return;
    if (key === HOME_ROUTES.home) return navigate(HOME_ROUTES.home);
    navigate(isAuthenticated ? HOME_ROUTES[key] : HOME_ROUTES.register);
  }

  const recent = useApi(getHomeEvents);
  const [openId, setOpenId] = useState(null); // une seule carte ouverte à la fois
  const [detailsById, setDetailsById] = useState({}); // { [id]: { loading, error, data } }
  const [joinById, setJoinById] = useState({}); // { [id]: { pending, kind, message } }

  function patchDetails(id, patch) {
    setDetailsById((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  }

  function patchJoin(id, patch) {
    setJoinById((all) => ({ ...all, [id]: { ...(all[id] || NO_JOIN), ...patch } }));
  }

  // Lecture des détails auprès du backend. Retourne true si la lecture a réussi.
  async function loadDetails(id) {
    patchDetails(id, { loading: true, error: null });
    try {
      const data = await getEventDetails(id);
      patchDetails(id, { loading: false, data });
      return true;
    } catch (err) {
      if (err.status === 401) {
        expire();
        setOpenId(null);
        return false;
      }
      patchDetails(id, { loading: false, error: err });
      return false;
    }
  }

  function handleToggle(id) {
    if (status === "loading") return;
    // Visiteur : aucun détail protégé n'est demandé, on invite à s'inscrire
    if (!isAuthenticated) {
      navigate(HOME_ROUTES.register);
      return;
    }
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    patchJoin(id, NO_JOIN);
    loadDetails(id);
  }

  async function handleJoin(id) {
    if (!isAuthenticated) {
      navigate(HOME_ROUTES.register);
      return;
    }
    if (joinById[id] && joinById[id].pending) return; // anti double-clic

    patchJoin(id, { pending: true, kind: "", message: "" });
    try {
      await joinEvent(id);
    } catch (err) {
      const problem = describeJoinError(err);
      patchJoin(id, { pending: false, kind: problem.kind, message: problem.text });
      if (problem.kind === "auth") {
        expire();
        setOpenId(null);
      } else if (problem.refresh) {
        loadDetails(id); // relit l'état réel (complet, déjà inscrit, annulé...)
      }
      return;
    }

    // Succès confirmé par le backend : les compteurs viennent du serveur, pas d'un calcul local
    const refreshed = await loadDetails(id);
    if (!refreshed) {
      patchDetails(id, { data: { ...(detailsById[id] && detailsById[id].data), participating: true } });
    }
    patchJoin(id, {
      pending: false,
      kind: "success",
      message: refreshed
        ? "Inscription confirmée !"
        : "Inscription confirmée, mais les places n'ont pas pu être actualisées.",
    });
  }

  const events = recent.data?.events || [];
  const mode = recent.data?.mode;

  // Reflet lumineux qui suit la souris sur l'image (aucun re-rendu React : variables CSS)
  function handleHeroMove(e) {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
  }

  return (
    <div className="home-page">
      <HomeHeader
        isVisitor={isVisitor}
        onLogin={() => navigate(HOME_ROUTES.login)}
        onRegister={() => navigate(HOME_ROUTES.register)}
      />
      <HomeNav onSelect={handleNavSelect} />

      <main className="content-band">
        <div className="home">
          <div className="home__hero" onPointerMove={handleHeroMove}>
            <div className="hero__copy">
              <h1>Jouez.<br />Bougez.<br /><em>Ensemble.</em></h1>
              <p>Trouvez un match près de chez vous, ou organisez le vôtre.</p>
              <div className="hero__actions">
                <button type="button" className="btn hero__cta" onClick={() => handleNavSelect("events")}>Voir les événements</button>
                <button type="button" className="btn hero__alt" onClick={() => handleNavSelect("organiser")}>Organiser un match</button>
              </div>
            </div>
            <ImagePlaceholder slot="main-image-1" className="home__image" />
            <span className="home__hero-glow" aria-hidden="true" />
          </div>

          <section className="home__events" aria-labelledby="recent-events-title">
            <h2 id="recent-events-title" className="section-title">
              {mode === "visitor" ? "RECENT EVENTS" : "RECOMMENDED FOR YOU"}
            </h2>
            {mode === "noPreferences" && (
              <p className="state-box">
                Choisissez vos sports préférés pour des recommandations personnalisées.{" "}
                <button type="button" className="btn btn--primary" onClick={() => props.onNavigate?.("profile", { open: "sport" })}>
                  Choisir mes sports
                </button>
              </p>
            )}

            {recent.loading ? (
              <div className="event-list" aria-busy="true">
                <span className="sr-only" role="status">Chargement...</span>
                {[0, 1, 2, 3].map((n) => (
                  <div key={n} className="skeleton event-skeleton" style={{ "--i": n }} aria-hidden="true" />
                ))}
              </div>
            ) : recent.error ? (
              <div className="state-box state-box--error" role="alert">
                <p>
                  {recent.error.status
                    ? "Une erreur est survenue. Veuillez réessayer."
                    : "Le serveur ne répond pas."}
                </p>
                <button type="button" className="btn btn--primary" onClick={recent.reload}>
                  Réessayer
                </button>
              </div>
            ) : events.length === 0 ? (
              <p className="state-box">
                {mode === "personalized"
                  ? "Aucun événement à venir pour vos sports préférés."
                  : "Aucun événement à venir pour le moment."}
              </p>
            ) : (
              <div className="event-list">
                {events.map((e, index) => (
                  <EventCard
                    key={e.id}
                    index={index}
                    event={e}
                    open={openId === e.id}
                    details={detailsById[e.id]}
                    join={joinById[e.id] || NO_JOIN}
                    onToggle={() => handleToggle(e.id)}
                    onJoin={() => handleJoin(e.id)}
                    onRetry={() => loadDetails(e.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="site-footer">© iSport</footer>
    </div>
  );
}

export default Home;
