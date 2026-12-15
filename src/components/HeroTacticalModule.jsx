import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { soundEngine } from '../utils/soundEngine';

const OSM_DARK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

// Reusable Interactive Leaflet Dark Map Helper
function TacticalLeafletMap({
  center,
  zoom,
  markers,
  selectedId,
  onSelectMarker,
  accentColor = '#38bdf8',
  flyZoom = 14,
  circleRadius = 650,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const circleRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center,
      zoom,
      minZoom: 2,
      maxZoom: 19,
      worldCopyJump: true,
    });
    mapRef.current = map;

    L.tileLayer(OSM_DARK_TILES, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: 'stark-dark-tiles',
    }).addTo(map);

    markers.forEach((m) => {
      const color = m.color || accentColor;
      const icon = L.divIcon({
        className: 'hero-tactical-pin',
        iconSize: [26, 26],
        iconAnchor: [13, 13],
        html: `
          <div style="position:relative;width:26px;height:26px;display:flex;align-items:center;justify-content:center;">
            <span class="tactical-pin-ring" style="position:absolute;inset:3px;border-radius:9999px;border:1.5px solid ${color};"></span>
            <span style="width:9px;height:9px;border-radius:9999px;background:${color};border:1.5px solid #ffffff;box-shadow:0 0 10px ${color};"></span>
          </div>
        `,
      });
      const marker = L.marker([m.lat, m.lng], { icon }).addTo(map);
      marker.bindTooltip(m.label, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => {
        soundEngine.playClick();
        onSelectMarker?.(m);
        map.flyTo([m.lat, m.lng], m.zoom || flyZoom, { duration: 1.25 });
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
    // Intentionally mount once per hero console
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const active = markers.find((m) => m.id === selectedId) || markers[0];
    if (!active) return;

    map.flyTo([active.lat, active.lng], active.zoom || flyZoom, {
      duration: 1.25,
    });

    if (circleRef.current) {
      map.removeLayer(circleRef.current);
    }
    const c = active.color || accentColor;
    circleRef.current = L.circle([active.lat, active.lng], {
      radius: active.radius || circleRadius,
      color: c,
      weight: 1.4,
      dashArray: '4 4',
      fillColor: c,
      fillOpacity: 0.14,
    }).addTo(map);
  }, [selectedId, markers, accentColor, flyZoom, circleRadius]);

  return (
    <div className="relative w-full h-72 sm:h-80 rounded-xl border border-slate-800 overflow-hidden bg-[#03060c]">
      <div ref={containerRef} className="w-full h-full z-10" />
    </div>
  );
}

// 1. SPIDER-MAN: KAREN AI // NYC SPIDEY TRACKER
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
    scanner: 'E.D.I.T.H. UPLINK: Rogue holographic projectors spoofing radar clutter.',
    threat: 'CRITICAL // ILLUSION PERIMETER',
    suitTip: 'Ignore optical feed; engage Peter Tingle / Spidey-Sense acoustic lock.',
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
    scanner: 'NYPD 112TH PCT: Stolen Oscorp courier heading east toward Flushing.',
    threat: 'MODERATE // RAPID INTERCEPT',
    suitTip: 'Rapid-Fire webbing locked to immobilize rear axle safely.',
  },
];

const WEB_CONFIGS = [
  { id: 'taser', label: 'TASER WEB', voltage: '50,000V ARC', desc: 'Electrified tether shuts down Chitauri & exo-suit relays.' },
  { id: 'splitter', label: 'SPLITTER WEB', voltage: 'MULTI-STRAND', desc: 'Splits single shot into 6 braided restraint cables mid-air.' },
  { id: 'rapid', label: 'RAPID-FIRE', voltage: '18 ROUNDS/SEC', desc: 'High-pressure micro-pellets for civilian vehicle containment.' },
];

function SpideyTrackerConsole({ hero }) {
  const [selectedAlertId, setSelectedAlertId] = useState(NYC_ALERTS[0].id);
  const [webConfigId, setWebConfigId] = useState('taser');
  const [fluidPct, setFluidPct] = useState(88);

  const activeAlert =
    NYC_ALERTS.find((a) => a.id === selectedAlertId) || NYC_ALERTS[0];
  const webCfg = WEB_CONFIGS.find((w) => w.id === webConfigId) || WEB_CONFIGS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 space-y-3">
        <TacticalLeafletMap
          center={[40.758, -73.9855]}
          zoom={12}
          flyZoom={14}
          markers={NYC_ALERTS}
          selectedId={selectedAlertId}
          onSelectMarker={(m) => setSelectedAlertId(m.id)}
          accentColor={hero.theme.primary}
        />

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
                className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer font-mono-hud ${
                  isSel
                    ? 'bg-slate-900 border-sky-400/70 text-white'
                    : 'bg-[#07090e] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[9px] tracking-widest">
                  <span style={{ color: a.color }}>{a.kind}</span>
                  <span>{a.lat.toFixed(2)}°N</span>
                </div>
                <div className="text-[11px] font-bold truncate mt-0.5">{a.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Suit Diagnostics & Karen AI Threat Panel */}
      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4 font-mono-hud">
        <div className="space-y-4">
          <div>
            <div className="text-[10px] tracking-widest text-slate-500">
              DISPATCH TARGET // {activeAlert.borough}
            </div>
            <h4 className="font-display text-base font-bold text-white mt-0.5">
              {activeAlert.label}
            </h4>
            <div className="mt-1 inline-block px-2 py-0.5 rounded border border-rose-500/40 bg-rose-950/30 text-[10px] text-rose-300">
              {activeAlert.threat}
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
              KAREN AI // THREAT ASSESSMENT
            </div>
            {activeAlert.suitTip}
          </div>

          {/* Web-Shooter Fluid Meter */}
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

          {/* Web Configuration Selector */}
          <div>
            <div className="text-[10px] text-slate-400 mb-2">
              WEB CONFIGURATION MATRIX
            </div>
            <div className="grid grid-cols-3 gap-1.5">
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
                    className={`py-2 px-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              <span className="text-slate-200">{webCfg.voltage}:</span> {webCfg.desc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setFluidPct((p) => (p <= 16 ? 100 : p - 8));
          }}
          className="w-full py-2.5 rounded-lg border border-slate-700 hover:border-sky-400/60 bg-slate-900 text-[11px] text-sky-200 tracking-widest cursor-pointer transition-colors"
        >
          {fluidPct <= 16 ? '[ RELOAD CARTRIDGE TO 100% ]' : '[ TEST WEB-SHOOTER DISCHARGE (-8%) ]'}
        </button>
      </div>
    </div>
  );
}

// 2. IRON MAN: F.R.I.D.A.Y. MARK LXXXV & ORBITAL SATELLITE UPLINK
const STARK_ORBIT_PASSES = [
  { id: 'malibu', label: 'STARK SAT-01 // MALIBU SECTOR', lat: 34.0259, lng: -118.7798, zoom: 9, color: '#38bdf8' },
  { id: 'manhattan', label: 'VERONICA UPLINK // MANHATTAN', lat: 40.7527, lng: -73.9772, zoom: 11, color: '#ef4444' },
  { id: 'upstate', label: 'COMPOUND TELEMETRY // UPSTATE NY', lat: 41.7842, lng: -73.9219, zoom: 11, color: '#f59e0b' },
];

function IronManConsole({ hero }) {
  const [alloc, setAlloc] = useState({
    thrusters: 72,
    repulsors: 84,
    unibeam: 55,
    shielding: 90,
  });
  const [passId, setPassId] = useState('manhattan');

  const avgLoad = Math.round(
    (alloc.thrusters + alloc.repulsors + alloc.unibeam + alloc.shielding) / 4
  );
  const reserve = Math.max(0, 400 - (alloc.thrusters + alloc.repulsors + alloc.unibeam + alloc.shielding));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="text-[10px] text-slate-400">F.R.I.D.A.Y. POWER ROUTER</div>
            <div className="font-display text-sm font-bold text-white">
              MARK LXXXV NANOTECH BUS
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-slate-400">SYSTEM LOAD</div>
            <div className={`text-base font-bold ${avgLoad > 85 ? 'text-rose-400' : 'text-sky-300'}`}>
              {avgLoad}%
            </div>
          </div>
        </div>

        {[
          { key: 'thrusters', label: 'FLIGHT THRUSTERS (MACH 6.4)' },
          { key: 'repulsors', label: 'GAUNTLET REPULSOR ARRAYS' },
          { key: 'unibeam', label: 'CHEST RT UNI-BEAM CAPACITOR' },
          { key: 'shielding', label: 'NANOTECH HARMONIC SHIELDING' },
        ].map((item) => (
          <div key={item.key}>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-300">{item.label}</span>
              <span className="text-sky-300">{alloc[item.key]}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={alloc[item.key]}
              onChange={(e) =>
                setAlloc((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        ))}

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 text-[10px]">
            <div className="text-slate-500">ARC REACTOR OUTPUT</div>
            <div className="text-white font-bold mt-0.5">{(avgLoad * 0.085).toFixed(2)} GW/s</div>
          </div>
          <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 text-[10px]">
            <div className="text-slate-500">NANITE RESERVE MARGIN</div>
            <div className="text-emerald-300 font-bold mt-0.5">{reserve} MICRO-UNITS</div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-3">
        <TacticalLeafletMap
          center={[40.7527, -73.9772]}
          zoom={5}
          flyZoom={11}
          markers={STARK_ORBIT_PASSES}
          selectedId={passId}
          onSelectMarker={(m) => setPassId(m.id)}
          accentColor={hero.theme.primary}
          circleRadius={18000}
        />
        <div className="grid grid-cols-3 gap-2">
          {STARK_ORBIT_PASSES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPassId(p.id);
              }}
              className={`px-2.5 py-2 rounded-lg border text-[10px] text-left cursor-pointer ${
                passId === p.id
                  ? 'bg-slate-900 border-sky-400/70 text-white'
                  : 'bg-[#07090e] border-slate-800 text-slate-400'
              }`}
            >
              <div className="truncate font-bold">{p.label.split('//')[1]}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. BLACK PANTHER: SHURI'S KIMOYO BEAD VIBRANIUM NETWORK
const WAKANDA_SECTORS = [
  { id: 'golden', name: 'GOLDEN CITY CORE', status: 'STEALTH DOME 100%', power: '98.4%', lat: -1.94, lng: 30.06, zoom: 11, color: '#9333ea' },
  { id: 'bashenga', name: 'MOUNT BASHENGA MINES', status: 'MAGLEV ACTIVE', power: '100%', lat: -1.91, lng: 30.12, zoom: 11, color: '#a855f7' },
  { id: 'border', name: 'BORDER TRIBE PERIMETER', status: 'HOLOSHIELD READY', power: '94.2%', lat: -1.99, lng: 30.01, zoom: 11, color: '#38bdf8' },
];

function WakandaKimoyoConsole({ hero }) {
  const [sectorId, setSectorId] = useState('golden');
  const [kineticCharge, setKineticCharge] = useState(64);
  const [stealthActive, setStealthActive] = useState(true);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <TacticalLeafletMap
          center={[-1.9441, 30.0619]}
          zoom={10}
          flyZoom={12}
          markers={WAKANDA_SECTORS.map((s) => ({ ...s, label: `${s.name} // ${s.status}` }))}
          selectedId={sectorId}
          onSelectMarker={(m) => setSectorId(m.id)}
          accentColor={hero.theme.primary}
          circleRadius={6500}
        />
        <div className="grid grid-cols-3 gap-2">
          {WAKANDA_SECTORS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSectorId(s.id);
              }}
              className={`p-2.5 rounded-lg border text-left text-[10px] cursor-pointer ${
                sectorId === s.id
                  ? 'bg-slate-900 border-purple-400/70 text-white'
                  : 'bg-[#07090e] border-slate-800 text-slate-400'
              }`}
            >
              <div className="font-bold truncate">{s.name}</div>
              <div className="text-[9px] text-purple-300 mt-0.5">{s.status}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-400">KIMOYO NETWORK TELEMETRY</div>
              <h4 className="font-display text-sm font-bold text-white">
                VIBRANIUM DOME &amp; KINETIC MATRIX
              </h4>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStealthActive((v) => !v);
              }}
              className={`px-2.5 py-1 rounded border text-[10px] cursor-pointer ${
                stealthActive
                  ? 'border-purple-400/60 bg-purple-500/20 text-purple-200'
                  : 'border-rose-500/60 bg-rose-950/40 text-rose-300'
              }`}
            >
              {stealthActive ? 'STEALTH: CLOAKED' : 'STEALTH: EXPOSED'}
            </button>
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1.5">
              <span className="text-slate-400">SUIT KINETIC CAPACITOR</span>
              <span className="text-purple-300 font-bold">{kineticCharge}% STORED</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={kineticCharge}
              onChange={(e) => setKineticCharge(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-lg bg-black/50 border border-slate-800 text-[11px] space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">ROYAL TALON FIGHTER:</span>
              <span className="text-emerald-300">STANDBY // BIRNIN ZANA</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">KIMOYO AUDIO LINK:</span>
              <span className="text-purple-300">SHURI LAB ENCRYPTED</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">EMP SHOCKWAVE READY:</span>
              <span className="text-white">{kineticCharge >= 50 ? 'ARMED' : 'CHARGING'}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playHeroSignature(hero);
            setKineticCharge(100);
            setTimeout(() => setKineticCharge(0), 650);
          }}
          className="w-full py-2.5 rounded-lg border border-purple-500/50 bg-purple-500/15 hover:bg-purple-500/25 text-[11px] text-purple-200 tracking-widest cursor-pointer"
        >
          [ RELEASE KINETIC PULSE WAVE ]
        </button>
      </div>
    </div>
  );
}

// 4. MYSTIC CONSOLE (Doctor Strange / Scarlet Witch / Shang-Chi)
const SANCTUM_NODES = [
  { id: 'ny-sanctum', label: 'NEW YORK SANCTUM (177A BLEECKER)', lat: 40.7291, lng: -74.0006, zoom: 13, color: '#f59e0b' },
  { id: 'london-sanctum', label: 'LONDON SANCTUM WARD', lat: 51.5112, lng: -0.1198, zoom: 13, color: '#38bdf8' },
  { id: 'hk-sanctum', label: 'HONG KONG SANCTUM WARD', lat: 22.2819, lng: 114.1589, zoom: 13, color: '#e11d48' },
  { id: 'kamar-taj', label: 'KAMAR-TAJ // KATHMANDU', lat: 27.7172, lng: 85.324, zoom: 12, color: '#22c55e' },
];

function MysticSanctumConsole({ hero }) {
  const [nodeId, setNodeId] = useState('ny-sanctum');
  const [freqHz, setFreqHz] = useState(42);
  const [amplitude, setAmplitude] = useState(70);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let phase = 0;

    const render = () => {
      const w = (canvas.width = canvas.clientWidth || 420);
      const h = (canvas.height = canvas.clientHeight || 110);
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(148,163,184,0.16)';
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      ctx.strokeStyle = hero.theme.primary;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y =
          h / 2 +
          Math.sin((x / w) * (freqHz * 0.45) + phase) * (amplitude * 0.42) *
          Math.cos((x / w) * 4 - phase * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      phase += 0.08;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [freqHz, amplitude, hero.theme.primary]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <TacticalLeafletMap
          center={[27.7172, 10.0]}
          zoom={2}
          flyZoom={13}
          markers={SANCTUM_NODES}
          selectedId={nodeId}
          onSelectMarker={(m) => setNodeId(m.id)}
          accentColor={hero.theme.primary}
        />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SANCTUM_NODES.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setNodeId(n.id);
              }}
              className={`px-2.5 py-2 rounded-lg border text-[10px] text-left cursor-pointer ${
                nodeId === n.id
                  ? 'bg-slate-900 border-amber-400/70 text-white'
                  : 'bg-[#07090e] border-slate-800 text-slate-400'
              }`}
            >
              <div className="truncate font-bold">{n.label.split('(')[0]}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div>
            <div className="text-[10px] text-slate-400">
              DIMENSIONAL HARMONIC ANALYZER
            </div>
            <h4 className="font-display text-sm font-bold text-white">
              {hero.id === 'scarlet-witch'
                ? 'CHAOS MAGIC // HEX BOUNDARY SPECTRUM'
                : hero.id === 'shang-chi'
                  ? 'TEN RINGS // TA LO HARMONIC MONITOR'
                  : 'SANCTUM SANCTORUM // WARD TELEMETRY'}
            </h4>
          </div>

          <canvas
            ref={canvasRef}
            className="w-full h-28 rounded-lg border border-slate-800 bg-black/70"
          />

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">ASTRAL FREQUENCY</span>
              <span className="text-amber-300">{freqHz} THz</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              value={freqHz}
              onChange={(e) => setFreqHz(Number(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-slate-400">WARDING AMPLITUDE</span>
              <span className="text-sky-300">{amplitude}%</span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              value={amplitude}
              onChange={(e) => setAmplitude(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 text-[10px] flex justify-between">
          <span className="text-slate-400">MULTIVERSAL INCURSION DRIFT:</span>
          <span className="text-emerald-300 font-bold">
            {(freqHz * 0.0021).toFixed(3)} Δ
          </span>
        </div>
      </div>
    </div>
  );
}

// 5. DEEP-SPACE JUMP-POINT NAVIGATOR (Thor / Captain Marvel / Star-Lord)
const JUMP_SECTORS = [
  { id: 'new-asgard', name: 'NEW ASGARD (EARTH)', x: 18, y: 72, ly: '0 LY', gate: 'MIDGARD-01', hazard: 'LOW' },
  { id: 'nidavellir', name: 'NIDAVELLIR RING', x: 38, y: 28, ly: '48,000 LY', gate: 'BIFROST-AX7', hazard: 'NEUTRON STAR' },
  { id: 'knowhere', name: 'KNOWHERE', x: 64, y: 36, ly: '125,000 LY', gate: 'JUMP-616K', hazard: 'CELESTIAL CRANIUM' },
  { id: 'xandar', name: 'XANDAR // NOVA SECTOR', x: 52, y: 66, ly: '94,200 LY', gate: 'NOVA-CORE-9', hazard: 'POST-THANOS' },
  { id: 'saber', name: 'S.A.B.E.R. STATION', x: 82, y: 24, ly: 'ORBITAL', gate: 'PEARL-77', hazard: 'ACTIVE' },
];

function DeepSpaceNavigator({ hero }) {
  const [targetId, setTargetId] = useState('nidavellir');
  const [jumpLocked, setJumpLocked] = useState(false);
  const sector = JUMP_SECTORS.find((s) => s.id === targetId) || JUMP_SECTORS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 relative h-72 sm:h-80 rounded-xl border border-slate-800 bg-[#03050b] overflow-hidden">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(148,163,184,0.35) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none">
          <line
            x1="18"
            y1="72"
            x2={sector.x}
            y2={sector.y}
            stroke={hero.theme.primary}
            strokeWidth="0.6"
            strokeDasharray="2 1.5"
          />
          <circle
            cx={sector.x}
            cy={sector.y}
            r={jumpLocked ? '6.5' : '4.5'}
            fill="none"
            stroke={jumpLocked ? '#22c55e' : hero.theme.primary}
            strokeWidth="0.5"
          />
        </svg>
        {JUMP_SECTORS.map((s) => {
          const isSel = s.id === sector.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTargetId(s.id);
                setJumpLocked(false);
              }}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
            >
              <span
                className="block w-3 h-3 rounded-full border border-white"
                style={{
                  backgroundColor: isSel ? hero.theme.primary : '#475569',
                  boxShadow: isSel ? `0 0 14px ${hero.theme.primary}` : 'none',
                }}
              />
              <span className="mt-1.5 block px-1.5 py-0.5 rounded bg-black/85 border border-slate-700 text-[9px] text-slate-200 whitespace-nowrap">
                {s.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <div className="text-[10px] text-slate-400">
              UNIVERSAL NEURAL TELEPORTATION GATEWAY
            </div>
            <h4 className="font-display text-base font-bold text-white mt-0.5">
              {sector.name}
            </h4>
          </div>

          <div className="space-y-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">HEX GATE CODE:</span>
              <span className="text-sky-300 font-bold">{sector.gate}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">JUMP DISTANCE:</span>
              <span className="text-white font-bold">{sector.ly}</span>
            </div>
            <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 flex justify-between">
              <span className="text-slate-400">SECTOR TELEMETRY:</span>
              <span className="text-amber-300 font-bold">{sector.hazard}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playDecrypt?.();
            setJumpLocked(true);
          }}
          className={`w-full py-2.5 rounded-lg border text-[11px] tracking-widest cursor-pointer ${
            jumpLocked
              ? 'border-emerald-400/60 bg-emerald-950/50 text-emerald-300'
              : 'border-slate-700 hover:border-sky-400/60 bg-slate-900 text-sky-200'
          }`}
        >
          {jumpLocked ? `[ JUMP VECTOR LOCKED: ${sector.gate} ]` : '[ CALCULATE JUMP LOCK ]'}
        </button>
      </div>
    </div>
  );
}

// 6. S.H.I.E.L.D. ENCRYPTED INTEL & QUINJET FLIGHT-OPS (Cap / Bucky / Widow / Hawkeye / Sam)
const QUINJET_WAYPOINTS = [
  { id: 'dc', label: 'TRISKELION // WASHINGTON D.C.', lat: 38.8977, lng: -77.0365, zoom: 11, color: '#38bdf8' },
  { id: 'upstate', label: 'AVENGERS COMPOUND // UPSTATE NY', lat: 41.7842, lng: -73.9219, zoom: 11, color: '#2563eb' },
  { id: 'leipzig', label: 'LEIPZIG-HALLE AIRPORT // ACCORDS', lat: 51.4239, lng: 12.2364, zoom: 11, color: '#f59e0b' },
];

const INTEL_LOGS = [
  { id: 'zola', tag: 'HYDRA ALGORITHM', secret: 'ZOLA 2014 TELEMETRY: Project Insight helicarriers disabled over Potomac.' },
  { id: 'accords', tag: 'SOKOVIA ACCORDS', secret: 'PANEL STATUS: Superseded 2024 // Sovereign tactical strike discretion restored.' },
];

function ShieldQuinjetConsole({ hero }) {
  const [wpId, setWpId] = useState('upstate');
  const [declassified, setDeclassified] = useState({});

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <TacticalLeafletMap
          center={[45.0, -35.0]}
          zoom={2}
          flyZoom={11}
          markers={QUINJET_WAYPOINTS}
          selectedId={wpId}
          onSelectMarker={(m) => setWpId(m.id)}
          accentColor={hero.theme.primary}
        />
        <div className="grid grid-cols-3 gap-2">
          {QUINJET_WAYPOINTS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setWpId(w.id);
              }}
              className={`px-2.5 py-2 rounded-lg border text-[10px] text-left cursor-pointer ${
                wpId === w.id
                  ? 'bg-slate-900 border-sky-400/70 text-white'
                  : 'bg-[#07090e] border-slate-800 text-slate-400'
              }`}
            >
              <div className="truncate font-bold">{w.label.split('//')[0]}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div>
            <div className="text-[10px] text-slate-400">QUINJET FLIGHT-OPS // CIPHER LOG</div>
            <h4 className="font-display text-sm font-bold text-white">
              STEALTH EXTRACTION &amp; DECRYPTION
            </h4>
          </div>

          {INTEL_LOGS.map((l) => {
            const open = Boolean(declassified[l.id]);
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  if (!open) soundEngine.playDecrypt?.();
                  setDeclassified((p) => ({ ...p, [l.id]: !open }));
                }}
                className="w-full p-3 rounded-lg border border-slate-800 bg-black/60 text-left cursor-pointer hover:border-slate-700"
              >
                <div className="flex justify-between text-[9px] text-slate-400 mb-1">
                  <span>{l.tag}</span>
                  <span className={open ? 'text-emerald-400' : 'text-rose-400'}>
                    {open ? 'DECLASSIFIED' : 'CLICK TO DECRYPT'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-200">
                  {open ? l.secret : '██████████████████████████████████'}
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-2.5 rounded-lg bg-black/50 border border-slate-800 text-[10px] flex justify-between">
          <span className="text-slate-400">QUINJET AUTOPILOT:</span>
          <span className="text-sky-300 font-bold">MACH 2.1 STEALTH READY</span>
        </div>
      </div>
    </div>
  );
}

// 7. BANNER / PYM SUBATOMIC & GAMMA LAB (Hulk / Vision / Ant-Man)
function SubatomicGammaLab({ hero }) {
  const [scaleIdx, setScaleIdx] = useState(hero.id === 'ant-man' ? 2 : 1);
  const scales = [
    { label: '1.0x MACRO', unit: '1.80 m', note: 'Baseline baryonic atomic density.', risk: 'NOMINAL' },
    { label: '0.001x ANT-SCALE', unit: '1.80 mm', note: 'Pym Particle compression preserves macro-mass punch.', risk: 'STABLE' },
    { label: 'MICRO-VERSE', unit: '10⁻⁹ m', note: 'Approaching subatomic Planck threshold.', risk: 'ELEVATED' },
    { label: 'QUANTUM REALM', unit: '< 10⁻³⁵ m', note: 'Time & spatial causality nonlinear outside regulator.', risk: 'CRITICAL' },
  ];
  const cur = scales[scaleIdx] || scales[0];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-slate-400">
            BANNER-PYM QUANTUM &amp; SPECTRAL LAB
          </div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            {hero.id === 'ant-man'
              ? 'PYM PARTICLE SCALE REGULATOR'
              : 'GAMMA / MIND STONE SPECTRAL ANALYZER'}
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded border border-emerald-400/50 bg-emerald-950/40 text-[10px] text-emerald-300">
          {cur.risk}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {scales.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setScaleIdx(idx);
            }}
            className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
              scaleIdx === idx
                ? 'bg-slate-900 border-emerald-400/70 text-white'
                : 'bg-black/50 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <div className="text-[10px] font-bold">{s.label}</div>
            <div className="text-[10px] text-emerald-300 mt-1">{s.unit}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">SPATIAL SCALE</div>
          <div className="text-white font-bold mt-1">{cur.unit}</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">QUANTUM PROBABILITY</div>
          <div className="text-sky-300 font-bold mt-1">{(99.4 - scaleIdx * 11.2).toFixed(1)}% COHERENCE</div>
        </div>
        <div className="p-3 rounded-lg bg-black/50 border border-slate-800">
          <div className="text-[9px] text-slate-500">TELEMETRY NOTE</div>
          <div className="text-slate-300 mt-1">{cur.note}</div>
        </div>
      </div>
    </div>
  );
}

// 8. NIGHT SURVEILLANCE / TVA TIMELINE TRACKER (Daredevil / Moon Knight / Loki / Wolverine / Deadpool)
const HELLS_KITCHEN_PINGS = [
  { id: 'fogwell', label: "FOGWELL'S GYM — ACOUSTIC CLEAR", lat: 40.7615, lng: -73.9935, zoom: 15, color: '#991b1b' },
  { id: 'josies', label: "JOSIE'S BAR // 10TH AVE", lat: 40.7652, lng: -73.9922, zoom: 15, color: '#ef4444' },
  { id: 'fisk', label: 'FISK TOWER // SECURITY PERIMETER', lat: 40.7678, lng: -73.9875, zoom: 15, color: '#f59e0b' },
];

const KHONSHU_SITES = [
  { id: 'giza', label: 'GIZA NECROPOLIS // CAIRO', lat: 29.9792, lng: 31.1342, zoom: 13, color: '#e2e8f0' },
  { id: 'museum', label: 'BRITISH MUSEUM // LONDON', lat: 51.5194, lng: -0.127, zoom: 14, color: '#38bdf8' },
];

function NightAndTimelineConsole({ hero }) {
  const isDaredevil = hero.id === 'daredevil';
  const isMoonKnight = hero.id === 'moon-knight';
  const [pinId, setPinId] = useState(
    isDaredevil ? 'fogwell' : isMoonKnight ? 'giza' : null
  );
  const [pruned, setPruned] = useState(false);

  if (isDaredevil || isMoonKnight) {
    const markers = isDaredevil ? HELLS_KITCHEN_PINGS : KHONSHU_SITES;
    const center = isDaredevil ? [40.7638, -73.9918] : [29.9792, 31.1342];
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 font-mono-hud">
        <div className="lg:col-span-7 space-y-3">
          <TacticalLeafletMap
            center={center}
            zoom={isDaredevil ? 14 : 4}
            flyZoom={14}
            markers={markers}
            selectedId={pinId}
            onSelectMarker={(m) => setPinId(m.id)}
            accentColor={hero.theme.primary}
          />
        </div>
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#07090e] p-4 sm:p-5 space-y-3">
          <div className="text-[10px] text-slate-400">
            {isDaredevil ? "HELL'S KITCHEN ACOUSTIC SONAR" : 'KHONSHU NOCTURNAL PATROL LOG'}
          </div>
          <h4 className="font-display text-sm font-bold text-white">
            {isDaredevil ? 'PULSE RADAR // HEARTBEAT TRACKING' : 'LUNAR SKY ALIGNMENT TRACKER'}
          </h4>
          {markers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPinId(m.id);
              }}
              className={`w-full p-2.5 rounded-lg border text-left text-[11px] cursor-pointer ${
                pinId === m.id
                  ? 'bg-slate-900 border-sky-400/70 text-white'
                  : 'bg-black/50 border-slate-800 text-slate-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // TVA Sacred Timeline Branch Monitor (Loki / Wolverine / Deadpool)
  return (
    <div className="rounded-xl border border-slate-800 bg-[#07090e] p-5 font-mono-hud space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="text-[10px] text-amber-300">TIME VARIANCE AUTHORITY // TEMPAD LINK</div>
          <h4 className="font-display text-sm sm:text-base font-bold text-white">
            SACRED TIMELINE BRANCH DIVERGENCE MONITOR
          </h4>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playDecrypt?.();
            setPruned((v) => !v);
          }}
          className={`px-3 py-1.5 rounded-lg border text-[10px] tracking-widest cursor-pointer ${
            pruned
              ? 'border-emerald-400/60 bg-emerald-950/50 text-emerald-300'
              : 'border-rose-500/60 bg-rose-950/40 text-rose-300'
          }`}
        >
          {pruned ? '[ BRANCH STABILIZED ]' : '[ PRUNE NEXUS VARIANCE ]'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-black/55 border border-slate-800">
          <div className="text-[9px] text-slate-500">DESIGNATED REALITY</div>
          <div className="text-white font-bold mt-1">
            {hero.id === 'loki' ? 'EARTH-199999 // END OF TIME' : 'EARTH-10005 // FOX NEXUS'}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-black/55 border border-slate-800">
          <div className="text-[9px] text-slate-500">REDLINE SLOPE</div>
          <div className={`font-bold mt-1 ${pruned ? 'text-emerald-300' : 'text-amber-300'}`}>
            {pruned ? '0.02% // CONVERGED' : '+4.87° // BRANCHING'}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-black/55 border border-slate-800">
          <div className="text-[9px] text-slate-500">ANCHOR BEING STATUS</div>
          <div className="text-sky-300 font-bold mt-1">TEMPORAL LOCK VERIFIED</div>
        </div>
      </div>
    </div>
  );
}

const CONSOLE_TITLES = {
  'spider-man': {
    eyebrow: 'STARK SUIT AI // SPIDEYTRACKER.NET',
    title: 'KAREN AI // NYC SPIDEY TRACKER',
  },
  'iron-man': {
    eyebrow: 'STARK INDUSTRIES // ARMOR TELEMETRY',
    title: 'F.R.I.D.A.Y. // MARK LXXXV & SATELLITE UPLINK',
  },
  'black-panther': {
    eyebrow: 'WAKANDA DESIGN GROUP // SHURI OS',
    title: 'KIMOYO BEAD VIBRANIUM NETWORK',
  },
};

export function HeroTacticalModule({ hero }) {
  const meta = useMemo(() => {
    if (CONSOLE_TITLES[hero.id]) return CONSOLE_TITLES[hero.id];
    if (['doctor-strange', 'scarlet-witch', 'shang-chi'].includes(hero.id)) {
      return {
        eyebrow: 'SANCTUM SANCTORUM // ASTRAL PERIMETER',
        title: 'DIMENSIONAL & MYSTICAL RESONANCE MONITOR',
      };
    }
    if (['thor', 'captain-marvel', 'star-lord'].includes(hero.id)) {
      return {
        eyebrow: 'S.A.B.E.R. // ASTROMETRIC NAVIGATION',
        title: 'BIFROST & DEEP-SPACE JUMP-POINT NAVIGATOR',
      };
    }
    if (['captain-america', 'winter-soldier', 'black-widow', 'hawkeye', 'sam-wilson'].includes(hero.id)) {
      return {
        eyebrow: 'S.H.I.E.L.D. // STRATEGIC OPERATIONS',
        title: 'ENCRYPTED INTEL & QUINJET FLIGHT-OPS TERMINAL',
      };
    }
    if (['hulk', 'vision', 'ant-man'].includes(hero.id)) {
      return {
        eyebrow: 'AVENGER COMPOUND // SCIENCE DIVISION',
        title: 'BANNER / PYM SUBATOMIC & GAMMA LAB',
      };
    }
    return {
      eyebrow: 'NOCTURNAL RECON // TVA TELEMETRY',
      title: 'NIGHT SURVEILLANCE & ANOMALY TRACKER',
    };
  }, [hero.id]);

  const renderConsole = () => {
    if (hero.id === 'spider-man') return <SpideyTrackerConsole hero={hero} />;
    if (hero.id === 'iron-man') return <IronManConsole hero={hero} />;
    if (hero.id === 'black-panther') return <WakandaKimoyoConsole hero={hero} />;
    if (['doctor-strange', 'scarlet-witch', 'shang-chi'].includes(hero.id)) {
      return <MysticSanctumConsole hero={hero} />;
    }
    if (['thor', 'captain-marvel', 'star-lord'].includes(hero.id)) {
      return <DeepSpaceNavigator hero={hero} />;
    }
    if (['captain-america', 'winter-soldier', 'black-widow', 'hawkeye', 'sam-wilson'].includes(hero.id)) {
      return <ShieldQuinjetConsole hero={hero} />;
    }
    if (['hulk', 'vision', 'ant-man'].includes(hero.id)) {
      return <SubatomicGammaLab hero={hero} />;
    }
    return <NightAndTimelineConsole hero={hero} />;
  };

  return (
    <section className="rounded-3xl border border-slate-800 bg-[#05080f]/95 p-6 sm:p-8 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5 pb-3 border-b border-slate-800/80">
        <div>
          <p className="font-mono-hud text-[11px] tracking-[0.26em] text-slate-400 uppercase">
            {meta.eyebrow}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5 flex items-center gap-2.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: hero.theme.primary,
                boxShadow: `0 0 10px ${hero.theme.primary}`,
              }}
            />
            {meta.title}
          </h2>
        </div>
        <span className="font-mono-hud text-[10px] tracking-widest text-slate-500 uppercase">
          OPERATIVE SYSTEM // {hero.code}
        </span>
      </div>

      {renderConsole()}
    </section>
  );
}
