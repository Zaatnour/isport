import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getProfile } from "../api/profileApi";
import { getMyParticipations } from "../../participation/api/participationApi";
import { getFavoriteSports } from "../../preferences/api/preferencesApi";
import ProfilePhoto from "../components/ProfilePhoto";
import ProfileStats from "../components/ProfileStats";
import MyParticipations from "../components/MyParticipations";
import PasswordForm from "../components/PasswordForm";
import FavoriteSports from "../../preferences/components/FavoriteSports";

// Page PROFIL : informations personnelles, photo, sports préférés, statistiques,
// événements auxquels l'utilisateur participe et accès à l'historique.
function Profile(props) {
  const profile = useApi(getProfile);
  const participations = useApi(getMyParticipations);
  const favorites = useApi(getFavoriteSports);

  const favoriteSports = favorites.data || [];

  return (
    <div>
      <h1>Mon profil</h1>

      <AsyncContent loading={profile.loading && !profile.data} error={profile.error} onRetry={profile.reload}>
        {profile.data && (
          <section aria-label="Informations personnelles">
            <ProfilePhoto
              photoUrl={profile.data.photoUrl}
              username={profile.data.username}
              onChanged={profile.reload}
            />
            {profile.data.email && <p>E-mail : {profile.data.email}</p>}
            {profile.data.bio && <p>{profile.data.bio}</p>}

            {favoriteSports.length > 0 && (
              <div>
                <p>Sports préférés :</p>
                {/* Texte défilant de gauche à droite (wireframe), sans CSS */}
                <marquee direction="right">{favoriteSports.join("  •  ")}</marquee>
              </div>
            )}

            <ProfileStats
              created={profile.data.createdEventsCount}
              joined={profile.data.joinedEventsCount}
            />
          </section>
        )}
      </AsyncContent>

      <MyParticipations
        events={participations.data}
        loading={participations.loading && !participations.data}
        error={participations.error}
        onRetry={participations.reload}
        onSelect={(e) => props.onNavigate("event-details", { eventId: e.id })}
      />

      <button type="button" className="btn btn--primary" onClick={() => props.onNavigate("history")}>
        HISTORIQUE
      </button>

      <AsyncContent loading={favorites.loading && !favorites.data} error={favorites.error} onRetry={favorites.reload}>
        {favorites.data && (
          <FavoriteSports key={favoriteSports.join("|")} initial={favoriteSports} onSaved={favorites.reload} />
        )}
      </AsyncContent>

      <PasswordForm />
    </div>
  );
}

export default Profile;
