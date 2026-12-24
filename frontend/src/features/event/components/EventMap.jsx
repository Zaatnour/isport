import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { markerIcon, TILE_URL, ATTRIBUTION } from "./leafletSetup";

// Carte en lecture seule : marqueur à l'emplacement de l'événement.
// Sans coordonnées valides un message est affiché à la place ; l'adresse reste visible ailleurs.
function EventMap({ latitude, longitude }) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const valid = latitude !== null && longitude !== null && Number.isFinite(lat) && Number.isFinite(lng);

  if (!valid) {
    return <p>Position sur la carte indisponible pour cet événement.</p>;
  }
  const position = { lat, lng };

  return (
    <div style={{ flex: 1, minHeight: "320px", position: "relative", isolation: "isolate" }}>
      <MapContainer key={`${lat},${lng}`} center={position} zoom={14} style={{ position: "absolute", inset: 0 }}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <Marker position={position} icon={markerIcon} />
      </MapContainer>
    </div>
  );
}

export default EventMap;