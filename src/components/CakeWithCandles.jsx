import React from 'react'

/**
 * Big modern single-tier cake, centered.
 *
 * Props:
 *  - lit: boolean             -> candle flame state (default false)
 *  - name: string             -> engraving on cake (default "Lauren")
 *  - showControls: boolean    -> show Light/Blow buttons (default true)
 *  - onLight: () => void      -> called when Light Candle pressed (optional)
 *  - onBlow:  () => void      -> called when Blow Candle pressed (optional)
 *  - className: string        -> extra classes for wrapper
 *
 * Notes:
 *  - If onLight/onBlow not provided, the component manages its own lit state.
 *  - Lighting shows a wand spark animation that arcs to the wick, then lights.
 */
export default function CakeWithCandles({
  lit: litProp = false,
  name = 'Lauren',
  showControls = true,
  onLight,
  onBlow,
  className = '',
}) {
  const controlled = typeof onLight === 'function' || typeof onBlow === 'function'
  const [internalLit, setInternalLit] = React.useState(litProp)
  const [wand, setWand] = React.useState(false) // play wand spark
  const lit = controlled ? litProp : internalLit

  React.useEffect(() => {
    if (!controlled) setInternalLit(litProp)
  }, [litProp, controlled])

  const handleLight = () => {
    // play wand spark then light
    setWand(true)
    setTimeout(() => {
      setWand(false)
      if (onLight) onLight()
      else setInternalLit(true)
    }, 800)
  }

  const handleBlow = () => {
    if (onBlow) onBlow()
    else setInternalLit(false)
  }

  return (
    <div className={`w-full max-w-sm md:max-w-md mx-auto ${className}`}>
      <div className="relative">
        {/* subtle plate shadow */}
        <div className="absolute inset-x-8 -bottom-1 h-4 rounded-full bg-black/25 blur-md" />

        {/* Responsive SVG */}
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-label="Birthday cake"
          className="w-full h-auto drop-shadow-lg"
        >
          <defs>
            {/* pastel body gradient */}
            <linearGradient id="cakeBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffe3f0" />
              <stop offset="100%" stopColor="#fff5fb" />
            </linearGradient>
            {/* subtle stripe gradient */}
            <linearGradient id="stripe" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffd6e7" />
              <stop offset="100%" stopColor="#e9f2ff" />
            </linearGradient>
            {/* icing */}
            <linearGradient id="icing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f4f0ff" />
            </linearGradient>
            {/* candle body */}
            <linearGradient id="candle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#ffe6f2" />
            </linearGradient>
            {/* flame */}
            <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff5a3" />
              <stop offset="60%" stopColor="#ffb347" />
              <stop offset="100%" stopColor="#ff7b00" />
            </linearGradient>
            {/* glow */}
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Plate */}
          <ellipse cx="180" cy="320" rx="120" ry="14" fill="rgba(0,0,0,.15)" />

          {/* === Cake (single large tier) === */}
          {/* Base shape */}
          <g transform="translate(50,170)">
            <rect width="260" height="110" rx="22" fill="url(#cakeBody)" />
            {/* horizontal soft stripes */}
            <rect x="0" y="36" width="260" height="10" rx="5" fill="url(#stripe)" opacity=".5" />
            <rect x="0" y="70" width="260" height="10" rx="5" fill="url(#stripe)" opacity=".35" />

            {/* icing drips on top edge */}
            <path
              d="
                M0,20
                Q20,2 40,20
                Q60,38 80,20
                Q100,2 120,20
                Q140,38 160,20
                Q180,2 200,20
                Q220,36 240,20
                L260,20 L260,42
                Q240,60 230,42
                Q220,28 210,42
                Q200,60 190,42
                Q180,28 170,42
                Q160,60 150,42
                Q140,28 130,42
                Q120,60 110,42
                Q100,28 90,42
                Q80,60 70,42
                Q60,28 50,42
                Q40,60 30,42
                Q20,28 10,42
                Q5,50 0,42 Z
              "
              fill="url(#icing)" opacity="0.98"
            />

            {/* engraving */}
            <text
              x="130" y="92" textAnchor="middle"
              fontFamily="ui-rounded, system-ui, -apple-system, Segoe UI, Roboto"
              fontSize="22" fill="#5b5b5b" opacity="0.7"
              style={{ letterSpacing: '1px', fontWeight: 700 }}
            >
              {name}
            </text>

            {/* sprinkles */}
            {sprinkles([[18,90],[48,82],[84,94],[126,86],[162,92],[194,84],[226,90]])}
          </g>

          {/* Top icing dome (gives rounded top) */}
          <ellipse cx="180" cy="170" rx="130" ry="18" fill="url(#icing)" opacity=".95" />

          {/* Candle on top center */}
          <g id="candleGroup" transform="translate(180,132)">
            {/* stick */}
            <rect x="-7" y="20" width="14" height="56" rx="7" fill="url(#candle)" />
            {/* stripes */}
            <rect x="-7" y="36" width="14" height="3" fill="#ffb3cc" opacity=".9" />
            <rect x="-7" y="52" width="14" height="3" fill="#ffb3cc" opacity=".9" />
            {/* wick */}
            <rect x="-1" y="12" width="2" height="8" rx="1" fill="#444" />

            {/* flame or smoke */}
            {lit ? (
              <g filter="url(#glow)">
                <path
                  d="M0,0 C6,8 6,16 0,22 C-6,16 -6,8 0,0 Z"
                  transform="translate(0,8)"
                  fill="url(#flame)"
                  className="origin-center candle-flame"
                />
              </g>
            ) : (
              <g opacity=".6">
                <circle cx="0" cy="8" r="2.5" fill="#cbd5e1" />
                <circle cx="-3" cy="4" r="1.8" fill="#e2e8f0" />
                <circle cx="3" cy="2" r="1.5" fill="#e2e8f0" />
              </g>
            )}
          </g>

          {/* Wand spark animation (plays only while lighting) */}
          {wand && (
            <g className="wand-track">
              {/* moving star */}
              <g className="wand-star">
                <path
                  d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z"
                  fill="#ffd166"
                  stroke="#fff1a8"
                  strokeWidth="0.6"
                />
              </g>
              {/* burst at wick */}
              <g className="wand-burst">
                <circle cx="0" cy="0" r="2" fill="#fff4a8" />
                <circle cx="0" cy="0" r="6" fill="none" stroke="#ffe17d" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="10" fill="none" stroke="#ffb347" strokeWidth="1" />
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Controls */}
      {showControls && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {!lit && (
            <button
              onClick={handleLight}
              className="px-3 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold"
            >
              Light Candle ✨
            </button>
          )}
          {lit && (
            <button
              onClick={handleBlow}
              className="px-3 py-2 rounded bg-rose-600 hover:bg-rose-500 text-sm font-semibold"
            >
              Blow Candle 🎈
            </button>
          )}
        </div>
      )}

      {/* Keyframes */}
      <style>{`
        /* Flame flicker */
        .candle-flame {
          animation: flameFlicker 1.2s ease-in-out infinite;
          filter: drop-shadow(0 0 8px rgba(255,200,80,.9));
        }
        @keyframes flameFlicker {
          0%   { transform: translate(0,8px) scale(1); }
          40%  { transform: translate(-0.8px,6px) scale(0.96); }
          60%  { transform: translate(0.8px,5px)  scale(0.98); }
          100% { transform: translate(0,8px) scale(1); }
        }

        /* Wand arc + burst:
           The wand-star moves from bottom-right toward the candle wick (180,144 approx in viewBox space).
        */
        .wand-track {
          animation: none;
        }
        .wand-star {
          transform-origin: 180px 144px; /* wick pivot */
          animation: wandArc 0.8s ease-out forwards;
        }
        .wand-burst {
          transform: translate(180px, 144px) scale(0);
          animation: wandBurst 0.6s 0.6s ease-out forwards;
        }
        @keyframes wandArc {
          /* start near bottom-right */
          0%   { transform: translate(290px, 300px) rotate(0deg) scale(1); }
          60%  { transform: translate(220px, 200px) rotate(90deg) scale(1.1); }
          100% { transform: translate(180px, 144px) rotate(180deg) scale(0.9); }
        }
        @keyframes wandBurst {
          0% { transform: translate(180px, 144px) scale(0); opacity: 0.0; }
          40% { transform: translate(180px, 144px) scale(1); opacity: 1; }
          100% { transform: translate(180px, 144px) scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

/** tiny pastel sprinkle bars */
function sprinkles(points = []) {
  return (
    <g opacity="0.85">
      {points.map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="7"
          height="2"
          rx="1"
          transform={`rotate(${(i * 39) % 360} ${x + 3.5} ${y + 1})`}
          fill={['#ff7aa2', '#8ec5ff', '#9bff8b', '#ffe58a'][i % 4]}
        />
      ))}
    </g>
  )
}
