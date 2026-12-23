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
import { styles, reducedMotion } from './styles'

function CoverArt({ right = false }: { right?: boolean }) {
  return (
    <span style={{ ...styles.art, left: right ? '-100%' : 0 }} aria-hidden="true">
      <span style={styles.paper}>
        <img style={styles.stars} src={stars} alt="" />
        <span style={styles.fold} />
      </span>
      <img style={styles.cat} src={cat} alt="" />
      <img style={styles.yellow} src={yellow} alt="" />
      <img style={styles.purple} src={purple} alt="" />
      <img style={styles.heading} src={heading} alt="" />
      <img style={styles.title} src={title} alt="" />
      <span style={styles.dates}>Jan 2027 – Aug 2028</span>
      <img style={styles.hamster} src={hamster} alt="" />
      <img style={styles.bee} src={bee} alt="" />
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
  const mediaStyle = {
    ...styles.portrait,
    filter: reading ? 'blur(2cqw)' : 'none',
    transition: reducedMotion() ? 'none' : styles.portrait.transition,
  }

  useEffect(() => {
    if (!open) return
    const delay = reducedMotion() ? 1500 : 2450
    const timer = window.setTimeout(() => setReading(true), delay)
    return () => window.clearTimeout(timer)
  }, [open])

  function door(side: 'left' | 'right') {
    const angle = side === 'left' ? -100 : 100
    return {
      ...styles.door,
      ...styles[side],
      transform: open ? `rotateY(${angle}deg)` : 'none',
      transition: reducedMotion() ? 'none' : styles.door.transition,
    }
  }

  function close() {
    setReading(false)
    setOpen(false)
  }

  if (home) return <Scrapbook onLetter={() => { setRevisit(true); setHome(false) }} />

  return (
    <main style={styles.main}>
      <div style={styles.card}>
        <button disabled={reading} style={styles.cover} aria-expanded={open}
          aria-label={open ? 'Close scrapbook' : 'Open In the Meantime, Luci, January 2027 to August 2028'}
          onClick={() => setOpen(!open)}>
          {showIntro && (
            <video
              style={mediaStyle}
              src="/local-luci-intro.mov"
              autoPlay muted loop playsInline
              aria-hidden="true"
              onError={() => setVideoFailed(true)}
            />
          )}
          {photo && <img style={mediaStyle} src={photo} alt="" />}
          <span style={door('left')}><CoverArt /></span>
          <span style={door('right')}><CoverArt right /></span>
        </button>
        {reading && <Welcome onClose={revisit ? () => setHome(true) : close} onFinish={() => setHome(true)} />}
        {!open && !showIntro && !photoUrl && (
          <label style={{ ...styles.picker, ...(photo && styles.replace) }}
            onFocus={e => e.currentTarget.style.outline = '2px solid #84035e'}
            onBlur={e => e.currentTarget.style.outline = ''}>
            {photo ? "Change photo" : "Choose a photo"}
            <input style={styles.input} type="file" accept="image/*" onChange={event => {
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

