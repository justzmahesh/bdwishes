// src/utils/mic.js
/**
 * Starts listening to the microphone and triggers `onBlow` when a blow is detected.
 * Blow detection logic: volume above threshold for a short burst of time.
 *
 * @param {function} onBlow - callback when blow detected
 * @param {object} options
 * @param {number} options.threshold - volume threshold (default 0.25)
 * @param {number} options.cooldownMs - ms to wait after a blow before detecting another (default 2000)
 * @returns {function} stop function to call when you want to stop listening
 */
export function listenForBlow(onBlow, { threshold = 0.25, cooldownMs = 2000 } = {}) {
  let audioContext
  let analyser
  let source
  let rafId
  let lastBlowTime = 0

  const process = () => {
    const data = new Uint8Array(analyser.fftSize)
    analyser.getByteTimeDomainData(data)

    // normalize and detect volume
    let sum = 0
    for (let i = 0; i < data.length; i++) {
      const v = (data[i] - 128) / 128
      sum += v * v
    }
    const rms = Math.sqrt(sum / data.length) // root mean square volume

    const now = Date.now()
    if (rms > threshold && now - lastBlowTime > cooldownMs) {
      lastBlowTime = now
      onBlow?.()
    }

    rafId = requestAnimationFrame(process)
  }

  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      audioContext = new (window.AudioContext || window.webkitAudioContext)()
      analyser = audioContext.createAnalyser()
      analyser.fftSize = 512
      source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)
      process()
    })
    .catch(err => {
      console.error('Microphone access denied:', err)
    })

  // stop function
  return function stop() {
    if (rafId) cancelAnimationFrame(rafId)
    if (source) source.disconnect()
    if (audioContext) audioContext.close()
  }
}
