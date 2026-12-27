import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { soundEngine } from '../../../utils/soundEngine';
import { useHiDpiCanvas } from '../../tactical/useHiDpiCanvas';
import { drawBloomPath, drawBloomSprite } from '../vfx/bloomPass';
import { getGlowSprite, getSmokeSprite } from '../vfx/sprites';

const OSM_DARK_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const INITIAL_ALERTS = [
  { id: 'queensborough', kind: 'PATROL', label: 'QUEENSBOROUGH BRIDGE — 68 MPH', lat: 40.757, lng: -73.9546, color: '#38bdf8', tip: 'Crosswind nominal · Web-swing velocity 68 mph.' },
  { id: 'navy-yard', kind: 'HOSTILE', label: 'VULTURE SALVAGE — NAVY YARD', lat: 40.7019, lng: -73.9737, color: '#f43f5e', tip: 'Chitauri core cargo detected. Use Taser Web to disable rig.' },
  { id: 'fidi', kind: 'HOSTILE', label: 'SHOCKER SEISMIC — FIDI', lat: 40.7075, lng: -74.0113, color: '#f59e0b', tip: 'Gauntlet tremor 4.2Hz. Web shooter ready to intercept.' },
  { id: 'midtown', kind: 'DRONE', label: 'MYSTERIO DRONES — MIDTOWN', lat: 40.7549, lng: -73.984, color: '#ef4444', tip: 'Illusion projectors spoofing optical radar.' },
];

const WEB_TYPES = [
  { id: 'rapid', label: 'RAPID-FIRE', color: '#f8fafc', mid: '#cbd5e1' },
  { id: 'taser', label: 'TASER WEB', color: '#e0f2fe', mid: '#38bdf8' },
  { id: 'splitter', label: 'SPLITTER', color: '#ffe4e6', mid: '#fb7185' },
];

export function SpiderManModule({ hero }) {
  const [selectedId, setSelectedId] = useState(INITIAL_ALERTS[0].id);
  const [webType, setWebType] = useState('rapid');
  const [shooterArmed, setShooterArmed] = useState(true);
  const [webbedIds, setWebbedIds] = useState({});
  const [fluidPct, setFluidPct] = useState(92);

  const mapBoxRef = useRef(null);
  const mapRef = useRef(null);
  const strandsRef = useRef([]);
  const activeAlertRef = useRef(INITIAL_ALERTS[0]);

  const activeAlert = INITIAL_ALERTS.find((a) => a.id === selectedId) || INITIAL_ALERTS[0];
  const activeWeb = WEB_TYPES.find((w) => w.id === webType) || WEB_TYPES[0];

  useEffect(() => {
    activeAlertRef.current = activeAlert;
  }, [activeAlert]);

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

    const puffSprite = getSmokeSprite('#e2e8f0', 64);
    const glowWhite = getGlowSprite('#f8fafc', 64);

    // Layered radar pulse rings around active NYC alert coordinates
    const map = mapRef.current;
    const alert = activeAlertRef.current;
    if (map && alert) {
      const pt = map.latLngToContainerPoint([alert.lat, alert.lng]);
      if (pt.x > -40 && pt.x < w + 40 && pt.y > -40 && pt.y < h + 40) {
        const radarSprite = getGlowSprite(alert.color, 96);
        for (let k = 0; k < 2; k++) {
          const cycle = ((now * 0.0007 + k * 0.5) % 1);
          const rad = 10 + cycle * 42;
          drawBloomPath(
            ctx,
            (c) => {
              c.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
            },
            {
              coreColor: '#ffffff',
              midColor: alert.color,
              outerColor: alert.color,
              coreWidth: 0.9,
              midWidth: 2.2,
              outerWidth: 7.0,
              alpha: (1 - cycle) * 0.65,
            }
          );
        }
        drawBloomSprite(ctx, radarSprite, pt.x, pt.y, 16, 0.55);
      }
    }

    // Multi-strand elastic silk cables: initial curve lag -> taut snap recoil -> drop shadow -> glossy highlight + anchor puffs
    strandsRef.current = strandsRef.current.filter((s) => now - s.born < 2200);

    strandsRef.current.forEach((s) => {
      const ageMs = now - s.born;
      const travelT = Math.min(1, ageMs / 135);
      const fadeAlpha = ageMs > 1500 ? Math.max(0, 1 - (ageMs - 1500) / 700) : 1;

      const curX = s.ox + (s.tx - s.ox) * travelT;
      const curY = s.oy + (s.ty - s.oy) * travelT;
      const dx = curX - s.ox;
      const dy = curY - s.oy;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;

      // Curve lag while flying -> damped transverse snap recoil after locking target
      const postImpactSec = Math.max(0, (ageMs - 135) * 0.001);
      const lagAmp =
        travelT < 1
          ? Math.sin(travelT * Math.PI) * 34 * s.curveDir
          : Math.sin(postImpactSec * 38) * Math.exp(-postImpactSec * 7.5) * 20 * s.curveDir;

      const midX = (s.ox + curX) * 0.5 + nx * lagAmp;
      const midY = (s.oy + curY) * 0.5 + ny * lagAmp;

      // Cast drop shadow over dark street map
      ctx.save();
      ctx.globalAlpha = fadeAlpha * 0.62;
      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.lineWidth = s.width + 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.ox + 4, s.oy + 6);
      ctx.quadraticCurveTo(midX + 4, midY + 6, curX + 4, curY + 6);
      ctx.stroke();
      ctx.restore();

      // Braided secondary silk strands twisting around main cable
      [-1, 1].forEach((side) => {
        const subMidX = midX + nx * side * (4.5 - travelT * 1.8);
        const subMidY = midY + ny * side * (4.5 - travelT * 1.8);
        drawBloomPath(
          ctx,
          (c) => {
            c.moveTo(s.ox, s.oy);
            c.quadraticCurveTo(subMidX, subMidY, curX, curY);
          },
          {
            coreColor: '#ffffff',
            midColor: s.midColor,
            outerColor: s.midColor,
            coreWidth: 0.7,
            midWidth: 1.5,
            outerWidth: 4.0,
            alpha: fadeAlpha * 0.62,
          }
        );
      });

      // Primary glossy highlight silk strand
      drawBloomPath(
        ctx,
        (c) => {
          c.moveTo(s.ox, s.oy);
          c.quadraticCurveTo(midX, midY, curX, curY);
        },
        {
          coreColor: '#ffffff',
          midColor: s.color,
          outerColor: s.midColor,
          coreWidth: 1.5,
          midWidth: s.width + 1.2,
          outerWidth: s.width + 5.5,
          alpha: fadeAlpha * 0.95,
        }
      );

      // Impact anchor puff + silk tether node when locked
      if (travelT >= 1) {
        const puffAlpha = Math.max(0, 1 - postImpactSec * 1.4);
        if (puffAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = puffAlpha * 0.55;
          const r = 12 + postImpactSec * 30;
          ctx.drawImage(puffSprite, s.tx - r, s.ty - r, r * 2, r * 2);
          ctx.restore();
        }
        drawBloomSprite(ctx, glowWhite, s.tx, s.ty, 9, fadeAlpha * 0.85);
      }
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
    offsets.forEach((dx, idx) => {
      strandsRef.current.push({
        ox,
        oy,
        tx: tx + dx,
        ty: ty + (dx ? -18 : 0),
        color: activeWeb.color,
        midColor: activeWeb.mid,
        width: webType === 'taser' ? 2.4 : 1.7,
        curveDir: idx % 2 === 0 ? 1 : -1,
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
            onClick={() => {
              soundEngine.playClick();
              setShooterArmed((v) => !v);
            }}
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
                onClick={() => {
                  soundEngine.playClick();
                  setWebType(w.id);
                  setShooterArmed(true);
                }}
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
          onClick={() => {
            soundEngine.playClick();
            setWebbedIds({});
            setFluidPct(100);
          }}
          className="w-full py-2.5 border border-white/20 hover:border-white/50 text-[10px] text-white tracking-[0.24em] cursor-pointer"
        >
          [ RESET ALERTS &amp; RELOAD FLUID ]
        </button>
      </div>
    </div>
  );
}
