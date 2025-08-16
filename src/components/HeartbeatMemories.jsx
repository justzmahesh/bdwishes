import React from 'react'

/**
 * HeartbeatMemories (manual)
 *
 * Props:
 *  - items: { img?: string, title: string, text: string }[]
 *  - startIndex: number (default 0)
 *  - onDone: () => void (optional; called when user tries to go past last slide)
 *  - showThumbnails: boolean (default true)
 *  - className: string (optional)
 *
 * Behavior:
 *  - No auto-beat. User advances memories manually via Next/Prev or arrow keys.
 *  - Smooth fade transition between memories.
 *  - Hearts are rendered with an SVG gradient and a soft glow; no bouncy scaling.
 */
export default function HeartbeatMemories({
  items = [],
  startIndex = 0,
  onDone,
  showThumbnails = true,
  className = '',
}) {
  const [idx, setIdx] = React.useState(
    Math.min(Math.max(startIndex, 0), Math.max(items.length - 1, 0))
  )
  const [phase, setPhase] = React.useState('in') // 'in' | 'out'
  const containerRef = React.useRef(null)

  const cur = items[idx] || {}

  const goTo = (next) => {
    if (next < 0) return
    if (next >= items.length) {
      onDone?.()
      return
    }
    // fade out then swap then fade in
    setPhase('out')
    setTimeout(() => {
      setIdx(next)
      setPhase('in')
    }, 220)
  }

  const next = () => goTo(idx + 1)
  const prev = () => goTo(idx - 1)

  // Keyboard support
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, items.length])

  return (
    <section
      ref={containerRef}
      className={[
        'w-full max-w-3xl mx-auto text-center select-none',
        className,
      ].join(' ')}
      aria-label="Memories"
    >
      {/* Heart + Photo */}
      <div
        className={[
          'mx-auto relative w-56 h-56 md:w-72 md:h-72',
          phase === 'in' ? 'mem-fade-in' : 'mem-fade-out',
        ].join(' ')}
      >
        {/* Heart backdrop (SVG) */}
        <HeartSVG className="absolute inset-0" />

        {/* Photo mask clipped to heart */}
        <div className="absolute inset-5 md:inset-7 rounded-[2rem] overflow-hidden shadow-lg ring-1 ring-white/15">
          {cur.img ? (
            <img
              src={cur.img}
              alt={cur.title || 'Memory'}
              className="w-full h-full object-cover"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full grid place-items-center text-white/70 bg-white/5">
              Photo
            </div>
          )}
        </div>
      </div>

      {/* Caption */}
      <h3
        className={[
          'mt-5 text-xl md:text-2xl font-bold',
          phase === 'in' ? 'mem-fade-in-up' : 'mem-fade-out-up',
        ].join(' ')}
      >
        {cur.title || 'Memory'}
      </h3>
      <p
        className={[
          'mt-1 text-white/85',
          phase === 'in' ? 'mem-fade-in-up delay-50' : 'mem-fade-out-up',
        ].join(' ')}
      >
        {cur.text || 'A beautiful moment together.'}
      </p>

      {/* Controls */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          onClick={prev}
          disabled={idx === 0}
          aria-label="Previous memory"
          className={[
            'px-3 py-2 rounded-lg font-semibold text-sm',
            idx === 0
              ? 'bg-white/10 text-white/40 cursor-not-allowed'
              : 'bg-white/15 hover:bg-white/25 text-white',
          ].join(' ')}
        >
          ← Previous
        </button>
        <span className="text-white/60 text-sm">
          {items.length ? idx + 1 : 0}/{items.length || 0}
        </span>
        <button
          onClick={next}
          aria-label="Next memory"
          className="px-3 py-2 rounded-lg font-semibold text-sm bg-pink-600 hover:bg-pink-500 text-white"
        >
          Next →
        </button>
      </div>

      {/* Thumbnails */}
      {showThumbnails && items.length > 1 && (
        <div className="mt-5 flex justify-center flex-wrap gap-2">
          {items.map((it, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={[
                'w-12 h-12 rounded-xl overflow-hidden ring-2 transition',
                i === idx ? 'ring-pink-400' : 'ring-transparent hover:ring-white/30',
              ].join(' ')}
              aria-label={`Go to memory ${i + 1}${it.title ? `: ${it.title}` : ''}`}
            >
              {it.img ? (
                <img
                  src={it.img}
                  alt=""
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full bg-white/10" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Local animations */}
      <style>{`
        .mem-fade-in   { animation: memFadeIn .24s ease-out both; }
        .mem-fade-out  { animation: memFadeOut .22s ease-in both; }
        .mem-fade-in-up   { animation: memFadeInUp .28s ease-out both; }
        .mem-fade-out-up  { animation: memFadeOutUp .22s ease-in both; }
        .delay-50 { animation-delay: .05s; }

        @keyframes memFadeIn   { from { opacity: 0 } to { opacity: 1 } }
        @keyframes memFadeOut  { from { opacity: 1 } to { opacity: 0 } }
        @keyframes memFadeInUp { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes memFadeOutUp { from { opacity: 1; transform: translateY(0) } to { opacity: 0; transform: translateY(-6px) } }
      `}</style>
    </section>
  )
}

/** Elegant heart using SVG (no pulsing scale; soft inner glow). */
function HeartSVG({ className = '' }) {
  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="hg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ff7aa2" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#ff4d84" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ff2a6f" stopOpacity="0.85" />
        </radialGradient>
        <filter id="innerGlow">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="blur"/>
          <feOffset dx="0" dy="0" />
          <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" />
          <feColorMatrix type="matrix"
            values="0 0 0 0 1
                    0 0 0 0 0.65
                    0 0 0 0 0.78
                    0 0 0 .6 0"/>
          <feComposite in2="SourceGraphic" operator="over"/>
        </filter>
      </defs>
      {/* heart path */}
      <g transform="translate(150,150)">
        <path
          d="
            M 0,40
            C 0,40 -70,-20 -70,-70
            C -70,-110 -35,-130 0,-105
            C 35,-130 70,-110 70,-70
            C 70,-20 0,40 0,40 Z
          "
          fill="url(#hg)"
          filter="url(#innerGlow)"
          transform="scale(1.7)"
        />
      </g>
    </svg>
  )
}
