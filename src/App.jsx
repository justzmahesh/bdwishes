import React, { useEffect, useRef, useState, useMemo } from "react";
import ButtonsBar from "./components/ButtonsBar.jsx";
import { listenForBlow } from "./utils/mic.js";
import Lottie from "./components/Lottie.jsx";
import ConfettiCanvas from "./components/ConfettiCanvas.jsx";
import FloatingHearts from "./components/FloatingHearts.jsx";
import MessageLines from "./components/MessageLines.jsx";
// import MemoryTimeline from "./components/MemoryTimeline.jsx";
import MemoriesShowcase from "./components/MemoriesShowcase.jsx"; // ⬅️ centered, cinematic viewer
import CakeWithCandles from "./components/CakeWithCandles.jsx";

/**
 * Accumulative scene (balloons removed):
 * - Layers remain unless explicitly hidden by your rules.
 */
const ORDER = [
  "dark",
  "lights",
  "music",
  "decorate",
  "cake",
  "candle",
  "wish",
  "story",
  "memories",
  "finished",
];
const stepIndex = (s) => ORDER.indexOf(s);

export default function App() {
  const [step, setStep] = useState("dark");
  const [candleLit, setCandleLit] = useState(false);
  const [hideCakeAfterBlow, setHideCakeAfterBlow] = useState(false);
  const [hideDecorAfterBlow, setHideDecorAfterBlow] = useState(false); // hide banner + gifts after blow
  const [showPartyFX, setShowPartyFX] = useState(false); // only during 'wish'
  const [storyEnvelopeOpen, setStoryEnvelopeOpen] = useState(false);
  const [messageDone, setMessageDone] = useState(false); // ✅ controls Memories button
  const audioRef = useRef(null);

  const lightsAreOn = stepIndex(step) >= stepIndex("lights");
  const inMemories = stepIndex(step) >= stepIndex("memories");

  // loop music
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.loop = true;
  }, []);

  // listen for mic blow during candle step
  useEffect(() => {
    if (step !== "candle") return;
    const stop = listenForBlow(
      () => {
        handleCandleBlown();
      },
      { threshold: 0.22 }
    );
    return () => {
      try {
        stop?.();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  function handleCandleBlown() {
    setCandleLit(false);
    setHideCakeAfterBlow(true); // hide cake
    setHideDecorAfterBlow(true); // hide banner + gifts
    setShowPartyFX(true); // confetti + hearts on 'wish'
    audioRef.current?.play?.().catch(() => {});
    setTimeout(() => setStep("wish"), 600);
  }

  const onAction = (id) => {
    if (id === "turn_on") setStep("lights");
    if (id === "play") {
      setStep("music");
      audioRef.current?.play?.().catch(() => {});
    }
    if (id === "decorate") setStep("decorate");
    if (id === "cake") {
      setStep("cake");
      setTimeout(() => setStep("candle"), 700);
    }
    if (id === "light") {
      setStep("candle");
      setCandleLit(true);
    }
    if (id === "blow") {
      handleCandleBlown();
    }
    if (id === "story") {
      setStep("story");
      setStoryEnvelopeOpen(false);
      setMessageDone(false); // ✅ reset so Memories waits until message ends
    }
    if (id === "memories") setStep("memories");
    if (id === "stop") {
      try {
        audioRef.current?.pause?.();
      } catch {}
    }
    if (id === "replay") window.location.reload();
  };

  // soft rainbow after lights
  const rainbowOpacity = useMemo(
    () => (lightsAreOn ? 0.28 : 0.1),
    [lightsAreOn]
  );

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden relative">
      {/* rainbow bg */}
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{ opacity: rainbowOpacity }}
      >
        <div className="absolute inset-0 animate-rainbow" />
      </div>

      {/* Party FX ONLY during 'wish' */}
      {step === "wish" && showPartyFX && (
        <>
          <ConfettiCanvas running duration={6000} />
          <FloatingHearts running duration={8000} />
        </>
      )}

      {/* Header centered */}
      <header className="max-w-6xl mx-auto px-4 pt-5">
        <h1 className="text-center text-xl md:text-2xl font-bold">
          A Surprise For You
        </h1>
      </header>

      {/* Stage */}
      <main className="max-w-6xl mx-auto px-3 md:px-4 pb-28">
        <div
          className={`mt-4 md:mt-6 rounded-2xl border border-white/10 bg-white/[.05] p-3 md:p-6 relative overflow-hidden
            ${
              inMemories
                ? // Center the memories viewer and remove scroll
                  "min-h-[calc(100vh-140px)] flex items-center justify-center"
                : // Default height for other steps
                  "min-h-[70vh]"
            }`}
        >
          {/* DARK hint */}
          {step === "dark" && (
            <div className="absolute inset-0 grid place-items-end">
              <p className="mb-6 text-center w-full text-white/70 text-sm md:text-base opacity-0 animate-fadein">
                ✨ Hey Lauren... something magical is about to begin ✨
              </p>
            </div>
          )}

          {/* LIGHTS */}
          {stepIndex(step) >= stepIndex("lights") && (
            <div className="absolute inset-x-2 md:inset-x-8 top-4 md:top-6">
              <div className="flex items-center justify-between">
                {["yellow", "red", "blue", "green", "pink", "orange"].map(
                  (c, i) => (
                    <img
                      key={c}
                      src={`/images/bulb_${c}.png`}
                      alt={`${c} bulb`}
                      className="w-9 h-9 md:w-12 md:h-12"
                      style={{
                        animation: `bulbPulse 1.7s ease-in-out ${
                          i * 0.15
                        }s infinite`,
                        filter: "drop-shadow(0 0 10px rgba(255,255,255,.35))",
                      }}
                    />
                  )
                )}
              </div>
              <div className="mt-2 h-[2px] bg-white/20 rounded-full" />
            </div>
          )}

          {/* MUSIC (guitar-man only during step=music) */}
          {step === "music" && (
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <Lottie
                src="/lottie/guitar-man.json"
                loop
                autoplay
                className="w-[280px] h-[280px] md:w-[380px] md:h-[380px] max-w-full translate-y-6 md:translate-y-8"
              />
            </div>
          )}

          {/* DECORATE (hidden after blow) */}
          {stepIndex(step) >= stepIndex("decorate") && !hideDecorAfterBlow && (
            <>
              {/* banner single, wide */}
              <div className="absolute top-[14%] left-1/2 -translate-x-1/2 w-[110%] md:w-[120%] px-0 pointer-events-none">
                <Lottie
                  src="/lottie/banner.json"
                  loop
                  autoplay
                  className="w-full h-[220px] md:h-[280px]"
                  rendererSettings={{ preserveAspectRatio: "xMidYMid slice" }}
                />
              </div>

              {/* gifts bottom-aligned; tweak bottom-* to nudge */}
              <div className="absolute bottom-0 left-0 w-40 h-40 md:w-52 md:h-52 pointer-events-none">
                <Lottie
                  src="/lottie/gifts.json"
                  loop
                  autoplay
                  className="w-full h-full"
                />
              </div>
              <div className="absolute bottom-0 right-0 w-40 h-40 md:w-52 md:h-52 pointer-events-none">
                <Lottie
                  src="/lottie/gifts.json"
                  loop
                  autoplay
                  className="w-full h-full"
                />
              </div>
            </>
          )}

          {/* CAKE + CANDLE (keeps decor unless blown) */}
          {stepIndex(step) >= stepIndex("cake") && !hideCakeAfterBlow && (
            <div className="absolute inset-x-0 bottom-10 md:bottom-12 grid place-items-center">
              <div className="w-full max-w-xs md:max-w-sm">
                <CakeWithCandles
                  lit={
                    stepIndex(step) >= stepIndex("candle") ? candleLit : false
                  }
                  showControls={false} // controls are in ButtonsBar
                  name="Lauren"
                />
              </div>
            </div>
          )}

          {/* WISH — show ONLY when step==='wish' (hidden once you go to 'story') */}
          {step === "wish" && (
            <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
              <div className="relative w-[88%] max-w-2xl">
                <Lottie
                  src="/lottie/remake-birthday.json"
                  loop
                  autoplay
                  className="w-full h-[260px] md:h-[320px]"
                />
                {/* tighter gap + rainbow text effect */}
                <p className="-mt-20 text-2xl md:text-4xl font-extrabold rainbow-line">
                  My Love 💖
                </p>
              </div>
            </div>
          )}

          {/* STORY */}
          {step === "story" && (
            <div className="absolute inset-0 grid place-items-center px-3 pointer-events-none">
              <Lottie
                src="/lottie/envelope-open.json"
                loop={false}
                holdOnLastFrame
                autoplay
                onComplete={() => setStoryEnvelopeOpen(true)}
                className="w-56 h-56 md:w-72 md:h-72 mb-4"
              />
              {storyEnvelopeOpen && (
                <div className="w-full max-w-xl">
                  <MessageLines
                    ms={5000} // 3k fast, 4k medium, 5k+ slower
                    onDone={() => setMessageDone(true)} // ✅ unlock Memories button
                    lines={[
                      "Today the world grew a little brighter—because you're in it.",
                      "From the first hello, you’ve been my favorite chapter.",
                      "You make ordinary days feel like fireflies and soft music.",
                      "I love your laugh, your patience, and the way you see me.",
                      "Thank you for every tiny kindness and every big courage.",
                      "If I could bottle a moment, it would be us, right now.",
                      "May your hopes feel closer than ever tonight.",
                      "May your heart feel wildly, gently, completely loved.",
                      "You are my once-in-a-lifetime, my quiet miracle.",
                      "Happy Birthday, Lauren—my love, my home, my forever. 💖",
                    ]}
                  />
                </div>
              )}
            </div>
          )}

          {/* MEMORIES (perfectly centered, no scroll) */}
          {stepIndex(step) >= stepIndex("memories") && (
            <div className="w-full">
              <MemoriesShowcase
                items={[
                  {
                    img: "/images/bd1.jpg",
                    title: "First Sight",
                    text: "That first glance said everything.",
                  },
                  {
                    img: "/images/first-hug.jpg",
                    title: "First Hug",
                    text: "Safe, soft, exactly right.",
                  },
                  {
                    img: "/images/first-kiss.jpg",
                    title: "First Kiss",
                    text: "Fireworks & butterflies.",
                  },
                  {
                    img: "/images/first-trip.jpg",
                    title: "First Trip",
                    text: "Wrong turns, perfect memories.",
                  },
                  {
                    img: "/images/first-song.jpg",
                    title: "Our Song",
                    text: "On repeat since forever.",
                  },
                  {
                    img: "/images/this-surprise.jpg",
                    title: "This Surprise",
                    text: "A tiny web party just for you!",
                  },
                ]}
                autoplay
                intervalMs={4200}
                showThumbnails
                onDone={() => setStep("finished")}
              />
            </div>
          )}
        </div>
      </main>

      {/* audio */}
      <audio ref={audioRef} src="/assets/hbd.mp3" />

      {/* bottom bar — now receives messageDone to decide if Memories shows */}
      <ButtonsBar
        step={step}
        onAction={onAction}
        candleLit={candleLit}
        messageDone={messageDone} // ✅
      />

      {/* keyframes */}
      <style>{`
        /* simple fade-in hint */
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .animate-fadein { animation: fadeIn 1.1s .6s forwards }

        /* bulbs pulse */
        @keyframes bulbPulse { 0%,100%{transform:scale(1);opacity:.92} 50%{transform:scale(1.1);opacity:1} }

        /* slow rainbow bokeh background */
        .animate-rainbow {
          width: 100%;
          height: 100%;
          background: conic-gradient(
            from 0deg,
            #ff8aa0, #ffce8a, #ffe38a, #c8ff8b, #8bffd7, #8ec5ff, #c8a8ff, #ff8aa0
          );
          filter: blur(30px) saturate(120%) contrast(105%) brightness(105%);
          animation: hueSpin 24s linear infinite;
        }
        @keyframes hueSpin {
          0% { transform: scale(1.05) rotate(0deg); }
          50% { transform: scale(1.05) rotate(180deg); }
          100% { transform: scale(1.05) rotate(360deg); }
        }

        /* flowing rainbow gradient text (shared) */
        @keyframes gradientFlowLines {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        .rainbow-line {
          background: linear-gradient(
            270deg,
            #ff4d6d,
            #ff9a3c,
            #ffe83c,
            #4dff88,
            #4db8ff,
            #d44dff,
            #ff4d6d
          );
          background-size: 600% 600%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: gradientFlowLines 6s linear infinite;
        }
      `}</style>
    </div>
  );
}
