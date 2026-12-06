import { useState } from "react";
import { useApi } from "../../../shared/hooks/useApi";
import AsyncContent from "../../../shared/components/AsyncContent";
import { getProfile } from "../api/profileApi";
import {
  getMyParticipations,
  getDiscoverEvents,
} from "../../participation/api/participationApi";
import ProfilePhoto from "../components/ProfilePhoto";
import ProfileStats from "../components/ProfileStats";
import MyParticipations from "../components/MyParticipations";
import DiscoverEvents from "../components/DiscoverEvents";
import EventDetails from "../components/EventDetails";

function Profile() {
  const profile = useApi(getProfile);
  const participations = useApi(getMyParticipations);
  const discover = useApi(getDiscoverEvents);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Après avoir rejoint un événement : statistiques et deux listes changent
  function handleJoined() {
    setSelectedEvent(null);
    profile.reload();
    participations.reload();
    discover.reload();
  }

  return (
    <div>
      <h1>Mon profil</h1>

      <AsyncContent
        loading={profile.loading}
        error={profile.error}
        onRetry={profile.reload}
      >
        {profile.data && (
          <div>
            <ProfilePhoto
              photoUrl={profile.data.photoUrl}
              username={profile.data.username}
              onChanged={profile.reload}
            />
            <ProfileStats
              created={profile.data.createdEventsCount}
              joined={profile.data.joinedEventsCount}
            />
          </div>
        )}
      </AsyncContent>

      {selectedEvent && (
        <EventDetails
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}

      <MyParticipations
        events={participations.data}
        loading={participations.loading}
        error={participations.error}
        onRetry={participations.reload}
        onSelect={setSelectedEvent}
      />

      <DiscoverEvents
        events={discover.data}
        loading={discover.loading}
        error={discover.error}
        onRetry={discover.reload}
        onSelect={setSelectedEvent}
        onJoined={handleJoined}
      />
    </div>
  );
}

export default Profile;
