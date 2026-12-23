import { useId } from "react";
import type { LofiSceneId } from "../../../data/musicLibrary";

interface LofiSceneArtProps {
  scene: LofiSceneId;
  playing: boolean;
  className?: string;
}

/**
 * Pure SVG + CSS-animated cozy lo-fi cover scenes (offline, zero external assets).
 * Animations pause cleanly when not playing or when prefers-reduced-motion is active.
 */
export function LofiSceneArt({ scene, playing, className = "" }: LofiSceneArtProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const animState = playing ? "running" : "paused";

  if (scene === "rain_window") {
    const skyId = `${uid}-rain-sky`;
    const glowId = `${uid}-candle-glow`;
    return (
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className={`lofi-scene block h-full w-full ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#07131a" />
            <stop offset="55%" stopColor="#0e2226" />
            <stop offset="100%" stopColor="#162820" />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4c96b" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#f4c96b" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="320" height="180" fill={`url(#${skyId})`} />

        {/* Distant blurred warm city bokeh */}
        <circle cx="62" cy="86" r="14" fill="#f4c96b" opacity="0.16" />
        <circle cx="108" cy="76" r="10" fill="#8bff00" opacity="0.1" />
        <circle cx="195" cy="82" r="18" fill="#f4c96b" opacity="0.14" />
        <circle cx="256" cy="72" r="12" fill="#8bff00" opacity="0.12" />

        {/* Window mullions */}
        <rect x="0" y="0" width="16" height="180" fill="#060c09" />
        <rect x="304" y="0" width="16" height="180" fill="#060c09" />
        <rect x="155" y="0" width="10" height="132" fill="#060c09" />
        <rect x="16" y="64" width="288" height="6" fill="#060c09" opacity="0.85" />

        {/* Diagonal falling rain */}
        {[34, 68, 96, 128, 178, 212, 240, 272, 290, 52, 140, 224].map((x, idx) => (
          <line
            key={x}
            x1={x}
            y1={-10}
            x2={x - 10}
            y2={18}
            stroke="#b2ff59"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
            style={{
              animation: `lofi-rain ${1.7 + (idx % 4) * 0.38}s linear infinite`,
              animationDelay: `${(idx * 0.27) % 1.8}s`,
              animationPlayState: animState
            }}
          />
        ))}

        {/* Wooden table sill */}
        <rect x="0" y="130" width="320" height="50" fill="#0b120d" />
        <rect x="0" y="130" width="320" height="2" fill="#8bff00" opacity="0.16" />

        {/* Open Bible on table */}
        <path
          d="M92 148 Q120 138 148 146 Q176 138 204 148 L200 166 Q176 158 148 164 Q120 158 96 166 Z"
          fill="#d9d2c0"
          opacity="0.88"
        />
        <line x1="148" y1="146" x2="148" y2="164" stroke="#857c68" strokeWidth="1.2" />
        <line x1="148" y1="146" x2="152" y2="170" stroke="#8bff00" strokeWidth="1.6" opacity="0.8" />

        {/* Warm flickering candle */}
        <circle
          cx="236"
          cy="116"
          r="38"
          fill={`url(#${glowId})`}
          style={{
            animation: "lofi-flicker 2.4s ease-in-out infinite",
            animationPlayState: animState
          }}
        />
        <rect x="229" y="122" width="14" height="26" rx="2" fill="#e7dfc8" />
        <path
          d="M236 106 Q241 114 236 121 Q231 114 236 106 Z"
          fill="#f4c96b"
          style={{
            transformOrigin: "236px 120px",
            animation: "lofi-flicker 1.1s ease-in-out infinite",
            animationPlayState: animState
          }}
        />

        {/* Steaming tea cup */}
        <rect x="44" y="134" width="24" height="22" rx="4" fill="#1f3428" stroke="#8bff00" strokeOpacity="0.3" />
        <path d="M68 139 Q77 141 75 148 Q73 152 68 151" fill="none" stroke="#1f3428" strokeWidth="3" />
        {[51, 59].map((x, idx) => (
          <path
            key={x}
            d={`M${x} 130 Q${x + 4} 122 ${x - 1} 114`}
            fill="none"
            stroke="#e7f0e2"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{
              animation: `lofi-steam 2.8s ease-in-out infinite`,
              animationDelay: `${idx * 1.1}s`,
              animationPlayState: animState
            }}
          />
        ))}
      </svg>
    );
  }

  if (scene === "night_campus") {
    const skyId = `${uid}-night-sky`;
    const haloId = `${uid}-moon-halo`;
    return (
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className={`lofi-scene block h-full w-full ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050b12" />
            <stop offset="55%" stopColor="#0b1f1c" />
            <stop offset="100%" stopColor="#122b20" />
          </linearGradient>
          <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e7f0e2" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#8bff00" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="320" height="180" fill={`url(#${skyId})`} />

        {/* Soft aurora wave */}
        <path
          d="M-10 78 Q70 38 160 66 T330 48 L330 98 Q240 82 150 96 T-10 108 Z"
          fill="#8bff00"
          opacity="0.09"
          style={{
            animation: "lofi-flicker 5s ease-in-out infinite",
            animationPlayState: animState
          }}
        />

        {/* Twinkling stars */}
        {[
          [32, 26], [74, 48], [116, 22], [164, 38], [214, 18], [278, 32],
          [56, 72], [190, 62], [296, 68], [142, 54], [244, 52]
        ].map(([cx, cy], idx) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={idx % 3 === 0 ? 1.8 : 1.1}
            fill="#e7f0e2"
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              animation: `lofi-twinkle ${2.2 + (idx % 4) * 0.6}s ease-in-out infinite`,
              animationDelay: `${idx * 0.25}s`,
              animationPlayState: animState
            }}
          />
        ))}

        {/* Crescent moon & halo */}
        <circle cx="246" cy="48" r="34" fill={`url(#${haloId})`} />
        <circle cx="246" cy="48" r="14" fill="#f3efe2" />
        <circle cx="252" cy="44" r="12" fill="#07131a" />

        {/* Distant hills */}
        <path d="M0 132 Q80 96 168 124 T320 116 L320 180 L0 180 Z" fill="#0b1a14" />
        <path d="M0 148 Q112 114 218 142 T320 134 L320 180 L0 180 Z" fill="#060d09" />

        {/* Quiet distant hilltop cross silhouette */}
        <g transform="translate(154, 102)">
          <rect x="-1.6" y="0" width="3.2" height="24" rx="1" fill="#060d09" />
          <rect x="-8" y="6" width="16" height="3" rx="1" fill="#060d09" />
          <circle
            cx="0"
            cy="7"
            r="14"
            fill="#8bff00"
            opacity="0.12"
            style={{
              animation: "lofi-flicker 3.6s ease-in-out infinite",
              animationPlayState: animState
            }}
          />
        </g>

        {/* Floating light motes */}
        {[[82, 134], [218, 128], [134, 152], [268, 148]].map(([cx, cy], idx) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.5"
            fill="#b2ff59"
            style={{
              animation: `lofi-float ${4 + idx * 0.8}s ease-in-out infinite`,
              animationDelay: `${idx * 0.6}s`,
              animationPlayState: animState
            }}
          />
        ))}
      </svg>
    );
  }

  if (scene === "guitar_corner") {
    const bgId = `${uid}-room-bg`;
    const lampId = `${uid}-floor-lamp`;
    return (
      <svg
        viewBox="0 0 320 180"
        preserveAspectRatio="xMidYMid slice"
        className={`lofi-scene block h-full w-full ${className}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a1612" />
            <stop offset="60%" stopColor="#122119" />
            <stop offset="100%" stopColor="#1c1c12" />
          </linearGradient>
          <radialGradient id={lampId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4c96b" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#f4c96b" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="320" height="180" fill={`url(#${bgId})`} />

        {/* Twilight wall window */}
        <rect x="26" y="20" width="96" height="92" rx="4" fill="#07131a" stroke="#21352a" strokeWidth="4" />
        <line x1="74" y1="20" x2="74" y2="112" stroke="#21352a" strokeWidth="3" />
        <line x1="26" y1="66" x2="122" y2="66" stroke="#21352a" strokeWidth="3" />
        <circle cx="96" cy="44" r="8" fill="#f3efe2" opacity="0.88" />
        <circle cx="48" cy="36" r="1.4" fill="#e7f0e2" style={{ animation: "lofi-twinkle 2.6s infinite", animationPlayState: animState }} />
        <circle cx="62" cy="52" r="1.1" fill="#e7f0e2" style={{ animation: "lofi-twinkle 3.2s infinite 0.5s", animationPlayState: animState }} />

        {/* Warm floor lamp & glow */}
        <circle
          cx="236"
          cy="66"
          r="72"
          fill={`url(#${lampId})`}
          style={{
            animation: "lofi-flicker 3.2s ease-in-out infinite",
            animationPlayState: animState
          }}
        />
        <line x1="236" y1="64" x2="236" y2="156" stroke="#2c2920" strokeWidth="3" />
        <polygon points="216,66 256,66 248,44 224,44" fill="#f4c96b" opacity="0.82" />
        <rect x="220" y="156" width="32" height="5" rx="2" fill="#2c2920" />

        {/* Cozy floor */}
        <rect x="0" y="148" width="320" height="32" fill="#080e0a" />
        <rect x="0" y="148" width="320" height="1.5" fill="#f4c96b" opacity="0.16" />

        {/* Acoustic guitar leaning */}
        <g transform="translate(158, 124) rotate(-14)">
          <rect x="-3" y="-66" width="6" height="50" rx="2" fill="#3a291a" />
          <rect x="-6" y="-72" width="12" height="10" rx="2" fill="#291c12" />
          <ellipse cx="0" cy="-12" rx="14" ry="15" fill="#8b5e34" />
          <ellipse cx="0" cy="8" rx="19" ry="20" fill="#7c522c" />
          <circle cx="0" cy="-4" r="6" fill="#18110b" />
          <rect x="-7" y="10" width="14" height="3" rx="1" fill="#291c12" />
          <line x1="-1.5" y1="-64" x2="-1.5" y2="10" stroke="#f3efe2" strokeOpacity="0.45" strokeWidth="0.6" />
          <line x1="0" y1="-64" x2="0" y2="10" stroke="#f3efe2" strokeOpacity="0.45" strokeWidth="0.6" />
          <line x1="1.5" y1="-64" x2="1.5" y2="10" stroke="#f3efe2" strokeOpacity="0.45" strokeWidth="0.6" />
        </g>

        {/* Floating golden dust motes */}
        {[[198, 92], [248, 98], [176, 68], [218, 122], [110, 134]].map(([cx, cy], idx) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="1.6"
            fill="#f4c96b"
            style={{
              animation: `lofi-float ${3.5 + idx * 0.65}s ease-in-out infinite`,
              animationDelay: `${idx * 0.55}s`,
              animationPlayState: animState
            }}
          />
        ))}
      </svg>
    );
  }

  // Default: "desk" — Lofi Girl-inspired twilight study desk with monitor, lamp, cat, steaming coffee
  const skyId = `${uid}-desk-sky`;
  const coneId = `${uid}-lamp-cone`;
  const screenId = `${uid}-screen-glow`;
  return (
    <svg
      viewBox="0 0 320 180"
      preserveAspectRatio="xMidYMid slice"
      className={`lofi-scene block h-full w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#09131d" />
          <stop offset="55%" stopColor="#142b28" />
          <stop offset="100%" stopColor="#1b2c20" />
        </linearGradient>
        <radialGradient id={coneId} cx="50%" cy="20%" r="65%">
          <stop offset="0%" stopColor="#f4c96b" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#f4c96b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={screenId} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#8bff00" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#8bff00" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Cozy wall & twilight window */}
      <rect width="320" height="180" fill="#0d1712" />
      <rect x="18" y="14" width="148" height="106" rx="4" fill={`url(#${skyId})`} stroke="#1e2d24" strokeWidth="4" />

      {/* Distant twilight city skyline */}
      <path
        d="M18 118 V86 H34 V98 H46 V74 H66 V92 H78 V68 H96 V88 H114 V78 H132 V96 H148 V82 H166 V118 Z"
        fill="#07110e"
      />
      <rect x="52" y="82" width="3" height="3" fill="#f4c96b" opacity="0.65" />
      <rect x="84" y="76" width="3" height="3" fill="#f4c96b" opacity="0.5" />
      <rect x="120" y="86" width="3" height="3" fill="#8bff00" opacity="0.4" />

      {/* Moon & twinkling stars */}
      <circle cx="136" cy="38" r="11" fill="#f4efe0" opacity="0.9" />
      <circle cx="44" cy="34" r="1.4" fill="#e7f0e2" style={{ animation: "lofi-twinkle 2.4s infinite", animationPlayState: animState }} />
      <circle cx="72" cy="28" r="1.1" fill="#e7f0e2" style={{ animation: "lofi-twinkle 3s infinite 0.7s", animationPlayState: animState }} />
      <circle cx="102" cy="44" r="1.3" fill="#e7f0e2" style={{ animation: "lofi-twinkle 2.8s infinite 0.3s", animationPlayState: animState }} />

      {/* Window cross bars */}
      <line x1="92" y1="14" x2="92" y2="120" stroke="#1e2d24" strokeWidth="3" />

      {/* Sleepy cat silhouette on windowsill */}
      <g transform="translate(118, 108)">
        <ellipse cx="12" cy="7" rx="12" ry="6.5" fill="#060b08" />
        <circle cx="20" cy="1" r="5" fill="#060b08" />
        <polygon points="16,-3 18,-8 21,-3" fill="#060b08" />
        <polygon points="21,-3 24,-8 25,-2" fill="#060b08" />
        <path d="M0 7 Q-8 4 -6 -2" fill="none" stroke="#060b08" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Cozy wall bookshelf */}
      <rect x="200" y="28" width="94" height="5" rx="1.5" fill="#1e2c23" />
      <rect x="210" y="10" width="8" height="18" rx="1" fill="#2e5940" />
      <rect x="220" y="13" width="7" height="15" rx="1" fill="#7c5b2f" />
      <rect x="229" y="8" width="9" height="20" rx="1" fill="#22443b" />
      {/* Tiny hanging plant */}
      <rect x="266" y="14" width="16" height="14" rx="2" fill="#463526" />
      <path d="M270 14 Q264 4 274 2 Q284 4 278 14" fill="#477a35" />
      <path d="M268 20 Q258 34 263 46" fill="none" stroke="#477a35" strokeWidth="2" strokeLinecap="round" />

      {/* Study desk */}
      <rect x="0" y="128" width="320" height="52" fill="#080e0a" />
      <rect x="0" y="128" width="320" height="2" fill="#8bff00" opacity="0.16" />

      {/* Warm desk lamp glow cone */}
      <circle
        cx="256"
        cy="108"
        r="58"
        fill={`url(#${coneId})`}
        style={{
          animation: "lofi-flicker 3s ease-in-out infinite",
          animationPlayState: animState
        }}
      />
      <path d="M274 128 L272 92 L252 78" fill="none" stroke="#2f3f35" strokeWidth="3" strokeLinecap="round" />
      <polygon points="240,86 266,86 259,72 246,72" fill="#f4c96b" opacity="0.88" />
      <rect x="264" y="126" width="22" height="5" rx="2" fill="#24332a" />

      {/* Monitor with soft green glow & code lines */}
      <circle cx="192" cy="102" r="42" fill={`url(#${screenId})`} />
      <rect x="158" y="76" width="68" height="44" rx="4" fill="#09110c" stroke="#2f4a37" strokeWidth="2" />
      <rect x="187" y="120" width="10" height="8" fill="#1e2d24" />
      <rect x="176" y="126" width="32" height="4" rx="2" fill="#1e2d24" />
      <line x1="166" y1="86" x2="198" y2="86" stroke="#8bff00" strokeWidth="2" opacity="0.7" />
      <line x1="166" y1="93" x2="212" y2="93" stroke="#b2ff59" strokeWidth="1.6" opacity="0.45" />
      <line x1="172" y1="100" x2="204" y2="100" stroke="#8bff00" strokeWidth="1.6" opacity="0.6" />
      <line x1="166" y1="107" x2="190" y2="107" stroke="#f4c96b" strokeWidth="1.6" opacity="0.5" />

      {/* Stacked books + glowing Bible ribbon */}
      <rect x="34" y="114" width="44" height="14" rx="2" fill="#1e3d2d" />
      <rect x="38" y="103" width="36" height="11" rx="2" fill="#5c4228" />
      <line x1="56" y1="114" x2="60" y2="134" stroke="#8bff00" strokeWidth="1.8" opacity="0.75" />

      {/* Steaming coffee mug */}
      <rect x="104" y="109" width="18" height="19" rx="3" fill="#e7efe2" opacity="0.88" />
      <path d="M122 114 Q129 115 128 121 Q127 124 122 124" fill="none" stroke="#e7efe2" strokeWidth="2.2" opacity="0.85" />
      {[110, 117].map((x, idx) => (
        <path
          key={x}
          d={`M${x} 105 Q${x + 3} 97 ${x - 1} 89`}
          fill="none"
          stroke="#e7f0e2"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
          style={{
            animation: `lofi-steam 2.6s ease-in-out infinite`,
            animationDelay: `${idx * 1.05}s`,
            animationPlayState: animState
          }}
        />
      ))}
    </svg>
  );
}
