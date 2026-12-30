import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";

const PLACEHOLDER_TOKEN = "pk.DAN_TOKEN_PUBLIC_CUA_BAN";

function PostLocationMap({ location }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const token = rawToken && rawToken !== PLACEHOLDER_TOKEN ? rawToken : "";
  const lng = location?.lng;
  const lat = location?.lat;
  const locationName = location?.name || "";
  const locationZoom =
    typeof location?.zoom === "number" ? location.zoom : 14;

  useEffect(() => {
    if (
      !token ||
      !containerRef.current ||
      typeof lng !== "number" ||
      typeof lat !== "number"
    ) {
      return;
    }

    const coords = [lng, lat];
    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: coords,
      zoom: locationZoom,
      language: "vi",
      scrollZoom: false,
    });
    mapRef.current = map;
    map.addControl(
      new mapboxgl.NavigationControl({ showCompass: false }),
      "top-right"
    );

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(coords)
      .addTo(map);

    if (locationName) {
      const popup = new mapboxgl.Popup({ offset: 24 }).setText(locationName);
      marker.setPopup(popup);
    }
    markerRef.current = marker;

    function handleLoad() {
      map.resize();
    }
    map.on("load", handleLoad);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        map.resize();
      });
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver?.disconnect();
      map.off("load", handleLoad);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, lng, lat, locationName, locationZoom]);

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
      className="post-map-container"
      aria-label={
        locationName
          ? `Bản đồ vị trí bài viết tại ${locationName}`
          : "Bản đồ vị trí đính kèm của bài viết"
      }
    />
  );
}

export default PostLocationMap;
