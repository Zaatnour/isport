import { useState } from "react";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Profile from "./features/profile/pages/Profile";
import History from "./features/profile/pages/History";
import Home from "./features/home/pages/Home";
import About from "./features/home/pages/About";
import Events from "./features/event/pages/Events";
import EventDetail from "./features/event/pages/EventDetail";
import CreateEvent from "./features/event/pages/CreateEvent";
import Notifications from "./features/communication/pages/Notifications";
import AppLayout from "./shared/components/AppLayout";

// Destinations de l'application. L'accueil (home, login, register, events, organiser, profile)
// les demande via features/home/homeRoutes.js ; les autres pages naviguent entre elles avec
// onNavigate(destination, params) (ex. onNavigate("event-details", { eventId })).
const KNOWN_VIEWS = [
  "home", "login", "register",
  "events", "event-details", "organiser",
  "profile", "history", "notifications", "about",
];

// Élément actif de la barre de navigation pour chaque page connectée ("" = aucun)
const NAV_ACTIVE = {
  events: "events",
  "event-details": "events",
  organiser: "organiser",
  profile: "profile",
  history: "profile",
  notifications: "",
  about: "",
};

function App() {
  const [route, setRoute] = useState({ view: "organiser", params: {} });
  const { view, params } = route;

  // Lu à chaque rendu : reste juste si l'accueil retire un token refusé par le serveur
  const connected = Boolean(localStorage.getItem("token"));

  function handleNavigate(destination, destinationParams = {}) {
    if (KNOWN_VIEWS.includes(destination)) {
      setRoute({ view: destination, params: destinationParams });
    }
  }

  // Pages publiques : accueil (avec son propre en-tête), inscription, connexion
  if (view === "home") {
    return <Home onNavigate={handleNavigate} />;
  }

  if (view === "register") {
    return <Register onNavigate={handleNavigate} />;
  }

  if (view === "login" || !connected) {
    return (
      <Login
        onNavigate={handleNavigate}
        // Après connexion : retour à l'accueil, ou à la page demandée si elle était protégée
        onSuccess={() => handleNavigate(view === "login" ? "home" : view, params)}
      />
    );
  }

  let page = null;
  if (view === "events") page = <Events onNavigate={handleNavigate} />;
  if (view === "event-details") {
    page = <EventDetail key={params.eventId} eventId={params.eventId} onNavigate={handleNavigate} />;
  }
  if (view === "organiser") page = <CreateEvent onNavigate={handleNavigate} />;
  if (view === "profile") page = <Profile onNavigate={handleNavigate} open={params.open} />;
  if (view === "history") page = <History onNavigate={handleNavigate} />;
  if (view === "notifications") page = <Notifications onNavigate={handleNavigate} />;
  if (view === "about") page = <About />;

  return (
    <AppLayout key={view} active={NAV_ACTIVE[view]} onNavigate={handleNavigate}>
      {page}
    </AppLayout>
  );
}

export default App;
