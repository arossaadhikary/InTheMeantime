import { useEffect, useRef, useState } from 'react'
import { reducedMotion } from './motion'
import { deflate, releaseAir } from './foil'
import HomeLogo, { PageFooter } from './HomeLogo'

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

  return <button disabled={locked || busy} onClick={press}
    aria-label={label(Math.floor(id / 3)) + ' heart ' + (id % 3 + 1) + (locked ? ', locked' : opened ? ', read again' : ', open')}
    className={`relative w-[30%] aspect-[1.06] ${locked ? 'grayscale' : ''}`}>
    <img ref={full} alt="" src={image('inflated')} className={`absolute inset-0 size-full ${opened ? 'opacity-0' : ''}`}/>
    {!locked && <>
      <img ref={flat} alt="" src={image('deflated')} className={`absolute inset-0 size-full origin-[50%_93%] [transform:rotate(-5deg)_scale(.82,.69)] ${opened ? '' : 'opacity-0'}`}/>
      <canvas hidden ref={canvas} width={256} height={256} className="absolute inset-0 size-full"/>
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
    return <section key={i} aria-label={label(i) + ' ' + months[i].getFullYear()} className="h-[40cqw]">
      <div>{label(i)}</div>
      <div className="flex justify-between mt-[3cqw]">
        {[0, 1, 2].map(slot => <Heart key={3 * i + slot} id={3 * i + slot} locked={i > current} busy={busy} onRead={read}/>)}
      </div>
    </section>
  }
  const list = months.map((_, i) => i).filter(i =>
    months[i].getFullYear() === year && (previous ? i < current : i > current))
  if (previous) list.reverse()

  return <main className="stage">
    <div className="scrapbook bg-berry">
      <div className="page text-[5.7cqw]">
        <HomeLogo onHome={onHome}/>
        <h1 className="flex items-center justify-center gap-[2cqw] text-[10cqw] leading-[1.1] pb-[3cqw] border-b border-rule">
          <span aria-hidden="true" className="text-[8cqw]">🧸</span>Reminders
        </h1>
        <div className="pt-[4cqw] pb-[1cqw] border-b border-rule">{row(current)}</div>
        <div className="flex justify-between my-[5cqw]">
          <select aria-label="Show months" disabled={busy} value={previous ? 'Previous' : 'Upcoming'} className="month-select"
            onChange={e => setPrevious(e.target.value === 'Previous')}>
            <option>Upcoming</option><option>Previous</option>
          </select>
          <select aria-label="Year" disabled={busy} value={year} className="month-select" onChange={e => setSelection({ month: current, year: Number(e.target.value) })}>
            <option>2027</option><option>2028</option>
          </select>
        </div>
        <div key={String(previous) + year} className="flex-1 overflow-y-auto [scrollbar-width:none]">
          {list.map(row)}
          {!list.length && <p>No {previous ? 'previous' : 'upcoming'} months in {year}.</p>}
        </div>
        <PageFooter onHome={onHome}/>
        <dialog ref={dialog} aria-label="Reminder" onClose={() => setNote(null)} className="m-auto box-content w-[min(65vw,280px)] bg-[#fff8ef] border-2 border-berry text-[#511337] p-[1.5em] font-letter text-[18px] leading-normal text-center backdrop:bg-[#3d08295c]">
          {note !== null && <>
            <small>{label(Math.floor(note / 3))} {months[Math.floor(note / 3)].getFullYear()} ♡</small>
            <p>{notes[note % 3]}</p>
            <button className="underline" onClick={() => dialog.current?.close()}>Back to hearts</button>
          </>}
        </dialog>
      </div>
    </div>
  </main>
}
