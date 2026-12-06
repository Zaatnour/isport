function Event(props) {
  return (
    <div onClick={props.onClick}>
      <h2>{props.titre}</h2>
      <p>{props.sport}</p>
      <p>
        {props.date} à {props.heure} - {props.lieu}
      </p>
      <button>Voir l'événement</button>
      <hr />
    </div>
  );
}

export default Event;