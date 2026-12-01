import { useState } from "react";
import Event from "../../components/Event/Event";
import SignupModal from "../../../auth/components/SignupModal/SignupModal";
import styles from "./Events.module.css";

function Events() {
  const [afficherInscription, setAfficherInscription] = useState(false);

  // Données de test (à remplacer plus tard par l'appel au backend)
  const eventList = [
    { id: 1, titre: "Match de foot amical", sport: "Football", date: "12/12/2026", heure: "18:00", lieu: "Tunis" },
    { id: 2, titre: "Tournoi de tennis", sport: "Tennis", date: "15/12/2026", heure: "10:00", lieu: "La Marsa" },
    { id: 3, titre: "Footing du dimanche", sport: "Course", date: "20/12/2026", heure: "08:00", lieu: "Carthage" },
  ];

  function handleClick() {
    // Visiteur non connecté : on affiche le formulaire d'inscription
    setAfficherInscription(true);
  }

  return (
    <section className={styles.container}>
      <h1 className={styles.titre}>Événements à venir</h1>

      <div className={styles.liste}>
        {eventList.map((e) => (
          <Event
            key={e.id}
            titre={e.titre}
            sport={e.sport}
            date={e.date}
            heure={e.heure}
            lieu={e.lieu}
            onClick={handleClick}
          />
        ))}
      </div>

      {afficherInscription && (
        <SignupModal onClose={() => setAfficherInscription(false)} />
      )}
    </section>
  );
}

export default Events;