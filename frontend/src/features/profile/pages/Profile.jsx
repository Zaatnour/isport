import { useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getProfile, getHistory } from "../api/profileApi";
import { getFavoriteSports } from "../../preferences/api/preferencesApi";
import FavoriteSports from "../../preferences/components/FavoriteSports";
import ProfilePhoto from "../components/ProfilePhoto";
import ProfileStats from "../components/ProfileStats";
import MyParticipations from "../components/MyParticipations";
import PasswordForm from "../components/PasswordForm";
import EditProfileForm from "../components/EditProfileForm";
import EventTile from "../components/EventTile";
import Menu from "../components/Menu";
import Modal from "../components/Modal";
import "../profile.css";

const PANELS = { sport: "Sports préférés", security: "Sécurité", edit: "Modifier le profil" };

function Profile({ onNavigate, open }) {
  const profile = useApi(getProfile);
  const history = useApi(getHistory);
  const favorites = useApi(getFavoriteSports);
  const [panel, setPanel] = useState(open || null);
  const [tab, setTab] = useState("done");

  // Participations de l'utilisateur uniquement (les événements créés ont le rôle ORGANIZER).
  const mine = (history.data || []).filter((e) => e.role === "PARTICIPANT" && !e.left);
  const upcoming = mine.filter((e) => !e.past && !e.cancelled);
  const past = mine
    .filter((e) => (tab === "done" ? e.past && !e.cancelled : e.cancelled))
    .reverse();
  const openEvent = (e) => onNavigate("event-details", { eventId: e.id });
  const user = profile.data;

  function logout() {
    localStorage.removeItem("token");
    onNavigate("login");
  }

  return (
    <div className="profile">
      <div className="profile__bar">
        <h1>Mon profil</h1>
        <Menu
          label="Paramètres"
          className="icon-btn icon-btn--gear"
          trigger="⚙"
          items={[
            ...Object.entries(PANELS).map(([key, text]) => [text, () => setPanel(key)]),
            ["Se déconnecter", logout],
          ]}
        />
      </div>

      <AsyncContent loading={profile.loading && !user} error={profile.error} onRetry={profile.reload}>
        {user && (
          <section className="profile__card" aria-label="Informations personnelles">
            <ProfilePhoto photoUrl={user.photoUrl} username={user.username} onChanged={profile.reload} />
            <div className="profile__info">
              <p className="profile__name">{user.username}</p>
              {favorites.data?.length > 0 && <p>Sports préférés : <strong>{favorites.data.join(", ")}</strong></p>}
              <p className="profile__bio">{user.bio || "Aucune biographie pour le moment."}</p>
            </div>
            <ProfileStats created={user.createdEventsCount} joined={user.joinedEventsCount} />
          </section>
        )}
      </AsyncContent>

      <AsyncContent loading={history.loading && !history.data} error={history.error} onRetry={history.reload}>
        <MyParticipations events={upcoming} onOpen={openEvent} />
        <section>
          <h2>Historique</h2>
          {[["done", "Terminés"], ["cancelled", "Annulés"]].map(([key, text]) => (
            <button key={key} type="button" className="btn btn--small" aria-pressed={tab === key} onClick={() => setTab(key)}>
              {text}
            </button>
          ))}
          {past.length === 0 ? (
            <p className="state-box">{tab === "done" ? "Aucun événement terminé." : "Aucun événement annulé."}</p>
          ) : (
            <div className="tiles">
              {past.map((e) => <EventTile key={e.id} event={e} showOrganizer onOpen={openEvent} />)}
            </div>
          )}
          <button type="button" className="btn btn--small" onClick={() => onNavigate("history")}>
            Historique complet
          </button>
        </section>
      </AsyncContent>

      {panel && (
        <Modal title={PANELS[panel]} onClose={() => setPanel(null)}>
          {panel === "sport" && <FavoriteSports onSaved={favorites.reload} />}
          {panel === "security" && <PasswordForm />}
          {panel === "edit" && user && <EditProfileForm profile={user} onSaved={profile.reload} />}
        </Modal>
      )}
    </div>
  );
}

export default Profile;
