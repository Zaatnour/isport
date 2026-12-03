import { Link } from "react-router-dom";
import Event from "../components/Event";

function Events() {
  // Données de test (à remplacer plus tard par l'appel au backend)
  const eventList = [
    { id: 1, titre: "Match de foot amical", sport: "Football", date: "12/12/2026", heure: "18:00", lieu: "Tunis" },
    { id: 2, titre: "Tournoi de tennis", sport: "Tennis", date: "15/12/2026", heure: "10:00", lieu: "La Marsa" },
    { id: 3, titre: "Footing du dimanche", sport: "Course", date: "20/12/2026", heure: "08:00", lieu: "Carthage" },
  ];

  return (
    <section>
      <h1>Événements à venir</h1>
      <Link to="/events/new">Créer un événement</Link>

      {eventList.map((e) => (
        <Event
          key={e.id}
          titre={e.titre}
          sport={e.sport}
          date={e.date}
          heure={e.heure}
          lieu={e.lieu}
          onClick={() => console.log("Événement cliqué", e.id)}
        />
      ))}
    </section>
  );
}

export default Events;