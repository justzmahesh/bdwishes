import React from 'react'

/**
 * FloatingHearts
 * Spawns light SVG hearts that float up the screen using the `heartFloat` keyframe
 * (already defined in src/index.css).
 *
 * Props:
 *  - running: boolean       → start/stop spawning
 *  - duration: number (ms)  → how long to keep spawning (default 8000)
 *  - spawnEvery: number(ms) → interval between hearts (default 220)
 *  - burst: number          → number of hearts to create immediately (default 10)
 *  - className: string      → extra classes for the wrapper
 */
export default function FloatingHearts({
  running = false,
  duration = 8000,
  spawnEvery = 220,
  burst = 10,
  className = ''
}) {
  const ref = React.useRef(null)
  const timerRef = React.useRef(null)
  const stopTimerRef = React.useRef(null)

  const spawn = React.useCallback(() => {
    const wrap = ref.current
    if (!wrap) return
    const el = document.createElement('div')
    el.className = 'absolute w-5 h-5 opacity-0 pointer-events-none'
    el.style.left = Math.random() * 100 + 'vw'
    el.style.bottom = '-6vh'
    el.style.setProperty('--x', '0px')
    el.style.setProperty('--xEnd', (Math.random() * 60 - 30).toFixed(1) + 'px')
    el.style.animation = `heartFloat ${(3.5 + Math.random() * 2).toFixed(2)}s ease-in forwards`

    el.innerHTML =
      '<svg viewBox="0 0 24 24" class="w-6 h-6 drop-shadow"><path fill="#ff5a8b" d="M12 21s-7.5-4.5-10-7a6 6 0 0 1 9-8 6 6 0 0 1 9 8c-2.5 2.5-10 7-10 7z"/></svg>'

    wrap.appendChild(el)
    // cleanup each heart after animation
    setTimeout(() => el.remove(), 5000)
  }, [])

  React.useEffect(() => {
    if (!running) {
      if (timerRef.current) clearInterval(timerRef.current)
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      timerRef.current = null
      stopTimerRef.current = null
      return
    }

    // burst
    for (let i = 0; i < burst; i++) spawn()

    // continuous spawn
    timerRef.current = setInterval(spawn, spawnEvery)

    // stop spawning after duration
    stopTimerRef.current = setTimeout(() => {
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = null
    }, duration)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      timerRef.current = null
      stopTimerRef.current = null
    }
  }, [running, duration, spawnEvery, burst, spawn])

  return (
    <div
      ref={ref}
      className={[
        'fixed inset-0 pointer-events-none',
        running ? '' : 'hidden',
        className,
      ].join(' ')}
      style={{ zIndex: 49 }}
    />
  )
}
