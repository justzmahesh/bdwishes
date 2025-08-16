import React from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * MemoriesShowcase
 * A refined, immersive memories viewer.
 *
 * Props:
 *  - items: { img: string, title?: string, text?: string }[]
 *  - startIndex?: number
 *  - autoplay?: boolean (default true)
 *  - intervalMs?: number (default 4200)
 *  - showThumbnails?: boolean (default true)
 *  - onDone?: () => void (called when trying to go next past last slide)
 *  - className?: string
 */
export default function MemoriesShowcase({
  items = [],
  startIndex = 0,
  autoplay = true,
  intervalMs = 4200,
  showThumbnails = true,
  onDone,
  className = "",
}) {
  const [idx, setIdx] = React.useState(
    Math.min(Math.max(startIndex, 0), Math.max(items.length - 1, 0))
  );
  const [hovering, setHovering] = React.useState(false);
  const [direction, setDirection] = React.useState(1); // 1 next, -1 prev
  const timerRef = React.useRef(null);
  const touchX = React.useRef(null);

  const goTo = (next, dir = 1) => {
    if (next < 0) return;
    if (next >= items.length) {
      onDone?.();
      return;
    }
    setDirection(dir);
    setIdx(next);
  };

  const next = () => goTo(idx + 1, 1);
  const prev = () => goTo(idx - 1, -1);

  // Keyboard navigation
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [idx, items.length]);

  // Touch swipe
  const onTouchStart = (e) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  // Autoplay (pauses when hovering)
  React.useEffect(() => {
    if (!autoplay || hovering || items.length <= 1) return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(next, intervalMs);
    return () => clearInterval(timerRef.current);
  }, [idx, autoplay, hovering, intervalMs, items.length]);

  const cur = items[idx] || {};
  const panMode = idx % 4; // vary Ken-Burns direction

  return (
    <section
      className={[
        "w-[92vw] max-w-5xl", // responsive width
        "rounded-2xl overflow-hidden bg-white/5 ring-1 ring-white/10",
        "mx-auto", // center horizontally (parent centers vertically)
        className,
      ].join(" ")}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="Memories Showcase"
    >
      {/* Image Stage */}
      <div
        className="relative bg-black mx-auto"
        style={{
          width: "100%",
          aspectRatio: "16 / 9",
          maxHeight: "72vh", // ensures no vertical scroll
        }}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.figure
            key={idx}
            custom={direction}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            {/* Ken-Burns wrapper */}
            <div
              className={[
                "absolute inset-0 will-change-transform",
                "overflow-hidden",
                panMode === 0 && "kb-zoom-right",
                panMode === 1 && "kb-zoom-left",
                panMode === 2 && "kb-zoom-up",
                panMode === 3 && "kb-zoom-down",
              ].join(" ")}
              style={{ animationDuration: `${Math.max(intervalMs, 3000)}ms` }}
            >
              {cur.img ? (
                <img
                  src={cur.img}
                  alt={cur.title || "Memory"}
                  className="w-full h-full object-cover select-none"
                  draggable={false}
                />
              ) : (
                <div className="w-full h-full grid place-items-center text-white/60">
                  No photo
                </div>
              )}
            </div>

            {/* Gradient + captions */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
            <figcaption className="absolute left-0 right-0 bottom-0 p-4 md:p-6">
              <div className="max-w-3xl">
                <h3 className="text-lg md:text-2xl font-bold leading-tight">
                  {cur.title || "Memory"}
                </h3>
                {cur.text && (
                  <p className="text-white/85 mt-1 md:mt-1.5 text-sm md:text-base">
                    {cur.text}
                  </p>
                )}
              </div>
            </figcaption>
          </motion.figure>
        </AnimatePresence>

        {/* Prev/Next controls */}
        <button
          onClick={prev}
          aria-label="Previous memory"
          className="absolute left-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur text-white font-semibold"
        >
          ←
        </button>
        <button
          onClick={next}
          aria-label="Next memory"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur text-white font-semibold"
        >
          →
        </button>

        {/* Progress dots */}
        {items.length > 1 && (
          <div className="absolute left-0 right-0 bottom-3 flex items-center justify-center gap-2">
            {items.map((_, i) => (
              <Dot
                key={i}
                active={i === idx}
                ticking={autoplay && !hovering && i === idx}
                intervalMs={intervalMs}
                onClick={() => goTo(i, i > idx ? 1 : -1)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails strip (optional) */}
      {showThumbnails && items.length > 1 && (
        <div className="px-3 py-3 md:px-4 md:py-4 bg-black/40 border-t border-white/10">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {items.map((it, i) => (
              <button
                key={i}
                onClick={() => goTo(i, i > idx ? 1 : -1)}
                className={[
                  "relative shrink-0 w-16 h-12 md:w-24 md:h-16 rounded-lg overflow-hidden",
                  "ring-2 transition",
                  i === idx
                    ? "ring-pink-400"
                    : "ring-transparent hover:ring-white/30",
                ].join(" ")}
                aria-label={`Go to memory ${i + 1}${
                  it.title ? `: ${it.title}` : ""
                }`}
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
                {i === idx && (
                  <div className="absolute inset-0 ring-2 ring-inset ring-pink-400/40 pointer-events-none" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

        /* Ken-Burns variants */
        @keyframes kbRight { from { transform: scale(1.05) translateX(-3%); } to { transform: scale(1.12) translateX(3%); } }
        @keyframes kbLeft  { from { transform: scale(1.05) translateX(3%); }  to { transform: scale(1.12) translateX(-3%); } }
        @keyframes kbUp    { from { transform: scale(1.05) translateY(2%); }  to { transform: scale(1.12) translateY(-3%); } }
        @keyframes kbDown  { from { transform: scale(1.05) translateY(-2%);}  to { transform: scale(1.12) translateY(3%); } }

        .kb-zoom-right { animation: kbRight linear forwards; }
        .kb-zoom-left  { animation: kbLeft  linear forwards; }
        .kb-zoom-up    { animation: kbUp    linear forwards; }
        .kb-zoom-down  { animation: kbDown  linear forwards; }
      `}</style>
    </section>
  );
}

function Dot({ active, ticking, intervalMs, onClick }) {
  return (
    <button
      onClick={onClick}
      className={[
        "relative w-7 h-1.5 rounded-full overflow-hidden",
        active ? "bg-white/30" : "bg-white/15 hover:bg-white/25",
      ].join(" ")}
      aria-label={active ? "Current slide" : "Go to slide"}
    >
      {active && (
        <span
          className="absolute inset-y-0 left-0 bg-white"
          style={{
            width: ticking ? "100%" : "0%",
            transition: ticking ? `width ${intervalMs}ms linear` : "none",
          }}
        />
      )}
    </button>
  );
}
