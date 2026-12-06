function EventDetails(props) {
  const e = props.event;

  return (
    <div>
      <h3>{e.title}</h3>
      <p>Sport : {e.sport}</p>
      <p>Date : {e.date} à {e.time}</p>
      <p>Lieu : {e.location}</p>
      {e.description && <p>{e.description}</p>}
      <button type="button" onClick={props.onClose}>
        Fermer
      </button>
    </div>
  );
}

export default EventDetails;
