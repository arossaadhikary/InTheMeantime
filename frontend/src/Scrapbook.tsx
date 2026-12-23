import { useEffect, useState, type CSSProperties } from 'react'
import { styles } from './styles'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import heading from './assets/luci/lettering/l-in-the.png'
import title from './assets/luci/lettering/l-meantime.png'
import name from './assets/luci/lettering/l-name.png'
import bee from './assets/luci/stickers/sticker-bee.png'

const absolute = { position: 'absolute' } as const
const clear: CSSProperties = {
  ...absolute, padding: 0, border: 0, background: 'transparent', color: '#160d15', cursor: 'pointer',
}
const row: CSSProperties = {
  ...clear, display: 'flex', alignItems: 'center', left: '9%', width: '82%',
  height: '21%', paddingLeft: '5%', gap: '2%', font: '9.5cqw "Courier New", monospace',
}

function Countdown() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  // Count whole calendar months backward from August 1, then the remaining hours.
  const end = new Date(2028, 7, 1)
  const first = new Date(now.getFullYear(), now.getMonth(), 1)
  if (first < now) first.setMonth(first.getMonth() + 1)
  const months = Math.max(0, 12 * (end.getFullYear() - first.getFullYear()) + 7 - first.getMonth())
  const hours = Math.max(0, Math.floor((Math.min(+first, +end) - +now) / 3600000))

  return <div style={{ ...absolute, top: '65%', width: '100%', textAlign: 'center' }}>
    <div style={{ display: 'flex', justifyContent: 'center', gap: '2.5cqw' }}>
      {[months, Math.floor(hours / 24), hours % 24].map((n, i) =>
        <div key={i} style={{ background: '#fff', borderRadius: '2cqw', width: '22cqw', padding: '1cqw 0' }}>
          <strong style={{ display: 'block', font: 'normal 10cqw/1 monospace' }}>{n}</strong>
          {['Month', 'Day', 'Hour'][i]}{n === 1 ? '' : 's'}
        </div>)}
    </div>
    <div style={{ marginTop: '1cqw' }}>{now >= end ? 'August 1st, 2028' : 'until August 1st, 2028'}</div>
  </div>
}

function Filmstrip() {
  return <svg viewBox="0 0 320 426" width="100%" height="100%" aria-hidden="true">
    <path fill="#a3007a" fillRule="evenodd"
      d="M0 0H320V426H0Z M27 14H293V104H27Z M27 116H293V207H27Z M27 219H293V415H27Z"/>
    {[8, 301].map(x => Array.from({ length: 17 }, (_, i) =>
      <rect key={x + '-' + i} x={x} y={8 + i * 24} width="11" height="11" rx="2" fill="#ffdef6"/>
    ))}
  </svg>
}

function Camera() {
  return <svg viewBox="0 0 110 76" aria-hidden="true" style={{
    ...absolute, width: '35%', bottom: '-1%', right: '-1%', transform: 'rotate(-11deg)',
    filter: 'drop-shadow(0 1px 2px #0005)',
  }}>
    <defs>
      <linearGradient id="chrome"><stop stopColor="#999"/><stop offset=".28" stopColor="#fff"/>
        <stop offset=".65" stopColor="#bbb"/><stop offset="1" stopColor="#eee"/></linearGradient>
    </defs>
    <rect x="9" y="10" width="17" height="8" rx="3" fill="#777"/>
    <rect x="2" y="14" width="104" height="59" rx="5" fill="url(#chrome)" stroke="white" strokeWidth="3"/>
    <rect x="4" y="29" width="100" height="37" fill="#252126"/>
    <rect x="14" y="16" width="8" height="54" fill="url(#chrome)"/>
    <rect x="42" y="18" width="16" height="7" fill="#27252b"/>
    <circle cx="65" cy="44" r="24" fill="#555" stroke="url(#chrome)" strokeWidth="6"/>
    <circle cx="65" cy="44" r="17" fill="#181920" stroke="#aaa" strokeWidth="2"/>
    <circle cx="60" cy="40" r="6" fill="#fff6"/>
    <path d="M83 2 89 15 104 16 93 26 96 40 83 33 70 40 73 26 62 16 77 15Z" fill="#ffd25c" stroke="#fff5d7" strokeWidth="3"/>
  </svg>
}

export default function Scrapbook({ onLetter }: { onLetter: () => void }) {
  const [panel, setPanel] = useState<'Reminders' | 'Record' | null>(null)
  return <main style={styles.main}>
    <div style={{ ...styles.card, background: '#fff' }}>
      <header style={{
        ...absolute, inset: '0 0 61%', background: '#ffdef6', overflow: 'hidden',
        boxShadow: 'inset 0 0 0 2.7cqw #a3007a', font: '3.3cqw/1.15 monospace',
      }}>
        <img src={stars} alt="" style={styles.stars}/>
        <img src={heading} alt="" style={{ ...absolute, width: '110%', left: '-6%', top: '7%', transform: 'rotate(-4deg)' }}/>
        <img src={title} alt="In the Meantime" style={{ ...absolute, width: '93%', left: '4%', top: '36%', transform: 'rotate(-4deg)' }}/>
        <span style={{ ...absolute, top: '55%', right: '6%', transform: 'rotate(-5deg)' }}>Jan 2027 – Aug 2028</span>
        <Countdown />
      </header>
      <section aria-label="Luci’s scrapbook" style={{ ...absolute, inset: '38.5% 0 0' }}>
        <Filmstrip />
        <button style={{ ...row, top: '3%' }} onClick={() => setPanel('Reminders')}>
          <img src={bee} alt="" style={{ width: '18%', transform: 'rotate(-35deg)' }}/>Reminders
        </button>
        <button style={{ ...row, top: '27.5%' }} onClick={() => setPanel('Record')}>
          <span aria-hidden="true">📷</span> Record
        </button>
        <button aria-label="Read my letter" onClick={onLetter} style={{
          ...clear, width: '21%', height: '11%', left: '2%', top: '49%', transform: 'rotate(-11deg)',
          background: 'linear-gradient(150deg,#fff2ce,#d7b987)', boxShadow: '0 1px 4px #34162366',
        }}>
          <span style={{ ...absolute, inset: 0, background: '#fff0d1', clipPath: 'polygon(0 0,100% 0,50% 60%)' }}/>
          <span style={{ ...absolute, inset: '39% 39% 29%', borderRadius: '50%', background: 'radial-gradient(#b73343,#700918)' }}/>
        </button>
        <img src={name} alt="Luci" style={{ ...absolute, width: '68%', top: '80%', left: '0' }}/>
        <Camera />
      </section>
      {panel && <div style={{
        ...absolute, inset: '40% 9% 3%', display: 'grid', placeContent: 'center', textAlign: 'center',
        background: '#fff8fc', color: '#711246', font: '5cqw monospace',
      }}>
        <h2>{panel}</h2>
        <p>{panel === 'Record' ? 'Your photo album is coming soon.' : 'Your reminders are coming soon.'}</p>
        <button autoFocus style={styles.primary} onClick={() => setPanel(null)}>Back to scrapbook</button>
      </div>}
    </div>
  </main>
}
