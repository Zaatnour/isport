import { getEvents } from "../../event/api/eventApi";
import { getFavoriteSports } from "../../preferences/api/preferencesApi";
import { isFavoriteSport } from "../../event/utils/eventSearch";
import { getRecentEvents } from "./homeApi";

const LIMIT = 4;

// Accueil : événements à venir des sports préférés.
// mode : "visitor" (non connecté), "noPreferences" ou "personalized".
export async function getHomeEvents() {
  const visitor = async () => ({ mode: "visitor", events: await getRecentEvents() });
  if (!localStorage.getItem("token")) return visitor();
  try {
    const [events, sports] = await Promise.all([getEvents(), getFavoriteSports()]);
    const open = events.filter((e) => !e.past && !e.cancelled && !e.isOrganizer);
    if (sports.length === 0) return { mode: "noPreferences", events: open.slice(0, LIMIT) };
    return {
      mode: "personalized",
      events: open.filter((e) => isFavoriteSport(e.sport, sports)).slice(0, LIMIT),
    };
  } catch (err) {
    if (err.status === 401) return visitor(); // session expirée
    throw err;
  }
}
