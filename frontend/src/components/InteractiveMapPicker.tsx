"use client";

import React, { useEffect, useRef, useState } from "react";
import { MapPin, Navigation, Compass, Layers, CheckCircle2 } from "lucide-react";

interface InteractiveMapPickerProps {
  latitude: number;
  longitude: number;
  selectedWardName?: string;
  onLocationChange: (lat: number, lng: number, wardName?: string, addressHint?: string) => void;
  height?: string;
}

export default function InteractiveMapPicker({
  latitude,
  longitude,
  selectedWardName,
  onLocationChange,
  height = "380px",
}: InteractiveMapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const geoJsonLayerRef = useRef<any>(null);

  const [wardsData, setWardsData] = useState<any>(null);
  const [currentWard, setCurrentWard] = useState<string>(selectedWardName || "Shivajinagar - Ghole Road");
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  // Load Pune wards GeoJSON
  useEffect(() => {
    fetch("/pune_wards.geojson")
      .then((res) => res.json())
      .then((data) => setWardsData(data))
      .catch((err) => console.warn("Could not load wards GeoJSON:", err));
  }, []);

  // Ray-casting point-in-polygon helper
  const detectWardFromCoordinates = (lat: number, lng: number, geojson: any): string => {
    if (!geojson || !geojson.features) return "Pune Municipal Area";
    for (const feature of geojson.features) {
      const coords = feature.geometry.coordinates[0]; // exterior ring
      let inside = false;
      for (let i = 0, j = coords.length - 1; i < coords.length; j = i++) {
        const xi = coords[i][0], yi = coords[i][1]; // xi = lng, yi = lat
        const xj = coords[j][0], yj = coords[j][1];
        const intersect = yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
      }
      if (inside) {
        return feature.properties.ward_name;
      }
    }
    return "Pune Municipal Area";
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    // Dynamically import Leaflet to avoid SSR window errors
    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Fix Leaflet's default icon image path issues in bundlers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      // Custom pulsating Civic Blue Pin Icon
      const customPinIcon = L.divIcon({
        className: "custom-civic-pin",
        html: `
          <div style="position: relative; transform: translate(-50%, -100%); cursor: grab;">
            <div style="
              width: 36px; 
              height: 36px; 
              background: #026bc9; 
              border: 3px solid #ffffff; 
              border-radius: 50% 50% 50% 0; 
              transform: rotate(-45deg); 
              display: flex; 
              align-items: center; 
              justify-content: center;
              box-shadow: 0 4px 12px rgba(2, 107, 201, 0.45);
            ">
              <div style="
                width: 12px; 
                height: 12px; 
                background: white; 
                border-radius: 50%; 
                transform: rotate(45deg);
              "></div>
            </div>
            <div style="
              position: absolute; 
              bottom: -4px; 
              left: 50%; 
              transform: translateX(-50%); 
              width: 14px; 
              height: 4px; 
              background: rgba(0,0,0,0.25); 
              border-radius: 50%;
              filter: blur(1px);
            "></div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      // Avoid re-initialization
      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [latitude, longitude],
          zoom: 14,
          zoomControl: false,
        });

        // Add standard OpenStreetMap tiles
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        // Position zoom control at top right
        L.control.zoom({ position: "topright" }).addTo(map);

        // Add Draggable Marker
        const marker = L.marker([latitude, longitude], {
          draggable: true,
          icon: customPinIcon,
        }).addTo(map);

        marker.bindPopup("<strong>Report Location</strong><br>Drag pin or tap map to adjust").openPopup();

        // Listen for marker dragend
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          handleLocationUpdate(pos.lat, pos.lng);
        });

        // Listen for clicks on the map to relocate marker
        map.on("click", (e: any) => {
          marker.setLatLng(e.latlng);
          handleLocationUpdate(e.latlng.lat, e.latlng.lng);
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        setMapLoaded(true);
      }
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Overlay Pune Ward Boundaries GeoJSON
  useEffect(() => {
    if (!mapInstanceRef.current || !wardsData || !window) return;

    import("leaflet").then((L) => {
      if (!mapInstanceRef.current) return;

      if (geoJsonLayerRef.current) {
        mapInstanceRef.current.removeLayer(geoJsonLayerRef.current);
      }

      const layer = L.geoJSON(wardsData, {
        style: (feature: any) => ({
          color: "#026bc9",
          weight: 2,
          opacity: 0.65,
          dashArray: "4, 6",
          fillColor: "#38bdf8",
          fillOpacity: 0.08,
        }),
        onEachFeature: (feature: any, featureLayer: any) => {
          if (feature.properties && feature.properties.ward_name) {
            featureLayer.bindTooltip(
              `<strong>${feature.properties.ward_name}</strong><br><span style="font-size:11px">PMC Ward ${feature.properties.ward_number}</span>`,
              { sticky: true, className: "ward-map-tooltip" }
            );
          }
        },
      }).addTo(mapInstanceRef.current);

      geoJsonLayerRef.current = layer;
    });
  }, [wardsData, mapLoaded]);

  // Sync external coordinate updates
  useEffect(() => {
    if (markerRef.current && mapInstanceRef.current) {
      const cur = markerRef.current.getLatLng();
      if (Math.abs(cur.lat - latitude) > 0.0001 || Math.abs(cur.lng - longitude) > 0.0001) {
        markerRef.current.setLatLng([latitude, longitude]);
        mapInstanceRef.current.panTo([latitude, longitude], { animate: true });
      }
    }
  }, [latitude, longitude]);

  const handleLocationUpdate = (lat: number, lng: number) => {
    const wardName = detectWardFromCoordinates(lat, lng, wardsData);
    setCurrentWard(wardName);
    onLocationChange(lat, lng, wardName, `Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)} (Pune)`);
  };

  const locateUserGPS = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsLocating(false);
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setLatLng([lat, lng]);
            mapInstanceRef.current.setView([lat, lng], 16, { animate: true });
          }
          handleLocationUpdate(lat, lng);
        },
        (err) => {
          setIsLocating(false);
          console.warn("Geolocation failed or denied, centering on Pune Central:", err);
          if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setLatLng([18.5284, 73.8425]);
            mapInstanceRef.current.setView([18.5284, 73.8425], 15, { animate: true });
          }
          handleLocationUpdate(18.5284, 73.8425);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    } else {
      setIsLocating(false);
    }
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 flex flex-col">
      
      {/* Top Map Action Bar */}
      <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-blue-600" />
            <span>Interactive Pune Map</span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 hidden sm:inline">Tap map or drag pin to position</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Detected Ward Badge */}
          <div className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 font-bold text-xs flex items-center gap-1.5 shadow-sm">
            <CheckCircle2 className="w-3 h-3 text-blue-600 shrink-0" />
            <span className="truncate max-w-[180px] sm:max-w-none">{currentWard}</span>
          </div>

          {/* GPS Current Location button */}
          <button
            type="button"
            onClick={locateUserGPS}
            disabled={isLocating}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow transition-all active:scale-95 disabled:opacity-60"
            title="Snap pin to your device GPS location"
          >
            <Navigation className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
            <span>{isLocating ? "Locating..." : "My GPS"}</span>
          </button>
        </div>
      </div>

      {/* Leaflet Map Div */}
      <div
        ref={mapContainerRef}
        style={{ height, width: "100%" }}
        className="relative z-10 focus:outline-none"
      />

      {/* Bottom Coordinates & Helper strip */}
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2 z-20">
        <div>
          Pinned at: <span className="font-mono font-bold text-slate-700">{latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          <span>Blue dashed lines indicate PMC Administrative Ward boundaries</span>
        </div>
      </div>

    </div>
  );
}
