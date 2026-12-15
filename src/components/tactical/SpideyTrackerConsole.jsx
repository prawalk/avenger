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
    scanner: 'CARRIER TELEMETRY: Web-swing arc 142m // Heart rate 112 BPM',
    threat: 'NOMINAL // PATROL INTERCEPT',
    suitTip: 'High-altitude wind shear detected on upper bridge span.',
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
    velocity: '0 MPH RECON PERCH',
    scanner: 'NYPD CH-14: Unmarked box truck breaching Pier 41 Chitauri stash.',
    threat: 'HIGH // CHITAURI TECH RECOVERY',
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
    threat: 'ELEVATED // KINETIC VIBRATION',
    suitTip: 'Avoid direct gauntlet discharge; deploy Splitter Webs for containment.',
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
    threat: 'CRITICAL // ILLUSION PERIMETER',
    suitTip: 'Ignore optical feed; engage Peter Tingle acoustic lock.',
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
    threat: 'MODERATE // RAPID INTERCEPT',
    suitTip: 'Rapid-Fire webbing locked to immobilize rear axle safely.',
  },
];

const WEB_CONFIGS = [
  {
    id: 'standard',
    label: 'STANDARD WEB',
    spec: '300 PSI TENSILE',
    desc: 'High-tensile single swing line & two-hour dissolving restraint polymer.',
    cost: 4,
  },
  {
    id: 'taser',
    label: 'TASER WEB',
    spec: '50,000V ARC',
    desc: 'Conductive arc strand disables Chitauri electronics & armored rigs.',
    cost: 8,
  },
  {
    id: 'splitter',
    label: 'SPLITTER WEB',
    spec: '6-STRAND NET',
    desc: 'Splits mid-flight into six fanned anchor cables for heavy crowd control.',
    cost: 10,
  },
  {
    id: 'rapid',
    label: 'RAPID-FIRE',
    spec: '18 RDS / SEC',
    desc: 'High-pressure pellet burst locks suspects and vehicle axles cleanly.',
    cost: 6,
  },
];

export function SpideyTrackerConsole({ hero }) {
  const [selectedAlertId, setSelectedAlertId] = useState(NYC_ALERTS[0].id);
  const [webConfigId, setWebConfigId] = useState('standard');
  const [fluidPct, setFluidPct] = useState(88);

  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const circleRef = useRef(null);

  const activeAlert =
    NYC_ALERTS.find((a) => a.id === selectedAlertId) || NYC_ALERTS[0];
  const webCfg =
    WEB_CONFIGS.find((w) => w.id === webConfigId) || WEB_CONFIGS[0];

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <div className="relative w-full h-72 sm:h-80 rounded-xl border border-slate-800 overflow-hidden bg-[#07090e]">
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
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isSel
                    ? 'bg-slate-900 border-sky-400/70 text-white'
                    : 'bg-[#07090e] border-slate-800 text-slate-400 hover:text-slate-200'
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

      {/* Right Suit Diagnostics & Karen AI Threat Panel */}
      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="text-[10px] tracking-widest text-slate-500">
              DISPATCH TARGET // {activeAlert.borough}
            </div>
            <h4 className="font-display text-base font-bold text-white mt-0.5">
              {activeAlert.label}
            </h4>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded border border-rose-500/40 bg-rose-950/30 text-[10px] text-rose-300">
                {activeAlert.threat}
              </span>
              <span className="px-2 py-0.5 rounded border border-sky-500/35 bg-sky-950/30 text-[10px] text-sky-300">
                {activeAlert.velocity}
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg border border-slate-800 bg-black/50 text-xs text-slate-300 leading-relaxed">
            <div className="text-[9px] text-sky-400 tracking-widest mb-1">
              NYPD SCANNER // AUDIO FEED
            </div>
            {activeAlert.scanner}
          </div>

          <div className="p-3 rounded-lg border border-slate-800 bg-black/50 text-xs text-slate-200 leading-relaxed">
            <div className="text-[9px] text-emerald-400 tracking-widest mb-1">
              KAREN AI // SUIT DIAGNOSTICS ({webCfg.label})
            </div>
            {activeAlert.suitTip}
          </div>

          <div>
            <div className="flex items-center justify-between text-[10px] mb-1.5">
              <span className="text-slate-400">WEB-SHOOTER FLUID RESERVOIR</span>
              <span className="text-sky-300 font-bold">{fluidPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-300"
                style={{ width: `${fluidPct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="text-[10px] text-slate-400 mb-2">
              WEB-SHOOTER MODE SELECTOR
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {WEB_CONFIGS.map((cfg) => {
                const active = cfg.id === webConfigId;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setWebConfigId(cfg.id);
                    }}
                    className={`py-2 px-2 rounded-lg border text-[10px] font-bold text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div>{cfg.label}</div>
                    <div className="text-[9px] text-slate-400 font-normal mt-0.5">{cfg.spec}</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              <span className="text-slate-200">{webCfg.spec}:</span> {webCfg.desc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setFluidPct((p) => (p <= webCfg.cost ? 100 : p - webCfg.cost));
          }}
          className="w-full py-2.5 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-slate-900 text-[11px] text-sky-200 tracking-widest cursor-pointer transition-colors"
        >
          {fluidPct <= webCfg.cost
            ? '[ RELOAD FLUID CARTRIDGE TO 100% ]'
            : `[ TEST ${webCfg.label} DISCHARGE (-${webCfg.cost}%) ]`}
        </button>
      </div>
    </div>
  );
}
