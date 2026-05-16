import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Calendar, Trophy, RefreshCw, AlertTriangle } from "lucide-react";

declare global {
  interface Window {
    L: any;
  }
}

interface Match {
  id: string;
  date: string;
  homeTeam: string;
  awayTeam: string;
  homeScore?: number | null;
  awayScore?: number | null;
  venue?: string | null;
  competition: string;
}

interface GeoMatch extends Match {
  lat: number;
  lng: number;
}

async function geocodeVenue(venue: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(venue + " stadio italia")}`,
      { headers: { "Accept-Language": "it" } }
    );
    const data = await res.json();
    if (data && data.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch (_) {}
  return null;
}

function loadLeaflet(): Promise<void> {
  return new Promise((resolve) => {
    if (window.L) return resolve();
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve();
    document.head.appendChild(script);
  });
}

export default function MapPage() {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const [geoMatches, setGeoMatches] = useState<GeoMatch[]>([]);
  const [geocoding, setGeocoding] = useState(false);
  const [geocoded, setGeocoded] = useState(0);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<GeoMatch | null>(null);

  const { data, isLoading, error } = useQuery<{ matches: Match[] }>({
    queryKey: ["matches-map"],
    queryFn: () => fetch("/api/matches?limit=200").then((r) => r.json()),
  });

  // Geocode venues
  useEffect(() => {
    if (!data?.matches) return;
    const withVenue = data.matches.filter((m) => m.venue && m.venue.trim().length > 2);
    if (withVenue.length === 0) return;
    setTotal(withVenue.length);
    setGeocoding(true);
    setGeocoded(0);

    let cancelled = false;
    (async () => {
      const results: GeoMatch[] = [];
      for (const match of withVenue) {
        if (cancelled) break;
        const coords = await geocodeVenue(match.venue!);
        if (coords) {
          results.push({ ...match, ...coords });
        }
        setGeocoded((n) => n + 1);
        // Rate limit: 1 req/sec Nominatim policy
        await new Promise((r) => setTimeout(r, 1100));
      }
      if (!cancelled) {
        setGeoMatches(results);
        setGeocoding(false);
      }
    })();

    return () => { cancelled = true; };
  }, [data?.matches]);

  // Init map
  useEffect(() => {
    loadLeaflet().then(() => {
      if (!mapRef.current || mapInstance.current) return;
      mapInstance.current = window.L.map(mapRef.current, {
        center: [42.5, 12.5],
        zoom: 6,
        zoomControl: true,
      });
      window.L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        {
          attribution: '© <a href="https://carto.com/">CARTO</a>',
          maxZoom: 19,
        }
      ).addTo(mapInstance.current);
    });
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Add markers when geoMatches changes
  useEffect(() => {
    if (!mapInstance.current || !window.L || geoMatches.length === 0) return;
    // Clear existing markers
    mapInstance.current.eachLayer((layer: any) => {
      if (layer instanceof window.L.Marker || layer instanceof window.L.CircleMarker) {
        mapInstance.current.removeLayer(layer);
      }
    });

    geoMatches.forEach((match) => {
      const marker = window.L.circleMarker([match.lat, match.lng], {
        radius: 8,
        fillColor: "#a3e635",
        color: "#000",
        weight: 1.5,
        opacity: 1,
        fillOpacity: 0.85,
      }).addTo(mapInstance.current);

      marker.bindTooltip(
        `<div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:600;color:#f8fafc;background:#12121a;border:1px solid #a3e635;border-radius:8px;padding:6px 10px;">
          ${match.homeTeam} vs ${match.awayTeam}<br/>
          <span style="color:#a3e635;font-size:11px;">${match.venue}</span>
        </div>`,
        { className: "leaflet-tooltip-custom", direction: "top", sticky: true }
      );

      marker.on("click", () => setSelected(match));
    });
  }, [geoMatches]);

  const matchesWithVenue = data?.matches?.filter((m) => m.venue) || [];
  const matchesWithoutVenue = data?.matches?.filter((m) => !m.venue) || [];

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", color: "#f8fafc", fontFamily: "Inter, sans-serif" }}>
      {/* Header */}
      <div style={{ padding: "20px 24px 0", maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: "0.05em", color: "#f8fafc", margin: 0 }}>
              MAPPA <span style={{ color: "#a3e635" }}>PARTITE</span>
            </h1>
            <p style={{ fontSize: "13px", color: "#475569", marginTop: "4px" }}>
              Distribuzione geografica delle trasferte osservate
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "20px", fontWeight: 700, fontFamily: "'Barlow Condensed', sans-serif", color: "#a3e635", margin: 0 }}>{geoMatches.length}</p>
              <p style={{ fontSize: "11px", color: "#475569", margin: 0 }}>posizioni trovate</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ fontSize: "20px", fontWeight: 700, fontFamily: "'Barlow Condensed', sans-serif", color: "#06b6d4", margin: 0 }}>{data?.matches?.length || 0}</p>
              <p style={{ fontSize: "11px", color: "#475569", margin: 0 }}>partite totali</p>
            </div>
          </div>
        </div>

        {/* Geocoding progress */}
        {geocoding && (
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
            <RefreshCw size={14} style={{ color: "#a3e635", animation: "spin 1s linear infinite" }} />
            <span style={{ fontSize: "13px", color: "#94a3b8" }}>
              Geocodifica stadi in corso… {geocoded}/{total}
            </span>
            <div style={{ flex: 1, height: "4px", background: "#1e1e2e", borderRadius: "2px", marginLeft: "8px" }}>
              <div style={{ height: "4px", background: "#a3e635", borderRadius: "2px", width: `${(geocoded / total) * 100}%`, transition: "width 0.3s" }} />
            </div>
          </div>
        )}

        {matchesWithoutVenue.length > 0 && !geocoding && (
          <div style={{ background: "#fb923c11", border: "1px solid #fb923c33", borderRadius: "10px", padding: "10px 14px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertTriangle size={13} style={{ color: "#fb923c" }} />
            <span style={{ fontSize: "12px", color: "#fb923c" }}>
              {matchesWithoutVenue.length} partite senza venue — aggiungi lo stadio nelle schede partita per visualizzarle sulla mappa.
            </span>
          </div>
        )}
      </div>

      {/* Map + sidebar */}
      <div style={{ display: "flex", gap: "16px", padding: "0 24px 24px", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Map */}
        <div style={{ flex: 1, borderRadius: "16px", overflow: "hidden", border: "1px solid #252532", minHeight: "540px", position: "relative" }}>
          {isLoading && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#12121a", zIndex: 10 }}>
              <div style={{ width: "24px", height: "24px", border: "2px solid #a3e635", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            </div>
          )}
          <div ref={mapRef} style={{ width: "100%", height: "100%", minHeight: "540px" }} />
        </div>

        {/* Sidebar */}
        <div style={{ width: "280px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Selected match detail */}
          {selected && (
            <div style={{ background: "#12121a", border: "1px solid #a3e635", borderRadius: "14px", padding: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", color: "#a3e635", fontFamily: "'Barlow Condensed', sans-serif" }}>PARTITA SELEZIONATA</span>
                <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: "16px", lineHeight: 1 }}>×</button>
              </div>
              <p style={{ fontSize: "16px", fontWeight: 700, fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", marginBottom: "4px" }}>
                {selected.homeTeam} <span style={{ color: "#a3e635" }}>vs</span> {selected.awayTeam}
              </p>
              {(selected.homeScore !== null && selected.homeScore !== undefined) && (
                <p style={{ fontSize: "22px", fontWeight: 800, fontFamily: "'Barlow Condensed', sans-serif", color: "#06b6d4", marginBottom: "8px" }}>
                  {selected.homeScore} – {selected.awayScore}
                </p>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <MapPin size={11} style={{ color: "#a3e635" }} />
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>{selected.venue}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Calendar size={11} style={{ color: "#06b6d4" }} />
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>{new Date(selected.date).toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric" })}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Trophy size={11} style={{ color: "#fb923c" }} />
                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>{selected.competition}</span>
                </div>
              </div>
              <a href={`/matches/${selected.id}`} style={{ display: "block", marginTop: "12px", padding: "8px", textAlign: "center", background: "#a3e63522", border: "1px solid #a3e63544", borderRadius: "8px", color: "#a3e635", fontSize: "12px", fontWeight: 700, fontFamily: "'Barlow Condensed', sans-serif", textDecoration: "none", letterSpacing: "0.05em" }}>
                APRI SCHEDA →
              </a>
            </div>
          )}

          {/* Match list */}
          <div style={{ background: "#12121a", border: "1px solid #252532", borderRadius: "14px", padding: "12px", flex: 1, overflowY: "auto", maxHeight: selected ? "320px" : "540px" }}>
            <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.08em", color: "#475569", fontFamily: "'Barlow Condensed', sans-serif", marginBottom: "10px" }}>
              PARTITE CON POSIZIONE ({geoMatches.length})
            </p>
            {geoMatches.length === 0 && !geocoding && (
              <p style={{ fontSize: "12px", color: "#333344", textAlign: "center", paddingTop: "20px" }}>
                {matchesWithVenue.length === 0 ? "Nessuna partita con venue." : "Geocodifica in attesa..."}
              </p>
            )}
            {geoMatches.map((m) => (
              <div
                key={m.id}
                onClick={() => {
                  setSelected(m);
                  mapInstance.current?.setView([m.lat, m.lng], 12);
                }}
                style={{
                  padding: "8px 10px",
                  borderRadius: "8px",
                  marginBottom: "6px",
                  cursor: "pointer",
                  background: selected?.id === m.id ? "#a3e63511" : "transparent",
                  border: `1px solid ${selected?.id === m.id ? "#a3e63533" : "transparent"}`,
                  transition: "all 0.15s",
                }}
              >
                <p style={{ fontSize: "13px", fontWeight: 600, fontFamily: "'Barlow Condensed', sans-serif", color: "#f8fafc", margin: 0 }}>
                  {m.homeTeam} vs {m.awayTeam}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                  <MapPin size={9} style={{ color: "#a3e635" }} />
                  <span style={{ fontSize: "11px", color: "#475569" }}>{m.venue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .leaflet-tooltip-custom { background: transparent !important; border: none !important; box-shadow: none !important; }
        .leaflet-tooltip-custom::before { display: none !important; }
      `}</style>
    </div>
  );
}
