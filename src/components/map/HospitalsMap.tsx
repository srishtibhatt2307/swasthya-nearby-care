import React, { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import type { Hospital } from "@/lib/sample-data";
import { useLocation } from "@/lib/location-context";
import { useTranslation } from "@/lib/i18n";

interface HospitalsMapProps {
  hospitals: Hospital[];
  selectedHospitalId?: string;
  onSelectHospital?: (hospital: Hospital) => void;
  height?: string;
}

export const HospitalsMap: React.FC<HospitalsMapProps> = ({
  hospitals,
  selectedHospitalId,
  onSelectHospital,
  height = "520px",
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<{ [id: string]: any }>({});
  const { location, getDistanceTo } = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    // Dynamically import Leaflet
    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Fix default icon path issues in Vite
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [location.latitude, location.longitude],
          zoom: 10,
          scrollWheelZoom: false,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 18,
        }).addTo(map);

        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current;

      // Clear existing markers
      Object.values(markersRef.current).forEach((m) => m.remove());
      markersRef.current = {};

      // Add user location marker
      const userIcon = L.divIcon({
        className: "ss-marker is-me",
        html: `<span></span>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const userMarker = L.marker([location.latitude, location.longitude], {
        icon: userIcon,
        zIndexOffset: 1000,
      }).addTo(map);

      userMarker.bindPopup(`
        <div style="font-family: inherit; font-size: 13px; line-height: 1.4;">
          <strong style="color: #0f766e;">📍 ${location.name}</strong><br/>
          <span style="color: #64748b;">${t("location.current")}</span>
        </div>
      `);
      markersRef.current["user-me"] = userMarker;

      // Add hospital markers
      hospitals.forEach((hospital) => {
        const isEmergency = hospital.open_24x7 && hospital.facilities.includes("emergency");
        const dist = getDistanceTo(hospital.latitude, hospital.longitude);

        let iconLabel = "H";
        if (hospital.facility_type === "phc") iconLabel = "P";
        else if (hospital.facility_type === "chc") iconLabel = "C";
        else if (hospital.facility_type === "clinic") iconLabel = "+";

        const customIcon = L.divIcon({
          className: `ss-marker ${isEmergency ? "is-emergency" : ""}`,
          html: `<span>${iconLabel}</span>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
          popupAnchor: [0, -32],
        });

        const marker = L.marker([hospital.latitude, hospital.longitude], {
          icon: customIcon,
        }).addTo(map);

        const typeLabel =
          hospital.facility_type === "hospital"
            ? t("type.hospital")
            : hospital.facility_type === "chc"
            ? t("type.short.chc")
            : hospital.facility_type === "phc"
            ? t("type.short.phc")
            : t("type.clinic");

        const popupContent = `
          <div style="font-family: inherit; min-width: 200px; padding: 2px;">
            <div style="font-weight: 700; font-size: 14px; margin-bottom: 2px; color: #0f172a;">${hospital.name}</div>
            <div style="font-size: 12px; color: #0f766e; font-weight: 600; margin-bottom: 4px;">
              ${typeLabel} • ${dist} km away
            </div>
            <div style="font-size: 11px; color: #475569; margin-bottom: 6px;">
              ${hospital.town}, ${hospital.district}
            </div>
            ${
              isEmergency
                ? `<div style="display:inline-block; font-size:10px; font-weight:700; color:#dc2626; background:#fee2e2; padding:2px 6px; border-radius:4px; margin-bottom:6px;">24x7 Emergency</div>`
                : ""
            }
            <div style="margin-top: 6px; border-top: 1px solid #e2e8f0; padding-top: 6px; display:flex; gap:8px;">
              <a href="/hospitals/${hospital.id}" style="color: #0d9488; font-weight: 700; font-size: 12px; text-decoration: none;">View Details &rarr;</a>
              ${hospital.phone ? `<a href="tel:${hospital.phone}" style="color: #0284c7; font-size: 12px; font-weight: 600; text-decoration: none;">Call</a>` : ""}
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSelectHospital) {
            onSelectHospital(hospital);
          }
        });

        markersRef.current[hospital.id] = marker;
      });

      // If hospitals exist, fit bounds
      if (hospitals.length > 0) {
        const group = L.featureGroup(Object.values(markersRef.current));
        map.fitBounds(group.getBounds().pad(0.15));
      }
    });

    return () => {
      isMounted = false;
    };
  }, [hospitals, location, selectedHospitalId]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-border shadow-sm">
      <div ref={mapContainerRef} style={{ height, width: "100%" }} />
      <div className="absolute bottom-3 left-3 z-[400] bg-card/90 backdrop-blur px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground shadow-sm flex items-center gap-3">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-emergency inline-block"></span>
          <span>Emergency 24x7</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-primary inline-block"></span>
          <span>Hospital / PHC</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-900 inline-block"></span>
          <span>You</span>
        </span>
      </div>
    </div>
  );
};
