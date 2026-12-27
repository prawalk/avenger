import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { soundEngine } from '../../utils/soundEngine';
import { useHiDpiCanvas } from './useHiDpiCanvas';

const OSM_DARK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const INITIAL_ALERTS = [
  { id: 'queensborough', kind: 'PATROL', label: 'QUEENSBOROUGH BRIDGE — 68 MPH', lat: 40.757, lng: -73.9546, color: '#38bdf8', tip: 'Crosswind nominal · Web-swing velocity 68 mph.' },
  { id: 'navy-yard', kind: 'HOSTILE', label: 'VULTURE SALVAGE — NAVY YARD', lat: 40.7019, lng: -73.9737, color: '#f43f5e', tip: 'Chitauri core cargo detected. Use Taser Web to disable rig.' },
  { id: 'fidi', kind: 'HOSTILE', label: 'SHOCKER SEISMIC — FIDI', lat: 40.7075, lng: -74.0113, color: '#f59e0b', tip: 'Gauntlet tremor 4.2Hz. Web shooter ready to intercept.' },
  { id: 'midtown', kind: 'DRONE', label: 'MYSTERIO DRONES — MIDTOWN', lat: 40.7549, lng: -73.984, color: '#ef4444', tip: 'Illusion projectors spoofing optical radar.' },
];

const WEB_TYPES = [
  { id: 'rapid', label: 'RAPID-FIRE', color: '#f8fafc' },
  { id: 'taser', label: 'TASER WEB', color: '#38bdf8' },
  { id: 'splitter', label: 'SPLITTER', color: '#fb7185' },
];

export function SpideyTrackerConsole({ hero }) {
  const [selectedId, setSelectedId] = useState(INITIAL_ALERTS[0].id);
  const [webType, setWebType] = useState('rapid');
  const [shooterArmed, setShooterArmed] = useState(true);
  const [webbedIds, setWebbedIds] = useState({});
  const [fluidPct, setFluidPct] = useState(92);

  const mapBoxRef = useRef(null);
  const mapRef = useRef(null);
  const strandsRef = useRef([]);

  const activeAlert = INITIAL_ALERTS.find((a) => a.id === selectedId) || INITIAL_ALERTS[0];
  const activeWeb = WEB_TYPES.find((w) => w.id === webType) || WEB_TYPES[0];

  useEffect(() => {
    const el = mapBoxRef.current;
    if (!el || mapRef.current) return undefined;
    const map = L.map(el, { center: [40.738, -73.975], zoom: 12, minZoom: 10, maxZoom: 19 });
    mapRef.current = map;

    L.tileLayer(OSM_DARK_TILES, {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      className: 'stark-dark-tiles',
    }).addTo(map);

    INITIAL_ALERTS.forEach((a) => {
      const icon = L.divIcon({
        className: 'hero-tactical-pin',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;"><span class="tactical-pin-ring" style="position:absolute;inset:2px;border-radius:9999px;border:1.5px solid ${a.color};"></span><span style="width:8px;height:8px;border-radius:9999px;background:${a.color};border:1px solid #fff;"></span></div>`,
      });
      const marker = L.marker([a.lat, a.lng], { icon }).addTo(map);
      marker.bindTooltip(a.label, { direction: 'top', offset: [0, -8] });
      marker.on('click', () => {
        soundEngine.playClick();
        setSelectedId(a.id);
        map.flyTo([a.lat, a.lng], 14, { duration: 1.1 });
      });
    });

    const t1 = setTimeout(() => map.invalidateSize(), 180);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);

    return () => {
      clearTimeout(t1);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const webCanvasRef = useHiDpiCanvas((ctx, w, h, now) => {
    ctx.clearRect(0, 0, w, h);
    strandsRef.current = strandsRef.current.filter((s) => now - s.born < 1800);

    strandsRef.current.forEach((s) => {
      const age = (now - s.born) / 1800;
      const alpha = Math.max(0, 1 - age);

      // Soft drop shadow strand
      ctx.save();
      ctx.strokeStyle = `rgba(0,0,0,${alpha * 0.55})`;
      ctx.lineWidth = s.width + 2.5;
      ctx.beginPath();
      ctx.moveTo(s.ox + 3, s.oy + 4);
      ctx.lineTo(s.tx + 3, s.ty + 4);
      ctx.stroke();

      // Luminous main silk strand + radial radar ring
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.ox, s.oy);
      ctx.quadraticCurveTo((s.ox + s.tx) * 0.5, (s.oy + s.ty) * 0.48, s.tx, s.ty);
      ctx.stroke();

      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(s.tx, s.ty, 8 + age * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }, []);

  const shootWebAt = (e) => {
    if (!shooterArmed || !webCanvasRef.current) return;
    const rect = webCanvasRef.current.getBoundingClientRect();
    const tx = e.clientX - rect.left;
    const ty = e.clientY - rect.top;
    const ox = tx < rect.width / 2 ? 0 : rect.width;
    const oy = rect.height;

    soundEngine.playThwip();
    setFluidPct((f) => (f <= 6 ? 100 : f - 5));

    const born = performance.now();
    const offsets = webType === 'splitter' ? [-26, 0, 26] : [0];
    offsets.forEach((dx) => {
      strandsRef.current.push({
        ox,
        oy,
        tx: tx + dx,
        ty: ty + (dx ? -18 : 0),
        color: activeWeb.color,
        width: webType === 'taser' ? 2.5 : 1.7,
        born,
      });
    });

    setWebbedIds((prev) => ({ ...prev, [selectedId]: true }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono-hud">
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between text-[10px]">
          <span className="text-neutral-400">
            {shooterArmed ? 'WEB SHOOTER ARMED — CLICK MAP TO FIRE WEBS' : 'MAP PAN MODE — DRAG TO INSPECT NYC'}
          </span>
          <button
            type="button"
            onClick={() => { soundEngine.playClick(); setShooterArmed((v) => !v); }}
            className={`px-3 py-1 backdrop-blur-md border text-[9px] tracking-[0.2em] cursor-pointer ${
              shooterArmed ? 'border-rose-500/70 text-rose-200 bg-rose-950/40' : 'border-white/20 bg-black/60 text-neutral-300'
            }`}
          >
            {shooterArmed ? '[ MODE: WEB SHOOTER ]' : '[ MODE: PAN MAP ]'}
          </button>
        </div>

        <div className="relative w-full h-72 sm:h-80 border border-white/15 overflow-hidden bg-[#07090e]">
          <div ref={mapBoxRef} className="w-full h-full z-10" />
          <canvas
            ref={webCanvasRef}
            onClick={shootWebAt}
            className={`absolute inset-0 w-full h-full z-20 ${
              shooterArmed ? 'pointer-events-auto cursor-crosshair' : 'pointer-events-none'
            }`}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          {INITIAL_ALERTS.map((a) => {
            const cleared = Boolean(webbedIds[a.id]);
            const sel = a.id === selectedId;
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedId(a.id);
                  mapRef.current?.flyTo([a.lat, a.lng], 14, { duration: 1.1 });
                }}
                className={`p-2.5 backdrop-blur-md border text-left text-[10px] cursor-pointer transition-colors ${
                  sel ? 'border-white/45 bg-white/[0.08] text-white' : 'border-white/10 bg-black/60 text-neutral-400 hover:border-white/25'
                }`}
              >
                <div className="flex justify-between text-[8px] tracking-widest">
                  <span style={{ color: cleared ? '#22c55e' : a.color }}>
                    {cleared ? 'WEBBED · CLEARED' : a.kind}
                  </span>
                </div>
                <div className="truncate font-bold mt-0.5">{a.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 backdrop-blur-md border border-white/15 bg-black/65 p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="border-b border-white/10 pb-3">
            <div className="text-[9px] text-neutral-500 tracking-[0.26em]">KAREN AI · {hero.code}</div>
            <h4 className="font-display text-base font-bold text-white mt-0.5">{activeAlert.label}</h4>
            <p className="font-body text-xs text-neutral-300 mt-1.5">{activeAlert.tip}</p>
          </div>

          <div>
            <div className="flex justify-between text-[10px] text-neutral-400 mb-1.5">
              <span>WEB CARTRIDGE PRESSURE</span>
              <span className="text-white font-bold">{fluidPct}%</span>
            </div>
            <div className="h-[3px] bg-white/10">
              <div className="h-full bg-rose-500 transition-all" style={{ width: `${fluidPct}%` }} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {WEB_TYPES.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => { soundEngine.playClick(); setWebType(w.id); setShooterArmed(true); }}
                className={`py-2 px-2 border text-[9px] font-bold cursor-pointer ${
                  webType === w.id ? 'border-white bg-white/10 text-white' : 'border-white/10 text-neutral-400'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => { soundEngine.playClick(); setWebbedIds({}); setFluidPct(100); }}
          className="w-full py-2.5 border border-white/20 hover:border-white/50 text-[10px] text-white tracking-[0.24em] cursor-pointer"
        >
          [ RESET ALERTS &amp; RELOAD FLUID ]
        </button>
      </div>
    </div>
  );
}
