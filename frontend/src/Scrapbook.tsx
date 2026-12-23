import RecordScreen from './RecordScreen'
import { feature, readAlbums } from './memories'
import { Photo } from './PhotoDeck'
import Reminders from './Reminders'
import { useEffect, useState } from 'react'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import logo from './assets/luci/lettering/l-logo-full.png'
import camera from './assets/shared/camera.png'
import envelope from './assets/shared/envelope.png'
import { countdown } from './countdown'
import name from './assets/luci/lettering/l-name.png'
import bee from './assets/luci/stickers/sticker-bee.png'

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

  return <div className="absolute top-[65%] w-full text-center">
    <div role="timer" className="flex justify-center gap-[2.5cqw]">
      {values.map((n, i) =>
        <div key={i} className="w-[22cqw] rounded-[2cqw] bg-white py-[1cqw]">
          <strong className="block text-[10cqw] font-normal leading-none">{n}</strong>
          {units[i]}{n === 1 ? '' : 's'}
        </div>)}
    </div>
    <div className="mt-[1cqw]">{finished ? 'August 1st, 2028' : 'until August 1st, 2028'}</div>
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
  return <main className="stage">
    <div className="scrapbook bg-white">
      <header className="absolute inset-x-0 top-0 bottom-[61%] overflow-hidden bg-blush inset-ring-[2.7cqw] inset-ring-berry text-[3.3cqw] leading-[1.15] [font-family:monospace]">
        <img src={stars} alt="" className="stars"/>
        <img src={logo} alt="In the Meantime" className="absolute -left-[3%] top-[3%] w-[101%]"/>
        <span className="absolute top-[55%] right-[6%] -rotate-5">Jan 2027 – Aug 2028</span>
        <Countdown />
      </header>
      <section aria-label="Luci’s scrapbook" className="absolute inset-x-0 bottom-0 top-[38.5%]">
        <Filmstrip />
        <div className="absolute inset-x-[8.45%] top-[51.4%] bottom-[2.6%] overflow-hidden">
          <Photo photo={featured}/>
        </div>
        <button className="film-button top-[3%]" onClick={() => setPanel('Reminders')}>
          <img src={bee} alt="" className="w-[18%] -rotate-35"/>Reminders
        </button>
        <button className="film-button top-[27.5%]" onClick={() => setPanel('Record')}>
          <img src={camera} alt="" className="w-[21%] -ml-[1%]"/> Record
        </button>
        <button aria-label="Read my letter" onClick={onLetter} className="absolute left-[2%] top-[49%] h-[11%] w-[21%] -rotate-11">
          <img src={envelope} alt="" className="absolute -left-[10%] -top-[28%] w-[120%]"/>
        </button>
        <img src={name} alt="Luci" className="absolute left-0 top-[80%] w-[68%]"/>
        <button aria-label="Open collections" onClick={() => setPanel('Collections')}
          className="absolute -right-[4%] top-[80%] w-[44%] -rotate-12">
          <img src={camera} alt="" className="w-full"/>
        </button>
      </section>
    </div>
  </main>
}

