import EventForm from "../components/EventForm";

// Page ORGANISER : formulaire de création d'un événement.
function CreateEvent(props) {
  return (
    <section>
      <h1>Créer un événement</h1>
      <EventForm onNavigate={props.onNavigate} />
    </section>
  );
}

export default CreateEvent;
