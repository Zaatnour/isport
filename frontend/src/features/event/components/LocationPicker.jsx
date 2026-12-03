import { useEffect } from "react";
import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";

const TUNIS = { lat: 36.8065, lng: 10.1815 };

// Recentre la carte quand la position change (ex. coordonnées collées)
function Recentrer({ position }) {
  const map = useMap();
  useEffect(() => {
    if (map && position) map.panTo(position);
  }, [map, position]);
  return null;
}

function LocationPicker({ position, onChange }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return <p>Carte indisponible : clé Google Maps manquante (VITE_GOOGLE_MAPS_API_KEY).</p>;
  }

  function handleClick(e) {
    const latLng = e.detail.latLng;
    if (latLng) onChange({ lat: latLng.lat, lng: latLng.lng });
  }

  return (
    <div style={{ height: "350px", width: "100%" }}>
      <APIProvider apiKey={apiKey}>
        <Map defaultCenter={position || TUNIS} defaultZoom={12} onClick={handleClick}>
          {position && <Marker position={position} />}
          <Recentrer position={position} />
        </Map>
      </APIProvider>
    </div>
  );
}

export default LocationPicker;