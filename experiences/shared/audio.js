// All sound is synthesised in the browser (no audio files), so it works offline and costs nothing to load.
// Browsers only allow sound after the first tap/click, so call unlock() from a user action.

export function createAudio(opts = {}) {
  const theme = opts.theme || 'space'
  let ctx = null
  let master, musicBus, sfxBus, reverb
  let enabled = true
  let musicStarted = false
  const calm = theme === 'space' // space sound effects are kept soft and low
  const musicLevel = () => (theme === 'space' ? 0.6 : 1)

  function init() {
    if (ctx) return
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.9
    master.connect(ctx.destination)
    reverb = ctx.createConvolver()
    reverb.buffer = impulse(3.2, 2.5)
    const wet = ctx.createGain()
    wet.gain.value = 0.55
    reverb.connect(wet).connect(master)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0.0
    musicBus.connect(master)
    musicBus.connect(reverb)
    sfxBus = ctx.createGain()
    sfxBus.gain.value = 0.7
    sfxBus.connect(master)
    sfxBus.connect(reverb)
  }

  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay)
    }
    return buf
  }

  function noiseBuffer(seconds = 2) {
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    return buf
  }

  // ---- very calm, quiet space ambience: a soft low pad that drifts slowly, nothing bright or hissy ----
  function startMusic() {
    if (musicStarted || !ctx) return
    musicStarted = true
    if (theme === 'ocean') return startOcean()
    const chords = [
      [65.41, 98.0, 130.81, 164.81], // C (low, open)
      [55.0, 82.41, 130.81, 164.81], // Am
      [43.65, 87.31, 130.81, 174.61], // F
      [49.0, 98.0, 146.83, 196.0], // G
    ]
    const voices = chords[0].map(() => {
      const o = ctx.createOscillator()
      o.type = 'sine'
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = 420
      const g = ctx.createGain()
      g.gain.value = 0.0
      o.connect(f).connect(g).connect(musicBus)
      o.start()
      return { o, g }
    })
    let i = 0
    const step = () => {
      const now = ctx.currentTime
      chords[i % chords.length].forEach((freq, k) => {
        const v = voices[k]
        v.o.frequency.setTargetAtTime(freq, now, 4)
        v.g.gain.setTargetAtTime(0.014 + Math.random() * 0.008, now, 5)
      })
      i++
    }
    step()
    setInterval(step, 18000)
    // a barely-there, deep "room tone" (no sweeping hiss)
    const n = ctx.createBufferSource()
    n.buffer = noiseBuffer(4)
    n.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 180
    const ng = ctx.createGain()
    ng.gain.value = 0.006
    n.connect(lp).connect(ng).connect(musicBus)
    n.start()
    musicBus.gain.setTargetAtTime(enabled ? 0.6 : 0, ctx.currentTime, 4)
  }

  // ---- underwater: deep slow chords, the surge of the swell, and the odd stream of bubbles ----
  function startOcean() {
    const chords = [[65.41, 98.0, 130.81, 196.0], [55.0, 82.41, 130.81, 164.81], [58.27, 87.31, 116.54, 174.61], [49.0, 73.42, 116.54, 146.83]]
    const voices = chords[0].map(() => {
      const o = ctx.createOscillator()
      o.type = 'sine'
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = 500
      const g = ctx.createGain()
      g.gain.value = 0.05
      o.connect(f).connect(g).connect(musicBus)
      o.start()
      return { o, g }
    })
    let i = 0
    const step = () => {
      const now = ctx.currentTime
      chords[i % chords.length].forEach((fr, k) => { voices[k].o.frequency.setTargetAtTime(fr, now, 2); voices[k].g.gain.setTargetAtTime(0.03 + Math.random() * 0.03, now, 2.5) })
      i++
    }
    step()
    setInterval(step, 11000)
    const n = ctx.createBufferSource()
    n.buffer = noiseBuffer(4)
    n.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 320
    const ng = ctx.createGain()
    ng.gain.value = 0.05
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.11 // the swell rolling over the forest
    const lg = ctx.createGain()
    lg.gain.value = 0.04
    lfo.connect(lg).connect(ng.gain)
    n.connect(lp).connect(ng).connect(musicBus)
    n.start()
    lfo.start()
    const bubbleLoop = () => { if (enabled) sfx.bubbles(0.5); setTimeout(bubbleLoop, 4000 + Math.random() * 7000) }
    setTimeout(bubbleLoop, 3000)
    musicBus.gain.setTargetAtTime(enabled ? 1 : 0, ctx.currentTime, 3)
  }

  function tone(freq, { type = 'sine', start = 0, dur = 0.3, vol = 0.2, attack = 0.005, slideTo = null } = {}) {
    if (!ctx || !enabled) return
    const t = ctx.currentTime + start
    const o = ctx.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(sfxBus)
    o.start(t)
    o.stop(t + dur + 0.05)
  }

  const sfx = {
    click() { tone(880, { dur: 0.09, vol: 0.12 }); tone(1320, { start: 0.03, dur: 0.08, vol: 0.06 }) },
    whoosh() {
      if (!ctx || !enabled) return
      const t = ctx.currentTime
      const n = ctx.createBufferSource()
      n.buffer = noiseBuffer(1.4)
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.Q.value = 1.2
      f.frequency.setValueAtTime(180, t)
      f.frequency.exponentialRampToValueAtTime(calm ? 700 : 2400, t + 0.45)
      f.frequency.exponentialRampToValueAtTime(220, t + 1.2)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(calm ? 0.1 : 0.35, t + 0.3)
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.3)
      n.connect(f).connect(g).connect(sfxBus)
      n.start(t)
      n.stop(t + 1.4)
      tone(140, { type: 'sine', dur: 1.1, vol: calm ? 0.05 : 0.12, attack: 0.25, slideTo: 60 })
    },
    /** Soft engine swell for a flight of `seconds`. */
    cruise(seconds = 8) {
      if (!ctx || !enabled) return
      const t = ctx.currentTime
      const n = ctx.createBufferSource()
      n.buffer = noiseBuffer(2)
      n.loop = true
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.Q.value = 2
      f.frequency.setValueAtTime(150, t)
      f.frequency.linearRampToValueAtTime(calm ? 400 : 900, t + seconds * 0.35)
      f.frequency.linearRampToValueAtTime(300, t + seconds * 0.55)
      f.frequency.linearRampToValueAtTime(calm ? 450 : 1100, t + seconds * 0.8)
      f.frequency.linearRampToValueAtTime(120, t + seconds)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      const cv = calm ? 0.06 : 0.18
      g.gain.linearRampToValueAtTime(cv, t + 1.5)
      g.gain.setValueAtTime(cv, t + seconds - 1.2)
      g.gain.linearRampToValueAtTime(0, t + seconds)
      n.connect(f).connect(g).connect(sfxBus)
      n.start(t)
      n.stop(t + seconds + 0.1)
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.setValueAtTime(55, t)
      o.frequency.linearRampToValueAtTime(82, t + seconds * 0.4)
      o.frequency.linearRampToValueAtTime(55, t + seconds)
      const og = ctx.createGain()
      og.gain.setValueAtTime(0, t)
      og.gain.linearRampToValueAtTime(calm ? 0.04 : 0.1, t + 1)
      og.gain.linearRampToValueAtTime(0, t + seconds)
      o.connect(og).connect(sfxBus)
      o.start(t)
      o.stop(t + seconds + 0.1)
      tone(660, { start: seconds * 0.42, dur: 1.2, vol: 0.06, type: 'triangle' }) // soft chime at the overview
      tone(990, { start: seconds * 0.42 + 0.12, dur: 1.2, vol: 0.04, type: 'triangle' })
    },
    bubbles(vol = 1) {
      for (let i = 0; i < 7; i++) {
        const f = 300 + Math.random() * 500
        tone(f, { start: i * 0.07 + Math.random() * 0.05, dur: 0.12, vol: 0.06 * vol, slideTo: f * 2.4 })
      }
    },
    seal() {
      // a short honking bark
      [0, 0.32].forEach((st) => { tone(420, { type: 'sawtooth', start: st, dur: 0.22, vol: 0.05, slideTo: 300 }); tone(840, { type: 'triangle', start: st, dur: 0.18, vol: 0.03, slideTo: 600 }) })
    },
    sparkle() {
      for (let i = 0; i < 9; i++) tone(1200 + Math.random() * 1800, { start: i * 0.06, dur: 0.4, vol: 0.07 })
      tone(523.25, { dur: 0.8, vol: 0.08, type: 'triangle' })
    },
    /** Short counting blip; pitch rises with n (0..1). */
    tick(n = 0) { tone(600 + 900 * n, { dur: 0.06, vol: 0.05, type: 'triangle' }) },
    /** Deep, warm swell: for big reveals like the size of the Sun. */
    swell(seconds = 3) {
      tone(55, { type: 'sine', dur: seconds, vol: 0.16, attack: seconds * 0.4 })
      tone(82.4, { type: 'triangle', dur: seconds, vol: 0.06, attack: seconds * 0.5 })
      tone(110, { type: 'sine', start: 0.2, dur: seconds, vol: 0.06, attack: seconds * 0.5 })
    },
    /** Filtered noise: a low storm rumble ('rumble') or a thin, cold wind ('wind'). */
    noise(kind = 'rumble', seconds = 6) {
      if (!ctx || !enabled) return
      const t = ctx.currentTime
      const n = ctx.createBufferSource()
      n.buffer = noiseBuffer(2)
      n.loop = true
      const f = ctx.createBiquadFilter()
      f.type = kind === 'wind' ? 'bandpass' : 'lowpass'
      f.Q.value = kind === 'wind' ? (calm ? 2 : 6) : 1
      f.frequency.setValueAtTime(kind === 'wind' ? 700 : 140, t)
      for (let k = 1; k <= 4; k++) f.frequency.linearRampToValueAtTime((kind === 'wind' ? 500 : 110) + Math.random() * (kind === 'wind' ? 900 : 90), t + (seconds * k) / 4)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0, t)
      const nv = (kind === 'wind' ? 0.12 : 0.3) * (calm ? 0.35 : 1)
      g.gain.linearRampToValueAtTime(nv, t + 1.5)
      g.gain.setValueAtTime(nv, t + seconds - 1.5)
      g.gain.linearRampToValueAtTime(0, t + seconds)
      n.connect(f).connect(g).connect(sfxBus)
      n.start(t)
      n.stop(t + seconds + 0.1)
    },
    /** Rising, spreading shimmer (rate < 0 falls instead). */
    sweep(seconds = 5, up = true) {
      const a = up ? 220 : 880, b = up ? 880 : 220
      tone(a, { type: 'sine', dur: seconds, vol: 0.08, attack: 0.6, slideTo: b })
      tone(a * 1.5, { type: 'triangle', dur: seconds, vol: 0.04, attack: 0.8, slideTo: b * 1.5 })
      for (let i = 0; i < 10; i++) tone(1400 + Math.random() * 1800, { start: (i / 10) * seconds, dur: 0.5, vol: 0.035 })
    },
    /** Sunrise (bright rising pair) or sunset (soft falling pair). */
    dawn(rise = true) {
      const f = rise ? [523.25, 783.99] : [659.25, 440]
      f.forEach((x, i) => tone(x, { start: i * 0.18, dur: 0.9, vol: 0.06, type: 'sine' }))
    },
    correct() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, { start: i * 0.09, dur: 0.5, vol: 0.13, type: 'triangle' })) },
    wrong() { tone(311, { dur: 0.25, vol: 0.12, type: 'triangle' }); tone(233, { start: 0.18, dur: 0.4, vol: 0.12, type: 'triangle' }) },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
      notes.forEach((f, i) => tone(f, { start: i * 0.14, dur: i === notes.length - 1 ? 1.2 : 0.3, vol: 0.14, type: 'triangle' }))
      for (let i = 0; i < 12; i++) tone(1500 + Math.random() * 2000, { start: 0.8 + i * 0.05, dur: 0.5, vol: 0.05 })
    },
  }

  return {
    unlock() {
      init()
      if (ctx && ctx.state === 'suspended') ctx.resume()
      startMusic()
    },
    setEnabled(on) {
      enabled = on
      if (ctx) musicBus.gain.setTargetAtTime(on ? musicLevel() : 0, ctx.currentTime, 0.5)
    },
    get enabled() { return enabled },
    get context() { return ctx },
    get output() { return master },
    sfx,
  }
}
