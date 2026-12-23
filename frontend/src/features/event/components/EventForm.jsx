import { useState } from "react";
import LocationPicker from "./LocationPicker";
import { createEvent } from "../api/eventApi";
import { SPORTS } from "../../../shared/constants/sports";

// Accepte "36.8065, 10.1815" (format copié depuis Google Maps)
function parseCoords(text) {
  const m = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const lat = parseFloat(m[1]);
  const lng = parseFloat(m[2]);
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function aujourdhui() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, "0");
  const jour = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mois}-${jour}`;
}

function EventForm(props) {
  const [title, setTitle] = useState("");
  const [sport, setSport] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [position, setPosition] = useState(null);
  const [location, setLocation] = useState("");
  const [coordsText, setCoordsText] = useState("");
  const [maxParticipants, setMaxParticipants] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({});

  // Méthode 1 : clic sur la carte
  function handleMapChange(pos) {
    setPosition(pos);
    setCoordsText(`${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`);
  }

  // Méthode 2 : coordonnées collées
  function handleCoordsChange(e) {
    const text = e.target.value;
    setCoordsText(text);
    setPosition(parseCoords(text)); // null si invalide
  }

  function validate() {
    const err = {};
    if (!title.trim()) err.title = "Le titre est obligatoire";
    if (!sport) err.sport = "Choisissez un sport";
    if (!date) err.date = "Choisissez une date";
    else if (date < aujourdhui()) err.date = "La date ne peut pas être dans le passé";
    if (!time) err.time = "Choisissez une heure";
    if (!location.trim()) err.place = "Indiquez le nom du lieu";
    if (!position) err.location = "Choisissez un lieu sur la carte ou collez des coordonnées valides";

    const max = Number(maxParticipants);
    if (!maxParticipants) err.maxParticipants = "Indiquez le nombre maximum de participants";
    else if (!Number.isInteger(max) || max < 2) err.maxParticipants = "Entrez un nombre entier d'au moins 2";

    return err;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    setErrors(err);
    if (Object.keys(err).length > 0) return;

    const data = {
      title: title.trim(),
      sport,
      date,
      time,
      location: location.trim(),
      latitude: position.lat,
      longitude: position.lng,
      maxParticipants: Number(maxParticipants),
      description: description.trim(),
    };
    console.log("Événement à envoyer :", data);

    try {
      await createEvent(data);
      alert("Événement créé avec succès !");
      props.onNavigate("events");
    } catch (error) {
      setErrors({
        serveur:
          error && error.status === 401
            ? "Votre session a expiré. Veuillez vous reconnecter."
            : "Le serveur ne répond pas ou a refusé la création",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>Informations générales</h2>

      <div>
        <label htmlFor="title">Titre de l'événement</label>
        <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <p>{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="sport">Sport</label>
        <select id="sport" value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="">-- Choisir un sport --</option>
          {SPORTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        {errors.sport && <p>{errors.sport}</p>}
      </div>

      <div>
        <label htmlFor="date">Date</label>
        <input id="date" type="date" min={aujourdhui()} value={date} onChange={(e) => setDate(e.target.value)} />
        {errors.date && <p>{errors.date}</p>}
      </div>

      <div>
        <label htmlFor="time">Heure de début</label>
        <input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        {errors.time && <p>{errors.time}</p>}
      </div>

      <h2>Localisation</h2>
      <p>Cliquez sur la carte pour placer le marqueur, ou collez les coordonnées copiées depuis Google Maps.</p>

      <div>
        <label htmlFor="place">Nom du lieu</label>
        <input id="place" type="text" maxLength={255} placeholder="Stade municipal de Bizerte"
          value={location} onChange={(e) => setLocation(e.target.value)} />
        {errors.place && <p>{errors.place}</p>}
      </div>

      <LocationPicker position={position} onChange={handleMapChange} />

      <div>
        <label htmlFor="coords">Coordonnées GPS (latitude, longitude)</label>
        <input
          id="coords"
          type="text"
          placeholder="36.8065, 10.1815"
          value={coordsText}
          onChange={handleCoordsChange}
        />
        {position && <p>Latitude : {position.lat} | Longitude : {position.lng}</p>}
        {errors.location && <p>{errors.location}</p>}
      </div>

      <h2>Participants</h2>
      <div>
        <label htmlFor="max">Nombre maximum de participants</label>
        <input
          id="max"
          type="number"
          min="2"
          step="1"
          value={maxParticipants}
          onChange={(e) => setMaxParticipants(e.target.value)}
        />
        {errors.maxParticipants && <p>{errors.maxParticipants}</p>}
      </div>

      <h2>Détails de l'événement</h2>
      <div>
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows="6"
          placeholder="Objectifs, déroulement, conditions de participation, informations utiles..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {errors.serveur && <p>{errors.serveur}</p>}

      <button type="submit" className="btn btn--primary">Créer l'événement</button>
    </form>
  );
}

export default EventForm;