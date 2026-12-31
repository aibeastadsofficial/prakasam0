"use client";

import React, { useEffect, useRef } from "react";
import boundaryData from "@/data/prakasam-boundary.json";
import { PRAKASAM_MANDALS } from "@/data/prakasam-mandals";
import type { BusinessRecord } from "@/lib/types";

export function PrakasamMap({ businesses }: { businesses: BusinessRecord[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);

  useEffect(() => {
    let mounted = true;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import("leaflet")).default;

      if (!mounted || !containerRef.current) return;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      const map = L.map(containerRef.current, {
        center: [15.53, 79.88],
        zoom: 9,
        scrollWheelZoom: true,
      });
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      // Draw official Prakasam District boundary polygon
      const geoLayer = L.geoJSON(boundaryData.geojson as GeoJSON.GeoJsonObject, {
        style: {
          color: "#2563EB",
          weight: 2.5,
          fillColor: "#2563EB",
          fillOpacity: 0.05,
        },
      }).addTo(map);

      try {
        map.fitBounds(geoLayer.getBounds(), { padding: [20, 20] });
      } catch {
        // Fallback center already set
      }

      // Add subtle mandal center markers
      for (const m of PRAKASAM_MANDALS) {
        L.circleMarker([m.latitude, m.longitude], {
          radius: 4,
          color: "#0F172A",
          fillColor: "#0F172A",
          fillOpacity: 0.7,
          weight: 1,
        })
          .bindTooltip(`${m.name} (${m.revenueDivision})`, { direction: "top" })
          .addTo(map);
      }

      // Add business markers
      for (const b of businesses) {
        if (b.latitude == null || b.longitude == null) continue;
        const phoneHtml = b.phone ? `<br/>Phone: ${b.phone}` : "<br/>Phone: Not Available";
        const webHtml = b.website
          ? `<br/><a href="${b.website}" target="_blank" rel="noopener noreferrer" style="color:#2563EB">Website</a>`
          : "<br/>Website: Not Available";
        const mapHtml = b.google_maps_url
          ? ` • <a href="${b.google_maps_url}" target="_blank" rel="noopener noreferrer" style="color:#2563EB">Google Maps</a>`
          : "";

        L.circleMarker([b.latitude, b.longitude], {
          radius: 6,
          color: "#FFFFFF",
          weight: 1.5,
          fillColor: b.website ? "#2563EB" : "#D97706",
          fillOpacity: 0.9,
        })
          .bindPopup(
            `<div style="font-size:12px;line-height:1.4">
              <strong>${b.name}</strong><br/>
              ${b.category?.name || "Business"} • ${b.mandal?.name || "Prakasam"}
              ${phoneHtml}${webHtml}${mapHtml}
            </div>`
          )
          .addTo(map);
      }
    }

    initMap();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [businesses]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        crossOrigin=""
      />
      <div ref={containerRef} className="h-[540px] w-full z-10" />
    </div>
  );
}
