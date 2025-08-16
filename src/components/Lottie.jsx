import React, { useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import lottie from 'lottie-web'

/**
 * Lottie
 * Props:
 *  - data: object | null         → Lottie JSON object (if importing as a module)
 *  - src: string | null          → URL to JSON (e.g. "/lottie/file.json" from /public)
 *  - loop: boolean | number      → true/false or number of loops (default true)
 *  - autoplay: boolean           → auto play on mount (default true)
 *  - speed: number               → playback speed (default 1)
 *  - direction: 1 | -1           → 1 forward, -1 backward (default 1)
 *  - hoverToPlay: boolean        → pauses when not hovered (default false)
 *  - holdOnLastFrame: boolean    → if true + loop=false, freezes on final frame
 *  - className: string           → wrapper classes
 *  - rendererSettings: object    → passed to lottie-web (e.g. { preserveAspectRatio: "xMidYMid meet" })
 *  - onComplete: function        → called when animation completes (non-looping)
 *
 * Usage:
 *  <Lottie src="/lottie/envelope-open.json" loop={false} holdOnLastFrame />
 *
 * Imperative handle (via ref):
 *  ref.current?.play(); pause(); stop(); setSpeed(n); setDirection(1|-1);
 *  goToAndPlay(frame, isFrame); goToAndStop(frame, isFrame)
 */
const Lottie = forwardRef(function Lottie(
  {
    data = null,
    src = null,
    loop = true,
    autoplay = true,
    speed = 1,
    direction = 1,
    hoverToPlay = false,
    holdOnLastFrame = false,
    className = '',
    rendererSettings = { preserveAspectRatio: 'xMidYMid meet' },
    onComplete,
  },
  ref
) {
  const containerRef = useRef(null)
  const instRef = useRef(null)
  const lastJsonKeyRef = useRef('')

  const destroy = useCallback(() => {
    if (instRef.current) {
      try {
        instRef.current.removeEventListener?.('complete', onCompleteInternal)
      } catch {}
      instRef.current.destroy()
      instRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onCompleteInternal = useCallback(() => {
    // Freeze at the last frame if requested and not looping
    const inst = instRef.current
    if (!inst) return
    if (holdOnLastFrame && !loop) {
      // Lottie indexes frames; totalFrames is float sometimes; floor to be safe
      const lastFrame = Math.max(0, Math.floor(inst.getDuration(true) - 1))
      inst.goToAndStop(lastFrame, true)
    }
    onComplete?.()
  }, [holdOnLastFrame, loop, onComplete])

  const load = useCallback(async () => {
    if (!containerRef.current) return

    // Build a key to avoid reloading same JSON unnecessarily
    const jsonKey = data ? 'inline' : (src || '')
    if (instRef.current && lastJsonKeyRef.current === jsonKey) {
      // Instance exists for same JSON; just update runtime props
      instRef.current.setSpeed(speed)
      instRef.current.setDirection(direction)
      if (autoplay) instRef.current.play()
      else instRef.current.pause()
      return
    }

    // Different JSON → destroy and (re)load
    destroy()

    let animationData = data
    if (!animationData && src) {
      try {
        const res = await fetch(src)
        animationData = await res.json()
      } catch (e) {
        console.error('Failed to load Lottie JSON:', src, e)
        return
      }
    }
    if (!animationData) return

    const instance = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop,
      autoplay,
      animationData,
      rendererSettings,
    })

    instance.setSpeed(speed)
    instance.setDirection(direction)
    instance.addEventListener('complete', onCompleteInternal)

    instRef.current = instance
    lastJsonKeyRef.current = jsonKey

    // If hoverToPlay is enabled, default to paused until hover
    if (hoverToPlay) {
      instance.pause()
    }
  }, [data, src, loop, autoplay, speed, direction, rendererSettings, hoverToPlay, onCompleteInternal, destroy])

  // (Re)load when inputs change
  useEffect(() => {
    load()
    return () => destroy()
  }, [load, destroy])

  // Update runtime props that don't require full reload
  useEffect(() => {
    const i = instRef.current
    if (!i) return
    i.setSpeed(speed)
    i.setDirection(direction)
    if (autoplay && !hoverToPlay) i.play()
    if (!autoplay && !hoverToPlay) i.pause()
  }, [speed, direction, autoplay, hoverToPlay])

  // Hover-to-play/pause
  const onEnter = () => {
    if (!hoverToPlay || !instRef.current) return
    instRef.current.play()
  }
  const onLeave = () => {
    if (!hoverToPlay || !instRef.current) return
    instRef.current.pause()
  }

  // Expose imperative methods
  useImperativeHandle(ref, () => ({
    play: () => instRef.current?.play(),
    pause: () => instRef.current?.pause(),
    stop: () => instRef.current?.stop(),
    setSpeed: (v) => instRef.current?.setSpeed?.(v),
    setDirection: (d) => instRef.current?.setDirection?.(d),
    goToAndPlay: (f, isFrame = true) => instRef.current?.goToAndPlay?.(f, isFrame),
    goToAndStop: (f, isFrame = true) => instRef.current?.goToAndStop?.(f, isFrame),
    instance: () => instRef.current,
  }), [])

  return (
    <div
      ref={containerRef}
      className={className}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      aria-label="Lottie animation"
    />
  )
})

export default Lottie
