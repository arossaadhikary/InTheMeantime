import { useEffect, useState } from 'react'
import { activeMonth, samples, type Albums, type Memory } from './memories'
import PhotoDeck, { Photo } from './PhotoDeck'
import HomeLogo, { PageFooter } from './HomeLogo'
import stars from './assets/luci/backgrounds/bk-glitter.png'
import camera from './assets/luci/backgrounds/l-camera.png'
import sticker from './assets/shared/camera.png'
import add from './assets/shared/add.png'

type View = 'index' | 'collection' | 'add' | 'saved' | 'summary'
type Props = { initialView: 'index' | 'collection'; albums: Albums; onSave: (month: number, photos: Memory[]) => void; onHome: () => void }

export default function RecordScreen({ initialView, albums, onSave, onHome }: Props) {
  const [view, setView] = useState<View>(initialView)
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

  return <main className="stage">
    <div className="scrapbook bg-berry">
      <div className="page text-[5.5cqw]">
        <img src={stars} alt="" className="absolute inset-0 size-full object-cover opacity-37 pointer-events-none"/>
        <HomeLogo onHome={onHome}/>
        {title && <button className="relative text-[10cqw] border-b border-rule pb-[3cqw]"
          onClick={() => setView('index')} aria-label="Record overview">
          {!index && <span className="absolute left-0">‹</span>}📷 Record
        </button>}
        <div key={view} className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:none] z-1">
          {index && <button aria-label="Add photos" onClick={() => begin(current)}
            className="block relative w-full h-[77cqw]">
            <img src={camera} alt="" className="absolute w-[100cqw] -left-[15cqw] -top-[7cqw] pointer-events-none"/>
            <span className="absolute left-[2%] w-[65%] top-[46%] text-[4cqw]">
              <img src={add} alt="" className="w-[13cqw] mx-auto"/>Add
            </span>
          </button>}
          {(index || collection) && <>
            <div className={`flex justify-between text-[6.6cqw] ${collection ? 'my-[3cqw]' : 'mt-[6cqw] mb-[4cqw]'}`}>
              Collections
              <select aria-label="Collection year" value={year} className="bg-white/60 rounded-[3cqw]"
                onChange={e => { setYear(Number(e.target.value)); setView('index') }}>
                <option>2027</option><option>2028</option>
              </select>
            </div>
            <div key={year} className="grid grid-cols-3 gap-[3cqw] max-h-[52cqw] overflow-y-auto p-[1cqw] [scrollbar-width:thin]"
              ref={el => { if (el && year === 2027 + Math.floor(month / 12)) el.scrollTop = Math.floor((month % 12) / 3) * (el.firstElementChild?.clientHeight ?? 0) * 1.13 }}>
              {Array.from({ length: year === 2027 ? 12 : 8 }, (_, j) => {
                const i = j + (year - 2027) * 12
                const future = i > current
                const cover = albums[i]?.[0] ?? samples(i)[0]
                return <button key={i} disabled={future}
                  aria-label={new Date(year,j,1).toLocaleString('en-US',{month:'long',year:'numeric'})}
                  onClick={() => { setMonth(i); setView('collection') }}
                  className={`relative rounded-[8cqw] h-[23cqw] overflow-hidden border border-[#796673] bg-[#eee9ed] disabled:bg-[#c6bfc6] shadow-[0_.6cqw_1cqw_#36002524] ${collection && i === month ? 'outline-2 outline-berry' : ''}`}>
                  {!future && <span className="absolute inset-0 opacity-45"><Photo photo={cover}/></span>}
                  <span className="relative text-[7cqw] [text-shadow:0_0_4px_white]">{String(j + 1).padStart(2, '0')}</span>
                </button>
              })}
            </div>
          </>}
          {collection && <div className="border-t border-rule mt-[3cqw] pt-[3cqw]">
            <button className="w-full text-left" onClick={() => setView('summary')}>Best of {date} ↗</button>
            <PhotoDeck key={month} photos={monthPhotos} compact/>
            <button className="record-action" onClick={() => begin(month)}>Edit captions</button>
          </div>}
          {view === 'add' && <>
            <p>Best of {date} · {slot + 1}/5</p>
            <div className="h-[70cqw] rounded-[7cqw] overflow-hidden"><Photo photo={draft[slot]}/></div>
            <label className="block mt-[5cqw]">Mini Caption
              <textarea maxLength={160} placeholder="A little detail to remember…" value={draft[slot].caption}
                className="block w-full bg-white p-[3cqw] mt-[2cqw] h-[23cqw] rounded-[4cqw] resize-none text-[16px] [font-family:monospace]"
                onChange={e => setDraft(draft.map((p, i) => i === slot ? { ...p, caption: e.target.value } : p))}/>
            </label>
            <button className="record-action" onClick={next}>{slot === 4 ? 'Save my five' : 'Add ' + (4 - slot) + ' more'}</button>
            {slot > 0 && <button className="mt-[3cqw]" onClick={() => setSlot(slot - 1)}>‹ Previous photo</button>}
          </>}
          {view === 'saved' && <div className="text-center">
            <button onClick={() => setView('summary')} className="relative w-full h-[100cqw] mt-[8cqw]">
              <span className="absolute inset-y-[6%] inset-x-0 bg-[#b69bb67a] -rotate-13 [clip-path:polygon(50%_0,62%_37%,100%_37%,69%_60%,82%_100%,50%_75%,18%_100%,31%_60%,0_37%,38%_37%)]"/>
              <span className="absolute inset-y-[17%] inset-x-0 -rotate-10">
                <span className="text-[15cqw]">yay!</span>
                <img src={sticker} alt="" className="w-[90%] mx-auto -mt-[12cqw] -mb-[18cqw]"/>
                Best of {date}
              </span>
            </button>
            <p>{temporary ? 'Saved for this session only.' : 'You did that!! Another month in the books.'}</p>
            <button className="record-action" onClick={() => setView('summary')}>See my five →</button>
          </div>}
          {view === 'summary' && <>
            <h1 className="text-center text-[8cqw] my-[.67em]">Your {date}</h1>
            <PhotoDeck photos={monthPhotos}/>
            <button className="record-action" onClick={onHome}>Back to scrapbook</button>
          </>}
        </div>
        <PageFooter onHome={onHome}/>
      </div>
    </div>
  </main>
}
