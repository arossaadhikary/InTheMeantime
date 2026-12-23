import RecordScreen from './RecordScreen'
import { feature, readAlbums } from './memories'
import { Photo } from './PhotoDeck'
import Reminders from './Reminders'
import { useEffect, useState, type CSSProperties } from 'react'
import { styles } from './styles'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import logo from './assets/luci/lettering/l-logo-full.png'
import camera from './assets/shared/camera.png'
import envelope from './assets/shared/envelope.png'
import { countdown } from './countdown'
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
  const [{ finished, values, units }, setTime] = useState(() => countdown(new Date()))
  useEffect(() => {
    if (finished) return
    const refresh = () => setTime(countdown(new Date()))
    const timer = window.setInterval(refresh, 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [finished])

  return <div style={{ ...absolute, top: '65%', width: '100%', textAlign: 'center' }}>
    <div role="timer" style={{ display: 'flex', justifyContent: 'center', gap: '2.5cqw' }}>
      {values.map((n, i) =>
        <div key={i} style={{ background: '#fff', borderRadius: '2cqw', width: '22cqw', padding: '1cqw 0' }}>
          <strong style={{ display: 'block', font: 'normal 10cqw/1 monospace' }}>{n}</strong>
          {units[i]}{n === 1 ? '' : 's'}
        </div>)}
    </div>
    <div style={{ marginTop: '1cqw' }}>{finished ? 'August 1st, 2028' : 'until August 1st, 2028'}</div>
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

export default function Scrapbook({ onLetter }: { onLetter: () => void }) {
  const [panel, setPanel] = useState<'Reminders' | 'Record' | 'Collections' | null>(null)
  const [albums, setAlbums] = useState(readAlbums)
  const [featured, setFeatured] = useState(() => feature(albums))
  function home() {
    setFeatured(previous => feature(albums, previous))
    setPanel(null)
  }
  if (panel === 'Reminders') return <Reminders onHome={home} />
  if (panel) return <RecordScreen albums={albums} initialView={panel === 'Collections' ? 'collection' : 'index'} onHome={home}
    onSave={(month, photos) => setAlbums(old => ({ ...old, [month]: photos }))}/>
  return <main style={styles.main}>
    <div style={{ ...styles.card, background: '#fff' }}>
      <header style={{
        ...absolute, inset: '0 0 61%', background: '#ffdef6', overflow: 'hidden',
        boxShadow: 'inset 0 0 0 2.7cqw #a3007a', font: '3.3cqw/1.15 monospace',
      }}>
        <img src={stars} alt="" style={styles.stars}/>
        <img src={logo} alt="In the Meantime" style={{ ...absolute, width: '101%', left: '-3%', top: '3%' }}/>
        <span style={{ ...absolute, top: '55%', right: '6%', transform: 'rotate(-5deg)' }}>Jan 2027 – Aug 2028</span>
        <Countdown />
      </header>
      <section aria-label="Luci’s scrapbook" style={{ ...absolute, inset: '38.5% 0 0' }}>
        <Filmstrip />
        <div style={{ ...absolute, inset: '51.4% 8.45% 2.6%', overflow: 'hidden' }}>
          <Photo photo={featured}/>
        </div>
        <button style={{ ...row, top: '3%' }} onClick={() => setPanel('Reminders')}>
          <img src={bee} alt="" style={{ width: '18%', transform: 'rotate(-35deg)' }}/>Reminders
        </button>
        <button style={{ ...row, top: '27.5%' }} onClick={() => setPanel('Record')}>
          <img src={camera} alt="" style={{ width: '21%', marginLeft: '-1%' }}/> Record
        </button>
        <button aria-label="Read my letter" onClick={onLetter} style={{
          ...clear, width: '21%', height: '11%', left: '2%', top: '49%', transform: 'rotate(-11deg)',
        }}>
          <img src={envelope} alt="" style={{ ...absolute, width: '120%', left: '-10%', top: '-28%' }}/>
        </button>
        <img src={name} alt="Luci" style={{ ...absolute, width: '68%', top: '80%', left: '0' }}/>
        <button aria-label="Open collections" onClick={() => setPanel('Collections')}
          style={{ ...clear, width: '44%', right: '-4%', top: '80%', transform: 'rotate(-12deg)' }}>
          <img src={camera} alt="" style={{ width: '100%', display: 'block' }}/>
        </button>
      </section>
    </div>
  </main>
}

