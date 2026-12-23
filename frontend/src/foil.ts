let audio: AudioContext | undefined

// A falling whistle mixed with filtered air and short foil crackles.
export function releaseAir() {
  try {
    const ctx = audio ??= new AudioContext()
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    const t = ctx.currentTime
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(5400, t)
    filter.frequency.exponentialRampToValueAtTime(1100, t + .85)
    const hiss = ctx.createGain()
    hiss.gain.setValueAtTime(0, t)
    hiss.gain.linearRampToValueAtTime(.32, t + .13)
    hiss.gain.exponentialRampToValueAtTime(.001, t + .96)
    source.connect(filter).connect(hiss).connect(ctx.destination)
    source.start(t)
    const crackle = ctx.createGain()
    crackle.gain.setValueAtTime(0, t)
    for (const offset of [.03, .06, .28, .47, .52, .71, .8]) {
      crackle.gain.linearRampToValueAtTime(0, t + offset)
      crackle.gain.linearRampToValueAtTime(.047, t + offset + .002)
      crackle.gain.linearRampToValueAtTime(0, t + offset + .018)
    }
    source.connect(crackle).connect(ctx.destination)
    const squeak = ctx.createOscillator()
    const volume = ctx.createGain()
    squeak.frequency.setValueCurveAtTime([930, 805, 730, 755, 505, 375, 255], t + .1, .69)
    volume.gain.setValueAtTime(0, t + .1)
    volume.gain.linearRampToValueAtTime(.024, t + .16)
    volume.gain.exponentialRampToValueAtTime(.0001, t + .79)
    squeak.connect(volume).connect(ctx.destination)
    squeak.start(t + .1)
    squeak.stop(t + .8)
  } catch {
    // Audio is optional in browsers with restricted playback.
  }
}

// Collapse the lobes before the tip. Each strip buckles at a different
// phase, revealing the matching wrinkled foil as the air escapes.
export function deflate(canvas: HTMLCanvasElement, full: HTMLImageElement,
  flat: HTMLImageElement, done: () => void) {
  const ctx = canvas.getContext('2d')
  if (!ctx) { done(); return }
  const size = canvas.width
  const start = performance.now()
  let frame = 0
  function draw(time: number) {
    if (!ctx) return
    const p = Math.min(1, Math.max(0, (time - start) / 1050))
    const wave = Math.sin(Math.PI * p)
    const settle = p * p * (3 - 2 * p)
    const width = size * (1 - .18 * settle + .05 * Math.sin(p * 17) * wave)
    const height = size * (1 - .31 * settle + .075 * Math.sin(p * 13) * wave)
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2, size * .93)
    ctx.rotate((.09 * Math.sin(p * 28) * wave) - .09 * settle)
    for (let row = 0; row < 64; row++) {
      const y = row / 64
      const blend = Math.min(1, Math.max(0, (p - .1 - y * .36) * 3))
      const w = width * (1 + .055 * wave * Math.sin(y * 27 - p * 20))
      const x = -w / 2 + wave * size * .028 * Math.sin(y * 15 + p * 24)
      for (const img of [full, flat]) {
        const alpha = img === full ? 1 - blend : blend
        if (!alpha) continue
        ctx.globalAlpha = alpha
        ctx.drawImage(img, 0, y * img.naturalHeight, img.naturalWidth, img.naturalHeight / 64,
          x, (y - .93) * height, w, height / 64 + .8)
      }
    }
    ctx.restore()
    if (p < 1) frame = requestAnimationFrame(draw)
    else done()
  }
  draw(start)
  return () => cancelAnimationFrame(frame)
}
