import React from 'react'

export default function ButtonsBar({ step, onAction, candleLit = false }) {
  const Btn = ({ id, children }) => (
    <button
      onClick={() => onAction(id)}
      className="px-3 py-2 rounded bg-blue-600 text-white text-sm font-semibold hover:bg-blue-500 transition"
    >
      {children}
    </button>
  )

  const visible = []
  if (step === 'dark') visible.push(['turn_on', 'Turn On Lights'])
  if (step === 'lights') visible.push(['play', 'Play Music'])
  if (step === 'music') visible.push(['decorate', "Let's Decorate"])
  // removed "Fly With Balloons"
  if (step === 'decorate') visible.push(['cake', 'Most Delicious Cake Ever'])
  if (step === 'cake') visible.push(['candle', 'Proceed to Candle'])
  if (step === 'candle') {
    if (!candleLit) visible.push(['light', 'Light Candle'])
    if (candleLit) visible.push(['blow', 'Blow Candle'])
  }
  if (step === 'wish') visible.push(['story', 'A Message For You'])
  if (step === 'story') visible.push(['memories', 'Memories'])
  if (step === 'memories') visible.push(['replay', 'Replay'], ['stop', 'Stop Music'])
  if (step === 'finished') visible.push(['replay', 'Replay'], ['stop', 'Stop Music'])

  return (
    <div className="fixed bottom-0 inset-x-0 py-3 bg-black/50 backdrop-blur border-t border-white/10">
      <div className="max-w-4xl mx-auto flex flex-wrap gap-2 justify-center">
        {visible.map(([id, label]) => (
          <Btn key={id} id={id}>{label}</Btn>
        ))}
      </div>
    </div>
  )
}
