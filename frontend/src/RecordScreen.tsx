import { useEffect, useState, type CSSProperties } from 'react'
import { styles } from './styles'
import { activeMonth, samples, type Albums, type Memory } from './memories'
import PhotoDeck, { Photo } from './PhotoDeck'
import logo from './assets/luci/lettering/l-logo-full.png'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import name from './assets/luci/lettering/l-name.png'
import camera from './assets/luci/backgrounds/l-camera.png'
import sticker from './assets/shared/camera.png'
import add from './assets/shared/add.png'
import home from './assets/shared/home.png'

const plain: CSSProperties = { background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }
const action: CSSProperties = { ...plain, width: '100%', background: '#a3007a', color: 'white', borderRadius: '5cqw',
  border: '1px solid #420135', padding: '4cqw 0', marginTop: '4cqw' }
const border = '1px solid #957887'
type View = 'index' | 'collection' | 'add' | 'saved' | 'summary'
type Props = { albums: Albums; onSave: (month: number, photos: Memory[]) => void; onHome: () => void }

export default function RecordScreen({ albums, onSave, onHome }: Props) {
  const [view, setView] = useState<View>('index')
  const [current, setCurrent] = useState(activeMonth)
  const [month, setMonth] = useState(current)
  const [draft, setDraft] = useState<Memory[]>([])
  const [slot, setSlot] = useState(0)
  const [year, setYear] = useState(current < 12 ? 2027 : 2028)
  const [temporary, setTemporary] = useState(false)
  const date = new Date(2027, month, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' })
  const monthPhotos = albums[month] ?? samples(month)
  const index = view === 'index'
  const collection = view === 'collection'
  const title = view !== 'saved' && view !== 'summary'
  useEffect(() => {
    const update = () => setCurrent(activeMonth())
    const timer = window.setInterval(update, 30000)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  function begin(i: number) {
    setMonth(i)
    setDraft(albums[i] ?? samples(i))
    setSlot(0)
    setView('add')
  }

  function next() {
    if (slot < 4) return setSlot(slot + 1)
    try {
      localStorage.setItem('luci:record:' + month, JSON.stringify(draft.map(p => p.caption)))
      setTemporary(false)
    } catch { setTemporary(true) }
    onSave(month, draft)
    setView('saved')
  }

  return <main style={styles.main}>
    <div style={{ ...styles.card, background: '#a3007a' }}>
      <div style={{ position: 'absolute', inset: '3cqw', background: '#ffdef6', padding: '0 6cqw',
        display: 'flex', flexDirection: 'column', color: '#21101c', font: '5.5cqw/1.2 "Courier New", monospace' }}>
        <img src={stars} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', opacity: .37, pointerEvents: 'none' }}/>
        <img src={logo} alt="In the Meantime" style={{ width: '44cqw', margin: '3cqw auto 2cqw' }}/>
        {title && <button style={{ ...plain, position: 'relative', fontSize: '10cqw', borderBottom: border, paddingBottom: '3cqw' }}
          onClick={() => setView('index')} aria-label="Record overview">
          {!index && <span style={{ position: 'absolute', left: 0 }}>‹</span>}📷 Record
        </button>}
        <div key={view} style={{ flex: 1, minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', zIndex: 1 }}>
          {index && <button aria-label="Add photos" onClick={() => begin(current)}
            style={{ ...plain, display: 'block', position: 'relative', width: '100%', height: '77cqw' }}>
            <img src={camera} alt="" style={{ position: 'absolute', width: '100cqw', left: '-15cqw', top: '-7cqw', pointerEvents: 'none' }}/>
            <span style={{ position: 'absolute', left: '2%', width: '65%', top: '46%', fontSize: '4cqw' }}>
              <img src={add} alt="" style={{ display: 'block', width: '13cqw', margin: 'auto' }}/>Add
            </span>
          </button>}
          {(index || collection) && <>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '6.6cqw', margin: collection ? '3cqw 0' : '6cqw 0 4cqw' }}>
              Collections
              <select aria-label="Collection year" value={year} style={{ ...plain, background: '#fff9', borderRadius: '3cqw' }}
                onChange={e => { setYear(Number(e.target.value)); setView('index') }}>
                <option>2027</option><option>2028</option>
              </select>
            </div>
            <div key={year} style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '3cqw',
              maxHeight: '50cqw', overflowY: 'auto', padding: '1cqw', scrollbarWidth: 'thin' }}
              ref={el => { if (el && year === 2027 + Math.floor(month / 12)) el.scrollTop = Math.floor((month % 12) / 3) * (el.firstElementChild?.clientHeight ?? 0) * 1.13 }}>
              {Array.from({ length: year === 2027 ? 12 : 8 }, (_, j) => {
                const i = j + (year - 2027) * 12
                const future = i > current
                const cover = albums[i]?.[0] ?? samples(i)[0]
                return <button key={i} disabled={future}
                  aria-label={new Date(year,j,1).toLocaleString('en-US',{month:'long',year:'numeric'})}
                  onClick={() => { setMonth(i); setView('collection') }}
                  style={{ ...plain, position: 'relative', borderRadius: '8cqw', height: '23cqw', overflow: 'hidden',
                    background: future ? '#c6bfc6' : '#eee9ed', border: '1px solid #796673',
                    cursor: future ? 'default' : 'pointer', boxShadow: '0 .6cqw 1cqw #36002524',
                    outline: collection && i === month ? '2px solid #a3007a' : undefined }}>
                  {!future && <span style={{ position: 'absolute', inset: 0, opacity: .45 }}><Photo photo={cover}/></span>}
                  <span style={{ position: 'relative', fontSize: '7cqw', textShadow: '0 0 4px white' }}>{String(j + 1).padStart(2, '0')}</span>
                </button>
              })}
            </div>
          </>}
          {collection && <div style={{ borderTop: border, marginTop: '3cqw', paddingTop: '3cqw' }}>
            <button style={{ ...plain, width: '100%', textAlign: 'left' }} onClick={() => setView('summary')}>Best of {date} ↗</button>
            <PhotoDeck key={month} photos={monthPhotos} compact/>
            <button style={action} onClick={() => begin(month)}>Edit captions</button>
          </div>}
          {view === 'add' && <>
            <p>Best of {date} · {slot + 1}/5</p>
            <div style={{ height: '70cqw', borderRadius: '7cqw', overflow: 'hidden' }}><Photo photo={draft[slot]}/></div>
            <label style={{ display: 'block', marginTop: '5cqw' }}>Mini Caption
              <textarea maxLength={160} placeholder="A little detail to remember…" value={draft[slot].caption}
                style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: '3cqw', marginTop: '2cqw',
                  height: '23cqw', borderRadius: '4cqw', border: 0, resize: 'none', font: '16px monospace' }}
                onChange={e => setDraft(draft.map((p, i) => i === slot ? { ...p, caption: e.target.value } : p))}/>
            </label>
            <button style={action} onClick={next}>{slot === 4 ? 'Save my five' : 'Add ' + (4 - slot) + ' more'}</button>
            {slot > 0 && <button style={{ ...plain, marginTop: '3cqw' }} onClick={() => setSlot(slot - 1)}>‹ Previous photo</button>}
          </>}
          {view === 'saved' && <div style={{ textAlign: 'center' }}>
            <button onClick={() => setView('summary')} style={{ ...plain, position: 'relative', width: '100%', height: '100cqw', marginTop: '8cqw' }}>
              <span style={{ position: 'absolute', inset: '6% 0', background: '#b69bb67a', transform: 'rotate(-13deg)',
                clipPath: 'polygon(50% 0,62% 37%,100% 37%,69% 60%,82% 100%,50% 75%,18% 100%,31% 60%,0 37%,38% 37%)' }}/>
              <span style={{ position: 'absolute', inset: '17% 0', transform: 'rotate(-10deg)' }}>
                <span style={{ fontSize: '15cqw' }}>yay!</span>
                <img src={sticker} alt="" style={{ width: '90%', display: 'block', margin: '-12cqw auto -18cqw' }}/>
                Best of {date}
              </span>
            </button>
            <p>{temporary ? 'Saved for this session only.' : 'You did that!! Another month in the books.'}</p>
            <button style={action} onClick={() => setView('summary')}>See my five →</button>
          </div>}
          {view === 'summary' && <>
            <h1 style={{ textAlign: 'center', fontSize: '8cqw', fontWeight: 400 }}>Your {date}</h1>
            <PhotoDeck photos={monthPhotos}/>
            <button style={action} onClick={onHome}>Back to scrapbook</button>
          </>}
        </div>
        <footer style={{ position: 'relative', height: '14cqw', borderTop: border }}>
          <img src={name} alt="Luci" style={{ width: '27cqw', position: 'absolute', top: '1cqw' }}/>
          <button aria-label="Home" onClick={onHome} style={{ ...plain, position: 'absolute', right: '-3cqw', width: '17cqw', height: '100%' }}>
            <img alt="" src={home} style={{ position: 'absolute', width: '130%', left: '-4%', top: '3%' }}/>
          </button>
        </footer>
      </div>
    </div>
  </main>
}
