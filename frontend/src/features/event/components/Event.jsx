import styles from "./Event.module.css";

function Event(props) {
  return (
    <div className={styles.event} onClick={props.onClick}>
      <h2 className={styles.titre}>{props.titre}</h2>
      <p className={styles.sport}>{props.sport}</p>
      <p className={styles.infos}>
        {props.date} à {props.heure} - {props.lieu}
      </p>
      <button>Voir l'événement</button>
    </div>
  );
}

export default Event;