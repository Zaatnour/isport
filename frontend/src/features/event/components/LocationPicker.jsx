import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import { markerIcon, TILE_URL, ATTRIBUTION } from "./leafletSetup";

const TUNIS = { lat: 36.8065, lng: 10.1815 };

// Place le marqueur au clic
function Clic({ onChange }) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng.wrap();
      onChange({ lat, lng });
    },
  });
  return null;
}

// Recentre la carte quand la position change (ex. coordonnées collées)
function Recentrer({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.panTo(position);
  }, [map, position]);
  return null;
}

function LocationPicker({ position, onChange }) {
  return (
    <div style={{ height: "350px", width: "100%", isolation: "isolate" }}>
      <MapContainer center={position || TUNIS} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} />
        <Clic onChange={onChange} />
        <Recentrer position={position} />
        {position && <Marker position={position} icon={markerIcon} />}
      </MapContainer>
    </div>
  );
}

export default LocationPicker;