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
import './App.css'

function CoverArt() {
  return (
    <span className="art" aria-hidden="true">
      <span className="paper">
        <img className="stars" src={stars} alt="" />
      </span>
      <img className="cat" src={cat} alt="" />
      <img className="yellow" src={yellow} alt="" />
      <img className="purple" src={purple} alt="" />
      <img className="heading" src={heading} alt="" />
      <img className="title" src={title} alt="" />
      <span className="dates">Jan 2027 – Aug 2028</span>
      <img className="hamster" src={hamster} alt="" />
      <img className="bee" src={bee} alt="" />
    </span>
  )
}

export default function App({ photoUrl }: { photoUrl?: string }) {
  const [open, setOpen] = useState(false)
  const [preview, setPreview] = useState('')
  const photo = photoUrl || preview
  const [reading, setReading] = useState(false)
  useEffect(() => {
    if (!open) return
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1500 : 2450
    const timer = window.setTimeout(() => setReading(true), delay)
    return () => window.clearTimeout(timer)
  }, [open])

  function close() {
    setReading(false)
    setOpen(false)
  }

  return (
    <main>
      <div className={reading ? "card reading" : "card"}>
        <button disabled={reading} className="cover" aria-expanded={open}
          aria-label={open ? 'Close scrapbook' : 'Open In the Meantime, Luci, January 2027 to August 2028'}
          onClick={() => setOpen(!open)}>
          {photo && <img className="portrait" src={photo} alt="" />}
          <span className="door left"><CoverArt /></span>
          <span className="door right"><CoverArt /></span>
        </button>
        {reading && <Welcome onClose={close} />}
        {!open && !photoUrl && (
          <label className={photo ? "picker replace" : "picker"}>
            {photo ? "Change photo" : "Choose a photo"}
            <input type="file" accept="image/*" onChange={event => {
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
