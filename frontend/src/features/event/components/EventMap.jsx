import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";

// Carte en lecture seule : marqueur à l'emplacement de l'événement.
// Sans coordonnées valides (ou sans clé Google Maps), un message est affiché à la place ; l'adresse reste visible ailleurs.
function EventMap({ latitude, longitude }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const lat = Number(latitude);
  const lng = Number(longitude);
  const valid = latitude !== null && longitude !== null && Number.isFinite(lat) && Number.isFinite(lng);

  if (!valid) {
    return <p>Position sur la carte indisponible pour cet événement.</p>;
  }
  if (!apiKey) {
    return <p>Carte indisponible : clé Google Maps manquante (VITE_GOOGLE_MAPS_API_KEY).</p>;
  }

  const position = { lat, lng };

  return (
    <div style={{ height: "300px", width: "100%" }}>
      <APIProvider apiKey={apiKey}>
        <Map defaultCenter={position} defaultZoom={14}>
          <Marker position={position} />
        </Map>
      </APIProvider>
    </div>
  );
}

export default EventMap;
