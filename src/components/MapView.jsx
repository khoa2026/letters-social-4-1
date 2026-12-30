import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]
const PLACEHOLDER_TOKEN = "pk.DAN_TOKEN_PUBLIC_CUA_BAN";
const BROAD_AREA_TYPES = new Set([
  "country",
  "state",
  "province",
  "region",
  "city",
  "county",
  "municipality",
]);

function formatShortAddress(item) {
  if (item.name && item.display_name) {
    const parts = item.display_name
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.slice(0, 4).join(", ");
  }
  return item.display_name || item.name || "";
}

async function searchVietnamPlaces(query) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const params = new URLSearchParams({
      q: trimmed,
      format: "jsonv2",
      addressdetails: "1",
      countrycodes: "vn",
      "accept-language": "vi",
      limit: "6",
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
      { headers: { Accept: "application/json" } }
    );
    if (!response.ok) return [];

    const items = await response.json();
    if (!Array.isArray(items)) return [];

    return items
      .map((item) => {
        const lng = Number.parseFloat(item.lon);
        const lat = Number.parseFloat(item.lat);
        if (Number.isNaN(lng) || Number.isNaN(lat)) return null;

        const placeName = formatShortAddress(item);
        const shortText =
          item.name || placeName.split(",")[0]?.trim() || trimmed;
        const isBroad = BROAD_AREA_TYPES.has(item.addresstype);

        const feature = {
          id: `osm-${item.place_id}`,
          type: "Feature",
          place_type: [isBroad ? "place" : "poi"],
          text: shortText,
          place_name: placeName,
          center: [lng, lat],
          geometry: {
            type: "Point",
            coordinates: [lng, lat],
          },
          properties: {
            title: shortText,
            isBroad,
          },
        };

        // Chỉ gắn bbox cho khu vực rộng (tỉnh/thành phố); điểm cụ thể bay thẳng đến tâm ở mức zoom gần
        if (isBroad && Array.isArray(item.boundingbox) && item.boundingbox.length === 4) {
          const [south, north, west, east] = item.boundingbox.map(Number);
          if ([south, north, west, east].every((n) => !Number.isNaN(n))) {
            feature.bbox = [west, south, east, north];
          }
        }

        return feature;
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function reverseGeocodeVietnam(lng, lat, signal) {
  try {
    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(lat),
      lon: String(lng),
      zoom: "18",
      addressdetails: "1",
      "accept-language": "vi",
    });

    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
      { signal, headers: { Accept: "application/json" } }
    );
    if (!response.ok) return "";
    const data = await response.json();
    return formatShortAddress(data);
  } catch {
    return "";
  }
}

function MapView({ onLocationChange, initialLocation = null, compact = false }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const reverseControllerRef = useRef(null);
  const initialCenterRef = useRef(
    initialLocation ? [initialLocation.lng, initialLocation.lat] : HCM
  );
  const initialZoomRef = useRef(
    initialLocation?.zoom || (initialLocation ? 14 : 11)
  );
  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const token = rawToken && rawToken !== PLACEHOLDER_TOKEN ? rawToken : "";

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const startCenter = initialCenterRef.current;
    const startZoom = initialZoomRef.current;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: startCenter,
      zoom: startZoom,
      language: "vi",
      scrollZoom: !compact,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: false,
      showUserHeading: false,
    });
    map.addControl(geolocate, "top-right");

    const marker = new mapboxgl.Marker({
      color: "#e63946",
      draggable: true,
    })
      .setLngLat(startCenter)
      .addTo(map);
    markerRef.current = marker;

    function updatePickedPoint(lng, lat, explicitName = null, zoomOverride = null) {
      reverseControllerRef.current?.abort();
      marker.setLngLat([lng, lat]);
      const chosenZoom =
        zoomOverride || Math.max(15, Math.min(17, Math.round(map.getZoom())));

      if (explicitName !== null) {
        callbackRef.current?.({ lng, lat, name: explicitName, zoom: chosenZoom });
        return;
      }

      callbackRef.current?.({ lng, lat, name: "", zoom: chosenZoom });

      const controller = new AbortController();
      reverseControllerRef.current = controller;
      reverseGeocodeVietnam(lng, lat, controller.signal).then((resolvedName) => {
        if (!controller.signal.aborted && resolvedName) {
          callbackRef.current?.({
            lng,
            lat,
            name: resolvedName,
            zoom: chosenZoom,
          });
        }
      });
    }

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      countries: "vn",
      language: "vi",
      types: "poi,address,neighborhood,locality,place,district,region",
      proximity: { longitude: startCenter[0], latitude: startCenter[1] },
      trackProximity: true,
      reverseGeocode: true,
      limit: 6,
      zoom: 16,
      placeholder: "Tìm địa chỉ, địa điểm tại Việt Nam...",
      externalGeocoder: searchVietnamPlaces,
    });
    map.addControl(geocoder, "top-left");

    function handleGeocoderResult(event) {
      const result = event?.result;
      if (!result?.center) return;
      const [lng, lat] = result.center;
      const name = result.place_name || result.text || "";
      const isBroad =
        Boolean(result.properties?.isBroad) ||
        Boolean(
          result.place_type?.some((t) =>
            ["country", "region", "district", "place"].includes(t)
          )
        );
      const targetZoom = isBroad ? 13 : 16;

      marker.setLngLat([lng, lat]);
      if (!result.bbox) {
        map.flyTo({ center: [lng, lat], zoom: targetZoom, essential: true });
      }
      updatePickedPoint(lng, lat, name, targetZoom);
    }
    geocoder.on("result", handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      updatePickedPoint(lng, lat, null);
    }
    map.on("click", selectPoint);

    function handleMarkerDragEnd() {
      const { lng, lat } = marker.getLngLat();
      updatePickedPoint(lng, lat, null);
    }
    marker.on("dragend", handleMarkerDragEnd);

    function handleGeolocate(event) {
      const lng = event?.coords?.longitude;
      const lat = event?.coords?.latitude;
      if (typeof lng !== "number" || typeof lat !== "number") return;
      map.flyTo({ center: [lng, lat], zoom: 16, essential: true });
      updatePickedPoint(lng, lat, null, 16);
    }
    geolocate.on("geolocate", handleGeolocate);

    function handleMapLoad() {
      map.resize();
    }
    map.on("load", handleMapLoad);

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        map.resize();
      });
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      reverseControllerRef.current?.abort();
      resizeObserver?.disconnect();
      geocoder.off("result", handleGeocoderResult);
      map.off("click", selectPoint);
      map.off("load", handleMapLoad);
      marker.off("dragend", handleMarkerDragEnd);
      geolocate.off("geolocate", handleGeolocate);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token, compact]);

  // Đồng bộ khi người dùng đổi địa điểm mẫu từ dropdown trong lúc bản đồ đang mở
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (
      !map ||
      !marker ||
      !initialLocation ||
      typeof initialLocation.lng !== "number" ||
      typeof initialLocation.lat !== "number"
    ) {
      return;
    }

    const current = marker.getLngLat();
    const isDifferent =
      Math.abs(current.lng - initialLocation.lng) > 0.00001 ||
      Math.abs(current.lat - initialLocation.lat) > 0.00001;

    if (isDifferent) {
      const coords = [initialLocation.lng, initialLocation.lat];
      marker.setLngLat(coords);
      map.flyTo({
        center: coords,
        zoom: initialLocation.zoom || 14,
        essential: true,
      });
    }
  }, [initialLocation]);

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
