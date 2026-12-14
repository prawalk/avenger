import React, { useState } from 'react';

/**
 * High-detail stylized MCU Hero SVG artwork & emblem renderer.
 * Guarantees crisp, zero-broken-image portraits at any resolution.
 * If hero.portraitUrl is provided, HeroPortrait renders it and falls back here on error.
 */
export function HeroArtwork({ hero, className = 'w-full h-full' }) {
  const { id, theme } = hero;
  const p = theme.primary;
  const s = theme.secondary;
  const a = theme.accent;

  const renderIllustration = () => {
    switch (id) {
      case 'black-panther':
        return (
          <g>
            {/* Wakandan kinetic ring */}
            <circle cx="150" cy="155" r="108" fill="none" stroke={p} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
            <circle cx="150" cy="155" r="92" fill="none" stroke={s} strokeWidth="1" opacity="0.35" />
            {/* Shoulders & Vibranium Claw Necklace */}
            <path d="M55 275 C65 220 95 202 150 202 C205 202 235 220 245 275 Z" fill="#11131d" stroke={p} strokeWidth="2" />
            {[-46, -30, -15, 0, 15, 30, 46].map((offset, idx) => (
              <polygon
                key={idx}
                points={`${150 + offset - 4},206 ${150 + offset + 4},206 ${150 + offset * 1.08},226`}
                fill="url(#bp-silver)"
                stroke={s}
                strokeWidth="0.6"
              />
            ))}
            {/* Panther Helmet */}
            <path d="M105 90 L92 52 L124 74 L176 74 L208 52 L195 90 L212 135 L194 185 L150 205 L106 185 L88 135 Z" fill="url(#bp-dark)" stroke={p} strokeWidth="2.4" />
            {/* Kinetic energy veins */}
            <path d="M105 98 L128 116 L122 145 M195 98 L172 116 L178 145 M150 76 L150 112 M115 162 L150 184 L185 162" fill="none" stroke={s} strokeWidth="2" strokeLinecap="round" opacity="0.85" />
            {/* Glowing Panther Eyes */}
            <path d="M108 128 L138 136 L132 146 L106 138 Z" fill={a} filter="url(#glow-filter)" />
            <path d="M192 128 L162 136 L168 146 L194 138 Z" fill={a} filter="url(#glow-filter)" />
            {/* Nose bridge */}
            <path d="M142 138 L150 158 L158 138" fill="none" stroke={p} strokeWidth="2" />
          </g>
        );

      case 'iron-man':
        return (
          <g>
            {/* Jarvis Target Ring */}
            <circle cx="150" cy="150" r="106" fill="none" stroke={p} strokeWidth="1.5" strokeDasharray="18 8 4 8" opacity="0.6" />
            {/* Crimson/Gold Shoulders */}
            <path d="M48 278 C60 218 96 202 150 202 C204 202 240 218 252 278 Z" fill="#7f1d1d" stroke={s} strokeWidth="2.5" />
            {/* Chest Arc Reactor */}
            <polygon points="150,218 170,232 162,258 138,258 130,232" fill="#082f49" stroke={p} strokeWidth="2.2" />
            <circle cx="150" cy="239" r="10" fill={a} filter="url(#glow-filter)" />
            {/* Mark LXXXV Helmet */}
            <path d="M104 82 C104 54 196 54 196 82 L206 144 L188 188 L164 198 L136 198 L112 188 L94 144 Z" fill="#991b1b" stroke="#fbbf24" strokeWidth="2" />
            {/* Gold Faceplate */}
            <path d="M116 86 L138 96 L162 96 L184 86 L190 140 L176 176 L150 186 L124 176 L110 140 Z" fill="url(#gold-grad)" stroke="#78350f" strokeWidth="1.4" />
            {/* Chin / Jaw vent */}
            <path d="M132 166 L168 166 L162 182 L138 182 Z" fill="#7f1d1d" stroke="#fbbf24" strokeWidth="1.2" />
            {/* Glowing Arc-Cyan Eyes */}
            <path d="M116 124 L142 130 L138 139 L116 134 Z" fill={a} filter="url(#glow-filter)" />
            <path d="M184 124 L158 130 L162 139 L184 134 Z" fill={a} filter="url(#glow-filter)" />
            {/* Forehead panel lines */}
            <path d="M150 62 L150 94" stroke="#fbbf24" strokeWidth="2" opacity="0.7" />
          </g>
        );

      case 'thor':
        return (
          <g>
            {/* Bifrost & Lightning Aura */}
            <circle cx="150" cy="148" r="105" fill="none" stroke={p} strokeWidth="1.5" strokeDasharray="10 5" opacity="0.5" />
            <polyline points="72,62 96,98 84,104 114,142" fill="none" stroke={a} strokeWidth="2.4" opacity="0.85" filter="url(#glow-filter)" />
            <polyline points="228,62 204,98 216,104 186,142" fill="none" stroke={a} strokeWidth="2.4" opacity="0.85" filter="url(#glow-filter)" />
            {/* Crimson Cape & Asgardian Plate */}
            <path d="M44 278 L72 198 L228 198 L256 278 Z" fill="#7f1d1d" opacity="0.9" />
            <path d="M72 278 C80 218 106 202 150 202 C194 202 220 218 228 278 Z" fill="#1e293b" stroke={p} strokeWidth="2" />
            {/* Six Asgardian Armor Discs */}
            {[-28, 28].map((x) =>
              [224, 250].map((y) => (
                <circle key={`${x}-${y}`} cx={150 + x} cy={y} r="9" fill="#475569" stroke={s} strokeWidth="1.5" />
              ))
            )}
            {/* Winged Helmet Silhouette & Lightning Eyes */}
            <path d="M108 114 C108 72 192 72 192 114 L188 168 L150 192 L112 168 Z" fill="#1e293b" stroke={s} strokeWidth="2" />
            {/* Helmet Wings */}
            <path d="M108 116 L66 72 L78 104 L62 98 L104 132 Z" fill="url(#bp-silver)" stroke={p} strokeWidth="1.5" />
            <path d="M192 116 L234 72 L222 104 L238 98 L196 132 Z" fill="url(#bp-silver)" stroke={p} strokeWidth="1.5" />
            {/* Glowing Storm Eyes */}
            <ellipse cx="132" cy="134" rx="10" ry="5" fill={a} filter="url(#glow-filter)" />
            <ellipse cx="168" cy="134" rx="10" ry="5" fill={a} filter="url(#glow-filter)" />
            {/* Stormbreaker silhouette behind */}
            <path d="M150 42 L150 80" stroke="#94a3b8" strokeWidth="5" strokeLinecap="round" />
            <path d="M132 54 L172 48 L166 72 L132 66 Z" fill="#cbd5e1" stroke={p} strokeWidth="1.4" />
          </g>
        );

      case 'captain-america':
        return (
          <g>
            {/* Iconic Vibranium Shield Backdrop */}
            <circle cx="150" cy="148" r="108" fill="#b91c1c" stroke="#e2e8f0" strokeWidth="2" opacity="0.92" />
            <circle cx="150" cy="148" r="88" fill="#e2e8f0" />
            <circle cx="150" cy="148" r="68" fill="#b91c1c" />
            <circle cx="150" cy="148" r="48" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
            {/* Center 5-point Star */}
            <polygon
              points="150,104 162,134 194,135 168,154 177,185 150,167 123,185 132,154 106,135 138,134"
              fill="#f8fafc"
              filter="url(#glow-filter)"
            />
            {/* Tactical Helmet Silhouette Foreground */}
            <path d="M88 278 C95 232 118 214 150 214 C182 214 205 232 212 278 Z" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
            <path d="M126 226 L150 258 L174 226" fill="none" stroke="#f8fafc" strokeWidth="2.5" />
            {/* A Emblem badge */}
            <text x="150" y="270" textAnchor="middle" fill="#f8fafc" fontSize="18" fontWeight="900" fontFamily="Orbitron, sans-serif">
              A
            </text>
          </g>
        );

      case 'spider-man':
        return (
          <g>
            {/* Web Radial Backdrop */}
            <circle cx="150" cy="148" r="108" fill="none" stroke={p} strokeWidth="1.2" opacity="0.35" />
            <circle cx="150" cy="148" r="76" fill="none" stroke={p} strokeWidth="1" opacity="0.3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1="150"
                  y1="148"
                  x2={150 + Math.cos(rad) * 112}
                  y2={148 + Math.sin(rad) * 112}
                  stroke={p}
                  strokeWidth="1"
                  opacity="0.3"
                />
              );
            })}
            {/* Iron Spider Shoulders */}
            <path d="M55 278 C66 218 100 202 150 202 C200 202 234 218 245 278 Z" fill="#991b1b" stroke="#fbbf24" strokeWidth="2" />
            <path d="M115 208 L150 250 L185 208" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="1.8" />
            {/* Spider Mask */}
            <path d="M102 115 C102 62 198 62 198 115 C198 164 176 196 150 196 C124 196 102 164 102 115 Z" fill="#b91c1c" stroke="#111827" strokeWidth="2.5" />
            {/* Mask Web Lines */}
            <path d="M150 68 L150 194 M104 128 L196 128 M112 92 L188 164 M188 92 L112 164" stroke="#450a0a" strokeWidth="1.3" opacity="0.65" />
            {/* Expressive Glowing Lenses */}
            <path d="M110 112 C126 114 140 128 142 145 C124 148 110 135 110 112 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            <path d="M115 117 C127 119 136 129 137 140 C124 142 115 133 115 117 Z" fill={a} opacity="0.95" filter="url(#glow-filter)" />
            <path d="M190 112 C174 114 160 128 158 145 C176 148 190 135 190 112 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            <path d="M185 117 C173 119 164 129 163 140 C176 142 185 133 185 117 Z" fill={a} opacity="0.95" filter="url(#glow-filter)" />
          </g>
        );

      case 'doctor-strange':
        return (
          <g>
            {/* Eldritch Mandala Halo */}
            <circle cx="150" cy="140" r="106" fill="none" stroke={p} strokeWidth="2" strokeDasharray="8 4" opacity="0.75" />
            <rect x="75" y="65" width="150" height="150" fill="none" stroke={s} strokeWidth="1.5" opacity="0.55" />
            <rect x="75" y="65" width="150" height="150" fill="none" stroke={p} strokeWidth="1.5" opacity="0.55" transform="rotate(45 150 140)" />
            {/* Cloak of Levitation High Collar */}
            <path d="M62 278 L80 146 L118 168 L150 185 L182 168 L220 146 L238 278 Z" fill="#991b1b" stroke="#fbbf24" strokeWidth="2" />
            {/* Sorcerer Tunic */}
            <path d="M90 278 L108 195 L192 195 L210 278 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2" />
            {/* Eye of Agamotto */}
            <ellipse cx="150" cy="232" rx="22" ry="13" fill="#b45309" stroke="#fde68a" strokeWidth="2" />
            <circle cx="150" cy="232" r="7" fill="#22c55e" filter="url(#glow-filter)" />
            {/* Sanctum Window / Head Silhouette */}
            <circle cx="150" cy="134" r="38" fill="#0f172a" stroke={p} strokeWidth="2" />
            <circle cx="150" cy="134" r="28" fill="none" stroke={a} strokeWidth="1.2" opacity="0.6" />
            <path d="M122 134 Q150 108 178 134 Q150 160 122 134 Z" fill="none" stroke={s} strokeWidth="2" />
            <circle cx="150" cy="134" r="6" fill={a} filter="url(#glow-filter)" />
          </g>
        );

      case 'scarlet-witch':
        return (
          <g>
            {/* Chaos Hexagon Aura */}
            <polygon points="150,34 246,90 246,200 150,256 54,200 54,90" fill="none" stroke={p} strokeWidth="2" opacity="0.6" />
            <polygon points="150,52 230,98 230,192 150,238 70,192 70,98" fill="none" stroke={s} strokeWidth="1.4" strokeDasharray="6 4" opacity="0.6" />
            {/* Scarlet Silhouette & Mantle */}
            <path d="M62 278 C78 212 108 196 150 196 C192 196 222 212 238 278 Z" fill="#4c0519" stroke={p} strokeWidth="2" />
            <path d="M114 142 C114 96 186 96 186 142 L176 190 L150 202 L124 190 Z" fill="#180812" stroke={s} strokeWidth="1.5" />
            {/* Iconic Scarlet Witch Crown */}
            <path
              d="M96 122 L84 68 L118 96 L150 42 L182 96 L216 68 L204 122 L176 106 L150 118 L124 106 Z"
              fill={p}
              stroke={a}
              strokeWidth="2"
              filter="url(#glow-filter)"
            />
            {/* Glowing Chaos Eyes */}
            <ellipse cx="133" cy="146" rx="8" ry="4.5" fill={a} filter="url(#glow-filter)" />
            <ellipse cx="167" cy="146" rx="8" ry="4.5" fill={a} filter="url(#glow-filter)" />
            {/* Floating Chaos Orbs */}
            <circle cx="76" cy="176" r="14" fill={p} opacity="0.65" filter="url(#glow-filter)" />
            <circle cx="224" cy="176" r="14" fill={p} opacity="0.65" filter="url(#glow-filter)" />
          </g>
        );

      case 'hulk':
        return (
          <g>
            {/* Gamma Fracture Backdrop */}
            <circle cx="150" cy="148" r="106" fill="none" stroke={p} strokeWidth="2" strokeDasharray="14 6" opacity="0.55" />
            <polyline points="56,95 94,116 82,140 112,155" fill="none" stroke={s} strokeWidth="2.2" opacity="0.7" />
            <polyline points="244,95 206,116 218,140 188,155" fill="none" stroke={s} strokeWidth="2.2" opacity="0.7" />
            {/* Massive Traps & Shoulders */}
            <path d="M28 278 C42 190 88 176 150 176 C212 176 258 190 272 278 Z" fill="#14532d" stroke={p} strokeWidth="2.5" />
            {/* Heavy Jaw & Brow */}
            <path d="M98 112 C98 68 202 68 202 112 L208 164 L182 198 L118 198 L92 164 Z" fill="#166534" stroke={s} strokeWidth="2" />
            {/* Brow furrow */}
            <path d="M110 120 L146 132 L154 132 L190 120" fill="none" stroke="#052e16" strokeWidth="5" strokeLinecap="round" />
            {/* Glowing Gamma Eyes */}
            <polygon points="114,132 142,138 136,146 114,142" fill={a} filter="url(#glow-filter)" />
            <polygon points="186,132 158,138 164,146 186,142" fill={a} filter="url(#glow-filter)" />
            {/* Gamma Radiation Trefoil Emblem on Chest */}
            <circle cx="150" cy="238" r="18" fill="#052e16" stroke={p} strokeWidth="2" />
            <circle cx="150" cy="238" r="5" fill={a} />
          </g>
        );

      case 'black-widow':
        return (
          <g>
            {/* Red Room Targeting Reticle */}
            <circle cx="150" cy="148" r="102" fill="none" stroke={p} strokeWidth="1.6" strokeDasharray="12 6" opacity="0.65" />
            <circle cx="150" cy="148" r="78" fill="none" stroke={s} strokeWidth="1.2" opacity="0.45" />
            {/* Iconic Red Hourglass Emblem */}
            <polygon
              points="102,74 198,74 158,148 198,222 102,222 142,148"
              fill="url(#bw-red)"
              stroke="#fca5a5"
              strokeWidth="2"
              filter="url(#glow-filter)"
            />
            {/* Widow's Bite Electro Arcs */}
            <circle cx="72" cy="212" r="12" fill="none" stroke={s} strokeWidth="2.5" filter="url(#glow-filter)" />
            <circle cx="228" cy="212" r="12" fill="none" stroke={s} strokeWidth="2.5" filter="url(#glow-filter)" />
            <path d="M72 212 L106 186 M228 212 L194 186" stroke={s} strokeWidth="2" strokeDasharray="4 3" />
          </g>
        );

      case 'ant-man':
        return (
          <g>
            {/* Quantum Scale Rings */}
            <circle cx="150" cy="148" r="108" fill="none" stroke={p} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.55" />
            <circle cx="150" cy="148" r="88" fill="none" stroke={s} strokeWidth="1" opacity="0.35" />
            {/* Suit Shoulders */}
            <path d="M58 278 C70 218 102 204 150 204 C198 204 230 218 242 278 Z" fill="#881337" stroke="#94a3b8" strokeWidth="2" />
            {/* Ant-Man Helmet */}
            <path d="M104 114 C104 66 196 66 196 114 L200 160 L174 198 L126 198 L100 160 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5" />
            {/* Respirator Mouthpiece */}
            <path d="M126 164 L174 164 L168 194 L132 194 Z" fill="#475569" stroke={p} strokeWidth="2" />
            <circle cx="150" cy="179" r="8" fill="#1e293b" stroke={p} strokeWidth="1.8" />
            {/* Glowing Red Visor Lenses */}
            <path d="M112 118 L144 128 L138 148 L112 140 Z" fill={p} stroke="#fecdd3" strokeWidth="1.5" filter="url(#glow-filter)" />
            <path d="M188 118 L156 128 L162 148 L188 140 Z" fill={p} stroke="#fecdd3" strokeWidth="1.5" filter="url(#glow-filter)" />
            {/* Helmet Antennae */}
            <path d="M120 84 L96 48 M180 84 L204 48" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="96" cy="48" r="4" fill={p} />
            <circle cx="204" cy="48" r="4" fill={p} />
          </g>
        );

      case 'captain-marvel':
        return (
          <g>
            {/* Binary Cosmic Flare Rays */}
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={150 + Math.cos(rad) * 58}
                  y1={146 + Math.sin(rad) * 58}
                  x2={150 + Math.cos(rad) * 112}
                  y2={146 + Math.sin(rad) * 112}
                  stroke={p}
                  strokeWidth={deg % 90 === 0 ? '3' : '1.4'}
                  opacity="0.65"
                />
              );
            })}
            {/* Kree Suit Shoulders */}
            <path d="M52 278 C66 218 100 202 150 202 C200 202 234 218 248 278 Z" fill="#1e3a8a" stroke={p} strokeWidth="2.2" />
            <path d="M84 232 L150 250 L216 232" fill="none" stroke="#dc2626" strokeWidth="8" />
            {/* Hala 8-Point Starburst Crest */}
            <polygon
              points="150,62 165,122 226,104 176,146 226,188 165,170 150,230 135,170 74,188 124,146 74,104 135,122"
              fill="url(#gold-grad)"
              stroke={a}
              strokeWidth="2"
              filter="url(#glow-filter)"
            />
            <circle cx="150" cy="146" r="14" fill={a} />
          </g>
        );

      case 'star-lord':
      default:
        return (
          <g>
            {/* Cassette / Cosmic Orbit Ring */}
            <circle cx="150" cy="148" r="106" fill="none" stroke={p} strokeWidth="1.8" strokeDasharray="16 6" opacity="0.65" />
            <circle cx="150" cy="148" r="88" fill="none" stroke={s} strokeWidth="1.2" opacity="0.45" />
            {/* Ravager Trench Coat */}
            <path d="M52 278 C66 218 98 202 150 202 C202 202 234 218 248 278 Z" fill="#7f1d1d" stroke={s} strokeWidth="2" />
            {/* Star-Lord Helmet */}
            <path d="M104 114 C104 68 196 68 196 114 L196 168 L170 198 L130 198 L104 168 Z" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
            {/* Glowing Crimson Ravager Eyes */}
            <circle cx="128" cy="134" r="14" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="128" cy="134" r="8" fill="#ef4444" filter="url(#glow-filter)" />
            <circle cx="172" cy="134" r="14" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2" />
            <circle cx="172" cy="134" r="8" fill="#ef4444" filter="url(#glow-filter)" />
            {/* Breathing Mask Grille */}
            <path d="M126 160 L174 160 L166 192 L134 192 Z" fill="#334155" stroke={s} strokeWidth="1.6" />
            <line x1="136" y1="168" x2="164" y2="168" stroke="#94a3b8" strokeWidth="2" />
            <line x1="138" y1="178" x2="162" y2="178" stroke="#94a3b8" strokeWidth="2" />
            {/* Ear Deployable Pods */}
            <rect x="92" y="122" width="12" height="30" rx="4" fill={p} stroke="#fde047" strokeWidth="1.4" />
            <rect x="196" y="122" width="12" height="30" rx="4" fill={p} stroke="#fde047" strokeWidth="1.4" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 300 280"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${hero.alias} holographic emblem`}
    >
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={p} stopOpacity="0.38" />
          <stop offset="65%" stopColor={s} stopOpacity="0.1" />
          <stop offset="100%" stopColor="#04060c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bp-dark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e1b2e" />
          <stop offset="100%" stopColor="#090a12" />
        </linearGradient>
        <linearGradient id="bp-silver" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="bw-red" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <filter id="glow-filter" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="150" cy="145" r="128" fill={`url(#bg-${id})`} />
      {renderIllustration()}
    </svg>
  );
}

/**
 * Renders local real hero photo (/images/heroes/<id>.jpg) with object-cover object-top,
 * cleanly falling back to HeroArtwork SVG only on missing URL or load failure.
 */
export function HeroPortrait({ hero, className = 'w-full h-full' }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (hero.portraitUrl && !imgFailed) {
    return (
      <img
        src={hero.portraitUrl}
        alt={`${hero.alias} — ${hero.realName}`}
        className={`${className} object-cover object-top`}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return <HeroArtwork hero={hero} className={className} />;
}
