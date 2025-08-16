import React from "react";

export default function MessageLines({ lines = [], ms = 3000, onDone }) {
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    if (idx >= lines.length) {
      onDone?.();
      return;
    }

    if (idx === lines.length - 1) return; // last line stays

    const t = setTimeout(() => setIdx((i) => i + 1), ms);
    return () => clearTimeout(t);
  }, [idx, lines.length, ms, onDone]);

  const line = idx < lines.length ? lines[idx] : "";

  return (
    <div className="min-h-[10rem] grid place-items-center">
      {idx < lines.length ? (
        <p
          key={idx}
          className={`text-center text-2xl md:text-3xl font-semibold rainbow-line ${
            idx === lines.length - 1 ? "animate-fadeInStay" : "animate-fadeInOut"
          }`}
          style={{ animationDuration: `${ms}ms` }}
        >
          {line}
        </p>
      ) : null}

      <style>{`
        /* fade in, hold, fade out */
        @keyframes fadeInOut {
          0% { opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { opacity: 0; }
        }
        .animate-fadeInOut {
          animation-name: fadeInOut;
          animation-timing-function: ease-in-out;
          animation-fill-mode: both;
        }

        /* last line: fade in and stay */
        @keyframes fadeInStay {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        .animate-fadeInStay {
          animation-name: fadeInStay;
          animation-timing-function: ease-out;
          animation-fill-mode: forwards;
        }

        /* rainbow gradient text */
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
