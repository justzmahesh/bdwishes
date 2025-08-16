import React from 'react'

/**
 * ConfettiCanvas
 * Lightweight, dependency-free confetti rendered to a full-screen canvas.
 *
 * Props:
 *  - running: boolean          → start/stop animation
 *  - duration: number (ms)     → how long to run before auto-stopping (default 6000)
 *  - density: number           → number of confetti pieces (default 180)
 *  - colors: string[]          → custom color palette (hex/rgb). Default festive palette.
 *  - onDone: () => void        → called once when animation stops (auto-stop only)
 *  - className: string         → extra classes for the canvas
 *
 * The canvas is pointer-events: none and fixed to the viewport.
 */
export default function ConfettiCanvas({
  running = false,
  duration = 6000,
  density = 180,
  colors = ['#f94144', '#f3722c', '#f8961e', '#f9c74f', '#90be6d', '#43aa8b', '#577590', '#b5179e'],
  onDone,
  className = ''
}) {
  const canvasRef = React.useRef(null)
  const rafRef = React.useRef(null)
  const stopTimerRef = React.useRef(null)
  const piecesRef = React.useRef([])
  const startTimeRef = React.useRef(0)

  const resize = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1)) // cap DPR for perf
    const { innerWidth: w, innerHeight: h } = window
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const ctx = canvas.getContext('2d')
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [])

  // Create new confetti set
  const initPieces = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { innerWidth: width, innerHeight: height } = window

    const rnd = (min, max) => Math.random() * (max - min) + min
    const pick = arr => arr[(Math.random() * arr.length) | 0]

    piecesRef.current = Array.from({ length: density }).map(() => {
      // Different shapes: square or circle
      const shape = Math.random() < 0.75 ? 'rect' : 'circle'
      const size = rnd(3, 7)
      return {
        x: rnd(0, width),
        y: rnd(-height, -10),
        vx: rnd(-0.8, 0.8),
        vy: rnd(2.2, 4.2),
        rot: rnd(0, Math.PI * 2),
        vr: rnd(-0.08, 0.08),
        size,
        w: size * rnd(1, 1.8),
        h: size * rnd(1, 1.8),
        color: pick(colors),
        shape,
        wobble: rnd(0.5, 2.2),
        wobbleSpeed: rnd(0.02, 0.06)
      }
    })
  }, [density, colors])

  const drawFrame = React.useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const { innerWidth: width, innerHeight: height } = window

    ctx.clearRect(0, 0, width, height)

    for (const p of piecesRef.current) {
      // physics-ish update
      p.x += p.vx + Math.sin(p.rot) * 0.3
      p.y += p.vy
      p.rot += p.vr
      p.vy *= 0.998 // slight drag
      p.vx *= 0.998
      p.wobble += p.wobbleSpeed
      const wobbleX = Math.sin(p.wobble) * 0.9
      p.x += wobbleX

      // wrap from bottom to top
      if (p.y > height + 12) {
        p.y = -10
        p.x = Math.random() * width
      }

      // draw
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color

      if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    rafRef.current = requestAnimationFrame(drawFrame)
  }, [])

  // Start/stop lifecycle
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (running) {
      resize()
      initPieces()
      startTimeRef.current = performance.now()

      // Kick frames
      rafRef.current = requestAnimationFrame(drawFrame)

      // Auto-stop after duration
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      stopTimerRef.current = setTimeout(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        rafRef.current = null
        if (onDone) onDone()
      }, Math.max(0, duration))

      window.addEventListener('resize', resize)
      return () => {
        window.removeEventListener('resize', resize)
      }
    } else {
      // stopping / hidden
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      stopTimerRef.current = null
    }
  }, [running, duration, onDone, resize, initPieces, drawFrame])

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
      rafRef.current = null
      stopTimerRef.current = null
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={[
        'fixed inset-0 pointer-events-none',
        running ? '' : 'hidden',
        className
      ].join(' ')}
      style={{ zIndex: 50 }}
    />
  )
}
