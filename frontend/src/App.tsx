import Scrapbook from './Scrapbook'
import Welcome from "./Welcome"
import { useEffect, useState } from 'react'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import heading from './assets/luci/lettering/l-in-the.png'
import title from './assets/luci/lettering/l-meantime.png'
import bee from './assets/luci/stickers/sticker-bee.png'
import cat from './assets/luci/stickers/sticker-cat-glasses.png'
import hamster from './assets/luci/stickers/sticker-hamster.png'
import purple from './assets/luci/stickers/sticker-purple-creature.png'
import yellow from './assets/luci/stickers/sticker-yellow-creature.png'
import { reducedMotion } from './motion'

function CoverArt({ right = false }: { right?: boolean }) {
  return (
    <span className={`pointer-events-none absolute inset-y-0 w-[200%] ${right ? '-left-full' : 'left-0'}`} aria-hidden="true">
      <span className="cover-paper">
        <img className="stars" src={stars} alt="" />
        <span className="absolute inset-y-0 inset-x-[49.65%] bg-berry" />
      </span>
      <img className="absolute left-[8%] top-[4%] w-[39%] -rotate-13" src={cat} alt="" />
      <img className="absolute left-[68%] top-[4%] w-[22%]" src={yellow} alt="" />
      <img className="absolute left-[56%] top-[14%] w-[11%]" src={purple} alt="" />
      <img className="absolute left-[5%] top-[26%] w-[90%] -rotate-5" src={heading} alt="" />
      <img className="absolute left-[3.5%] top-[62%] w-[93%] rotate-9" src={title} alt="" />
      <span className="absolute top-[72%] left-0 w-full text-[3.45cqw] [font-family:monospace] text-[#291329]">Jan 2027 – Aug 2028</span>
      <img className="absolute -left-[1%] -bottom-[2%] w-[38%] rotate-4" src={hamster} alt="" />
      <img className="absolute -right-[3%] bottom-[2%] w-[42%] -scale-x-100" src={bee} alt="" />
    </span>
  )
}

export default function App({ photoUrl }: { photoUrl?: string }) {
  const [home, setHome] = useState(false)
  const [revisit, setRevisit] = useState(false)
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState('')
  const photo = photoUrl || preview
  const [reading, setReading] = useState(false)
  const [videoFailed, setVideoFailed] = useState(false)
  const showIntro = import.meta.env.DEV && !photo && !videoFailed
  const mediaClass = `absolute inset-0 size-full object-cover transition-[filter] duration-850 motion-reduce:transition-none ${reading ? 'blur-[2cqw]' : ''}`

  useEffect(() => {
    if (!open) return
    const delay = reducedMotion() ? 1500 : 2450
    const timer = window.setTimeout(() => setReading(true), delay)
    return () => window.clearTimeout(timer)
  }, [open])

  function close() {
    setReading(false)
    setOpen(false)
  }

  if (home) return <Scrapbook onLetter={() => { setRevisit(true); setHome(false) }} />

  return (
    <main className="stage">
      <div className="scrapbook">
        <button disabled={reading} className="absolute inset-0 size-full [perspective:200cqw] [background:linear-gradient(#76bcea,#f4e6ff_48%,#ffb3c7_73%,#b284de)]" aria-expanded={open}
          aria-label={open ? 'Close scrapbook' : 'Open In the Meantime, Luci, January 2027 to August 2028'}
          onClick={() => setOpen(!open)}>
          {showIntro && (
            <video
              className={mediaClass}
              src="/local-luci-intro.mov"
              autoPlay muted loop playsInline
              aria-hidden="true"
              onError={() => setVideoFailed(true)}
            />
          )}
          {photo && <img className={mediaClass} src={photo} alt="" />}
          <span className={`door left-0 origin-left ${open ? '-rotate-y-100' : ''}`}><CoverArt /></span>
          <span className={`door right-0 origin-right ${open ? 'rotate-y-100' : ''}`}><CoverArt right /></span>
        </button>
        {reading && <Welcome onClose={revisit ? () => setHome(true) : close} onFinish={() => setHome(true)} />}
        {!open && !showIntro && !photoUrl && (
          <label className={`absolute left-1/2 -translate-x-1/2 rounded-[2cqw] bg-shell text-[#84035e] whitespace-nowrap [font-family:monospace] focus-within:outline-2 ${photo ? 'top-[96%] p-[1cqw] text-[3cqw]' : 'top-[48%] px-[3cqw] py-[2cqw] text-[4cqw]'}`}>
            {photo ? "Change photo" : "Choose a photo"}
            <input className="absolute inset-0 w-full cursor-pointer opacity-0" type="file" accept="image/*" onChange={event => {
              const file = event.target.files?.[0]
              if (!file) return
              const reader = new FileReader()
              reader.onload = () => setPreview(String(reader.result))
              reader.readAsDataURL(file)
            }} />
          </label>
        )}
      </div>
    </main>
  )
}


