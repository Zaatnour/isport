import HomeHeader from "../../features/home/components/HomeHeader";
import HomeNav from "../../features/home/components/HomeNav";
import NotificationBell from "../../features/communication/components/NotificationBell";
import { HOME_ROUTES } from "../../features/home/homeRoutes";
import "../../features/home/home.css";

// Cadre commun des pages connectées (wireframes) : bandeau, barre de navigation
// ACCUEIL / ÉVÉNEMENT / ORGANISER / PROFIL, indicateur de notifications, contenu de la page.
// Réutilise le bandeau, la navigation et les styles déjà créés pour l'accueil.
function AppLayout(props) {
  function handleSelect(key) {
    props.onNavigate(HOME_ROUTES[key]);
  }

  return (
    <div className="home-page">
      <HomeHeader isVisitor={false} />
      <HomeNav active={props.active} onSelect={handleSelect} />
      <NotificationBell onOpen={() => props.onNavigate("notifications")} />
      <main className="content-band">{props.children}</main>
    </div>
  );
}

export default AppLayout;
