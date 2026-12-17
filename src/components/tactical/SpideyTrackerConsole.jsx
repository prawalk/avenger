import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { soundEngine } from '../../utils/soundEngine';

const OSM_DARK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const NYC_ALERTS = [
  {
    id: 'queensborough',
    kind: 'ACTIVE PATROL TELEMETRY',
    label: 'QUEENSBOROUGH BRIDGE — 68 MPH',
    borough: 'QUEENS / MIDTOWN EAST',
    lat: 40.757,
    lng: -73.9546,
    zoom: 14,
    color: '#38bdf8',
    velocity: '68 MPH SWING ARC',
    scanner: 'CARRIER TELEMETRY: Web-swing arc 142m · Heart rate 112 BPM',
    suitTip: 'High-altitude crosswind detected on upper bridge span.',
  },
  {
    id: 'vulture-navy-yard',
    kind: 'WEB WATCH HOSTILE',
    label: 'VULTURE SALVAGE CREW — NAVY YARD',
    borough: 'BROOKLYN NAVY YARD',
    lat: 40.7019,
    lng: -73.9737,
    zoom: 14,
    color: '#f43f5e',
    velocity: '0 MPH PERCH',
    scanner: 'NYPD CH-14: Unmarked box truck breaching Pier 41 Chitauri stash.',
    suitTip: 'Recommend Taser Web configuration to disable exo-rig capacitors.',
  },
  {
    id: 'shocker-fidi',
    kind: 'WEB WATCH HOSTILE',
    label: 'SHOCKER SEISMIC SIGNATURE — FIDI',
    borough: 'FINANCIAL DISTRICT, MANHATTAN',
    lat: 40.7075,
    lng: -74.0113,
    zoom: 14,
    color: '#f59e0b',
    velocity: '44 MPH INTERCEPT',
    scanner: 'SEISMIC SENSOR 09: 4.2Hz concussive blast near Broad St vault.',
    suitTip: 'Deploy Splitter Webs for containment before gauntlet discharge.',
  },
  {
    id: 'mysterio-midtown',
    kind: 'STARK DRONE ANOMALY',
    label: 'MYSTERIO DRONE SWARM — MIDTOWN',
    borough: 'MIDTOWN / TIMES SQUARE',
    lat: 40.7549,
    lng: -73.984,
    zoom: 14,
    color: '#ef4444',
    velocity: '74 MPH EVASIVE',
    scanner: 'E.D.I.T.H. UPLINK: Rogue holographic projectors spoofing radar clutter.',
    suitTip: 'Switch off optical target lock; engage Recon Drone sweep.',
  },
  {
    id: 'queens-nypd',
    kind: 'NYPD POLICE SCANNER',
    label: 'ARMORED PURSUIT — QUEENS BLVD',
    borough: 'FOREST HILLS, QUEENS',
    lat: 40.7282,
    lng: -73.8448,
    zoom: 13,
    color: '#22c55e',
    velocity: '62 MPH PURSUIT',
    scanner: 'NYPD 112TH PCT: Stolen Oscorp courier heading east toward Flushing.',
    suitTip: 'Rapid-Fire webbing locked to immobilize rear axle safely.',
  },
];

const SUIT_PROTOCOLS = [
  { id: 'standard', label: 'STANDARD PATROL', note: 'Training-wheels telemetry unlocked · Balanced kinetic & thermal limits.' },
  { id: 'parachute', label: 'PARACHUTE', note: 'Dorsal carbon-weave canopy armed for high-altitude terminal drops.' },
  { id: 'recon', label: 'RECON DRONE', note: 'Chest spider insignia detached for silent thermal perimeter sweep.' },
  { id: 'instant-kill', label: 'INSTANT KILL', note: 'Iron Spider waldoes autonomous lethal counter-strike protocol active.' },
];

const WEB_MODES = [
  { id: 'standard', label: 'STANDARD WEB', spec: '300 PSI' },
  { id: 'taser', label: 'TASER WEB', spec: '50,000V' },
  { id: 'splitter', label: 'SPLITTER WEB', spec: '6-STRAND' },
  { id: 'rapid', label: 'RAPID-FIRE', spec: '18 RDS/S' },
];

export function SpideyTrackerConsole({ hero }) {
  const [selectedAlertId, setSelectedAlertId] = useState(NYC_ALERTS[0].id);
  const [protocolId, setProtocolId] = useState('standard');
  const [webModeId, setWebModeId] = useState('standard');
  const [fluidPct, setFluidPct] = useState(88);

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const circleRef = useRef(null);

  const activeAlert =
    NYC_ALERTS.find((a) => a.id === selectedAlertId) || NYC_ALERTS[0];
  const protocol =
    SUIT_PROTOCOLS.find((p) => p.id === protocolId) || SUIT_PROTOCOLS[0];
  const webMode = WEB_MODES.find((w) => w.id === webModeId) || WEB_MODES[0];

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [40.758, -73.9855],
      zoom: 12,
      minZoom: 10,
      maxZoom: 19,
    });
    mapRef.current = map;

    L.tileLayer(OSM_DARK_TILES, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: 'stark-dark-tiles',
    }).addTo(map);

    NYC_ALERTS.forEach((a) => {
      const icon = L.divIcon({
        className: 'hero-tactical-pin',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        html: `
          <div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
            <span class="tactical-pin-ring" style="position:absolute;inset:3px;border-radius:9999px;border:1.5px solid ${a.color};"></span>
            <span style="width:9px;height:9px;border-radius:9999px;background:${a.color};border:1.5px solid #ffffff;box-shadow:0 0 10px ${a.color};"></span>
          </div>
        `,
      });
      const marker = L.marker([a.lat, a.lng], { icon }).addTo(map);
      marker.bindTooltip(a.label, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => {
        soundEngine.playClick();
        setSelectedAlertId(a.id);
        map.flyTo([a.lat, a.lng], a.zoom, { duration: 1.25 });
      });
    });

    const t1 = setTimeout(() => map.invalidateSize(), 160);
    const t2 = setTimeout(() => map.invalidateSize(), 420);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      circleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo([activeAlert.lat, activeAlert.lng], activeAlert.zoom, {
      duration: 1.25,
    });

    if (circleRef.current) {
      map.removeLayer(circleRef.current);
    }
    circleRef.current = L.circle([activeAlert.lat, activeAlert.lng], {
      radius: 650,
      color: activeAlert.color || hero.theme.primary,
      weight: 1.4,
      dashArray: '4 4',
      fillColor: activeAlert.color || hero.theme.primary,
      fillOpacity: 0.14,
    }).addTo(map);
  }, [activeAlert, hero.theme.primary]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <div className="relative w-full h-72 sm:h-80 border border-white/15 overflow-hidden bg-[#07090e]">
          <div ref={containerRef} className="w-full h-full z-10" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {NYC_ALERTS.map((a) => {
            const isSel = a.id === activeAlert.id;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedAlertId(a.id);
                }}
                className={`p-2.5 border text-left transition-colors cursor-pointer ${
                  isSel
                    ? 'bg-white/[0.06] border-white/40 text-white'
                    : 'bg-black border-white/10 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between text-[9px] tracking-widest">
                  <span style={{ color: a.color }}>{a.kind}</span>
                  <span>{a.velocity}</span>
                </div>
                <div className="text-[11px] font-bold truncate mt-0.5">{a.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Karen AI Suit Protocol & Web Mode Panel */}
      <div className="lg:col-span-5 border border-white/10 bg-[#040406] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="border-b border-white/10 pb-3">
            <div className="text-[9px] tracking-[0.26em] text-neutral-500">
              {activeAlert.borough}
            </div>
            <h4 className="font-display text-base font-bold text-white mt-0.5">
              {activeAlert.label}
            </h4>
            <p className="text-xs text-neutral-400 mt-1.5">{activeAlert.scanner}</p>
          </div>

          {/* Karen AI Suit Protocols */}
          <div>
            <div className="text-[9px] tracking-[0.26em] text-neutral-500 uppercase mb-2">
              KAREN AI // SUIT PROTOCOL
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {SUIT_PROTOCOLS.map((p) => {
                const active = p.id === protocolId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setProtocolId(p.id);
                    }}
                    className={`py-2 px-2 border text-[10px] text-left cursor-pointer transition-colors ${
                      active
                        ? p.id === 'instant-kill'
                          ? 'border-rose-500 bg-rose-950/40 text-rose-200 font-bold'
                          : 'border-white/60 bg-white/10 text-white font-bold'
                        : 'border-white/10 bg-black text-neutral-400 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-neutral-300 mt-2 leading-relaxed">
              {protocol.note}
            </p>
          </div>

          {/* Web-Shooter Modes */}
          <div>
            <div className="flex items-center justify-between text-[9px] tracking-[0.26em] text-neutral-500 mb-2">
              <span>WEB-SHOOTER MODE</span>
              <span className="text-white">FLUID {fluidPct}%</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {WEB_MODES.map((w) => {
                const active = w.id === webModeId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWebModeId(w.id);
                    }}
                    className={`py-1.5 px-2 border text-[10px] flex justify-between cursor-pointer ${
                      active
                        ? 'border-white/60 bg-white/10 text-white font-bold'
                        : 'border-white/10 bg-black text-neutral-400 hover:text-white'
                    }`}
                  >
                    <span>{w.label}</span>
                    <span className="text-neutral-400">{w.spec}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-3 border-l-2 border-white/30 bg-white/[0.02] text-xs text-neutral-300">
            <div className="text-[9px] text-neutral-500 mb-0.5">KAREN DIAGNOSTIC</div>
            {activeAlert.suitTip}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setFluidPct((p) => (p <= 12 ? 100 : p - 8));
          }}
          className="w-full py-2.5 border border-white/20 hover:border-white/50 bg-black text-[10px] text-white tracking-[0.24em] cursor-pointer"
        >
          {fluidPct <= 12
            ? '[ RELOAD WEB CARTRIDGE (100%) ]'
            : `[ TEST ${webMode.label} DISCHARGE (-8%) ]`}
        </button>
      </div>
    </div>
  );
}
