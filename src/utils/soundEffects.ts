/**
 * Zero-dependency Web Audio API sound synthesizer for ResQVault emergency sound effects.
 * 100% offline, pure mathematical sound synthesis, works in all modern browsers.
 */

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
      if (AudioContextClass) {
        audioCtx = new AudioContextClass()
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    return audioCtx
  } catch (_e) {
    return null
  }
}

/**
 * Crisp optical barcode / QR scan confirmation chime (two rising frequencies)
 */
export function playScanSuccessBeep() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(1400, now)
  osc.frequency.exponentialRampToValueAtTime(1900, now + 0.08)

  gain.gain.setValueAtTime(0.18, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + 0.12)
}

/**
 * High-urgency paramedic medical alert chime (pulse sequence)
 */
export function playEmergencyAlertSound() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime

  // Tone 1
  const osc1 = ctx.createOscillator()
  const gain1 = ctx.createGain()
  osc1.type = 'triangle'
  osc1.frequency.setValueAtTime(880, now)
  gain1.gain.setValueAtTime(0.2, now)
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
  osc1.connect(gain1)
  gain1.connect(ctx.destination)
  osc1.start(now)
  osc1.stop(now + 0.15)

  // Tone 2
  const osc2 = ctx.createOscillator()
  const gain2 = ctx.createGain()
  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(1174.66, now + 0.12) // D6
  gain2.gain.setValueAtTime(0.25, now + 0.12)
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
  osc2.connect(gain2)
  gain2.connect(ctx.destination)
  osc2.start(now + 0.12)
  osc2.stop(now + 0.3)
}

/**
 * Ambulance radio dispatch electronic chirp / squelch
 */
export function playAmbulanceDispatchRadioChime() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime

  // Three-tone dispatch sequence (F5 -> A5 -> C6)
  const tones = [698.46, 880.0, 1046.5]
  tones.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const startTime = now + idx * 0.07

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, startTime)

    gain.gain.setValueAtTime(0.15, startTime)
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.09)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(startTime)
    osc.stop(startTime + 0.09)
  })
}

/**
 * Access granted / OTP verification success chime
 */
export function playAuthSuccessSound() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = 'sine'
  osc.frequency.setValueAtTime(523.25, now) // C5
  osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.16) // C6

  gain.gain.setValueAtTime(0.18, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)

  osc.connect(gain)
  gain.connect(ctx.destination)

  osc.start(now)
  osc.stop(now + 0.22)
}
