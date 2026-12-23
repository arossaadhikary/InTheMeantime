import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { styles, reducedMotion } from './styles'
import { deflate, releaseAir } from './foil'
import logo from './assets/luci/lettering/l-logo-full.png'
import name from './assets/luci/lettering/l-name.png'
import home from './assets/shared/home.png'

const assets = import.meta.glob<string>('./assets/shared/balloons/*/*.png',
  { eager: true, query: '?url', import: 'default' })
const colors = ['pearl', 'rose-gold', 'magenta', 'mirror-steel', 'opal', 'chrome-blue',
  'pink', 'pastel-rainbow', 'iridescent-rainbow', 'amethyst', 'rose', 'sapphire',
  'pearl-glass', 'aqua', 'soft-bronze']
const months = Array.from({ length: 20 }, (_, i) => new Date(2027, i, 1))
const label = (month: number) => months[month].toLocaleString('en-US', { month: 'short' })
function currentMonth() {
  const now = new Date()
  return Math.max(0, Math.min(19, (now.getFullYear() - 2027) * 12 + now.getMonth()))
}
const clear: CSSProperties = { background: 'none', border: 0, padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer' }
const select: CSSProperties = { ...clear, background: '#ffffff85', borderRadius: '3cqw', padding: '0 1cqw', fontSize: '7cqw' }
const line = '1px solid #957887'
const notes = [
  'I hope you know how often something funny happens and my first thought is “I need to tell Luci.”',
  'You can have a slow day and still be getting somewhere. I’m proud of you, even on the quiet days.',
  'Send me the most ridiculous picture in your camera roll. I’ll send one back. ♡',
]

function Heart({ id, locked, busy, onRead }: {
  id: number; locked: boolean; busy: boolean; onRead: (id: number, delay: boolean) => void
}) {
  const key = 'luci:heart:' + id
  const color = colors[id % colors.length]
  const image = (state: string) => assets['./assets/shared/balloons/' + state + '/heart-' + color + '.png']
  const [opened, setOpened] = useState(() => {
    try { return Boolean(localStorage.getItem(key)) } catch { return false }
  })
  const full = useRef<HTMLImageElement>(null)
  const flat = useRef<HTMLImageElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cancel = useRef<(() => void) | undefined>(undefined)
  useEffect(() => () => cancel.current?.(), [])

  function press() {
    if (opened) return onRead(id, false)
    releaseAir()
    try { localStorage.setItem(key, new Date().toISOString()) } catch { /* session only */ }
    const surface = canvas.current
    const from = full.current
    const to = flat.current
    const animate = !!(surface && from?.naturalWidth && to?.naturalWidth && !reducedMotion())
    if (animate) {
      surface.hidden = false
      to.style.visibility = 'hidden'
      cancel.current = deflate(surface, from, to, () => { surface.hidden = true; to.style.visibility = 'visible' })
    }
    setOpened(true)
    onRead(id, animate)
  }

  const picture: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' }
  return <button disabled={locked || busy} onClick={press}
    aria-label={label(Math.floor(id / 3)) + ' heart ' + (id % 3 + 1) + (locked ? ', locked' : opened ? ', read again' : ', open')}
    style={{ ...clear, position: 'relative', width: '30%', aspectRatio: '1.06', cursor: locked ? 'default' : 'pointer',
      filter: locked ? 'grayscale(1)' : undefined }}>
    <img ref={full} alt="" src={image('inflated')} style={{ ...picture, opacity: opened ? 0 : 1 }}/>
    {!locked && <>
      <img ref={flat} alt="" src={image('deflated')} style={{ ...picture, opacity: opened ? 1 : 0,
        transformOrigin: '50% 93%', transform: 'rotate(-5deg) scale(.82,.69)' }}/>
      <canvas hidden ref={canvas} width={256} height={256} style={picture}/>
    </>}
  </button>
}

export default function Reminders({ onHome }: { onHome: () => void }) {
  const [current, setCurrent] = useState(currentMonth)
  const [previous, setPrevious] = useState(false)
  const [selection, setSelection] = useState<{ month: number; year: number }>()
  const year = selection?.month === current ? selection.year : months[current].getFullYear()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const refresh = () => setCurrent(currentMonth())
    const interval = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(interval)
      window.clearTimeout(timer.current)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  useEffect(() => { if (note !== null) dialog.current?.showModal() }, [note])

  function read(id: number, delay: boolean) {
    if (!delay) return setNote(id)
    setBusy(true)
    timer.current = window.setTimeout(() => {
      setBusy(false)
      setNote(id)
    }, 1100)
  }

  function row(i: number) {
    return <section key={i} aria-label={label(i) + ' ' + months[i].getFullYear()} style={{ height: '40cqw' }}>
      <div>{label(i)}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3cqw' }}>
        {[0, 1, 2].map(slot => <Heart key={3 * i + slot} id={3 * i + slot} locked={i > current} busy={busy} onRead={read}/>)}
      </div>
    </section>
  }
  const list = months.map((_, i) => i).filter(i =>
    months[i].getFullYear() === year && (previous ? i < current : i > current))
  if (previous) list.reverse()

  return <main style={styles.main}>
    <div style={{ ...styles.card, background: '#a3007a' }}>
      <div style={{ position: 'absolute', inset: '3cqw', background: '#ffdef6', padding: '0 6cqw',
        display: 'flex', flexDirection: 'column', color: '#21101c', font: '5.7cqw/1.2 "Courier New", monospace' }}>
        <img alt="In the Meantime" src={logo} style={{ width: '44cqw', margin: '3cqw auto 2cqw' }}/>
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2cqw',
          font: 'normal 10cqw/1.1 "Courier New", monospace', margin: 0, paddingBottom: '3cqw', borderBottom: line }}>
          <span aria-hidden="true" style={{ fontSize: '8cqw' }}>🧸</span>Reminders
        </h1>
        <div style={{ padding: '4cqw 0 1cqw', borderBottom: line }}>{row(current)}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '5cqw 0' }}>
          <select aria-label="Show months" disabled={busy} value={previous ? 'Previous' : 'Upcoming'} style={select}
            onChange={e => setPrevious(e.target.value === 'Previous')}>
            <option>Upcoming</option><option>Previous</option>
          </select>
          <select aria-label="Year" disabled={busy} value={year} style={select} onChange={e => setSelection({ month: current, year: Number(e.target.value) })}>
            <option>2027</option><option>2028</option>
          </select>
        </div>
        <div key={String(previous) + year} style={{ flex: 1, overflowY: 'auto', scrollbarWidth: 'none' }}>
          {list.map(row)}
          {!list.length && <p>No {previous ? 'previous' : 'upcoming'} months in {year}.</p>}
        </div>
        <footer style={{ position: 'relative', height: '14cqw', borderTop: line }}>
          <img src={name} alt="Luci" style={{ width: '27cqw', position: 'absolute', top: '1cqw' }}/>
          <button aria-label="Home" onClick={onHome} style={{ ...clear, position: 'absolute', right: '-3cqw', width: '17cqw', height: '100%' }}>
            <img alt="" src={home} style={{ position: 'absolute', width: '130%', left: '-4%', top: '3%' }}/>
          </button>
        </footer>
        <dialog ref={dialog} aria-label="Reminder" onClose={() => setNote(null)} style={{
          background: '#fff8ef', border: '2px solid #a3007a', color: '#511337', padding: '1.5em',
          width: 'min(65vw, 280px)', font: '18px/1.5 Georgia, serif', textAlign: 'center', boxShadow: '0 0 0 100vmax #3d08295c',
        }}>
          {note !== null && <>
            <small>{label(Math.floor(note / 3))} {months[Math.floor(note / 3)].getFullYear()} ♡</small>
            <p>{notes[note % 3]}</p>
            <button style={{ ...clear, textDecoration: 'underline' }} onClick={() => dialog.current?.close()}>Back to hearts</button>
          </>}
        </dialog>
      </div>
    </div>
  </main>
}
