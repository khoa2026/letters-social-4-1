import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]
const PLACEHOLDER_TOKEN = "pk.DAN_TOKEN_PUBLIC_CUA_BAN";

function MapView({ onLocationChange, initialLocation = null, compact = false }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialCenterRef = useRef(
    initialLocation ? [initialLocation.lng, initialLocation.lat] : HCM
  );
  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const token = rawToken && rawToken !== PLACEHOLDER_TOKEN ? rawToken : "";

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const startCenter = initialCenterRef.current;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: startCenter,
      zoom: 11,
      scrollZoom: !compact,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(startCenter)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
    });
    map.addControl(geocoder, "top-left");

    function handleGeocoderResult(event) {
      if (!event?.result?.center) return;
      const [lng, lat] = event.result.center;
      const name = event.result.place_name || event.result.text || "";
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, name });
    }
    geocoder.on("result", handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, name: "" });
    }
    map.on("click", selectPoint);

    return () => {
      geocoder.off("result", handleGeocoderResult);
      map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, compact]);

  if (!token) {
    return (
      <p className="map-token-alert" role="alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN.
      </p>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`map-container ${compact ? "map-container-compact" : ""}`}
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
