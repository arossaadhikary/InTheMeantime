import { useEffect, useRef, useState } from 'react'
import type { Memory } from './memories'
import { reducedMotion } from './motion'

export function Photo({ photo }: { photo: Memory }) {
  return <img src={photo.src} draggable={false} alt={photo.caption || 'City skyline'}
    className="size-full object-cover" style={{ objectPosition: photo.focus, transformOrigin: photo.focus, transform: 'scale(' + photo.zoom + ')' }}/>
}

export default function PhotoDeck({ photos, compact = false }: { photos: Memory[]; compact?: boolean }) {
  const [index, setIndex] = useState(0)
  const [offset, setOffset] = useState(0)
  const [lastDirection, setLastDirection] = useState(1)
  const [leaving, setLeaving] = useState(0)
  const drag = useRef<{ id: number; x: number; time: number } | null>(null)
  const count = photos.length
  const motion = !reducedMotion()
  useEffect(() => {
    if (!leaving) return
    const handle = window.setTimeout(() => {
      setIndex(i => (i + leaving + count) % count)
      setLastDirection(leaving)
      setLeaving(0)
    }, motion ? 240 : 0)
    return () => window.clearTimeout(handle)
  }, [leaving, count, motion])

  function step(direction: number) {
    if (leaving) return
    drag.current = null
    setOffset(0)
    setLeaving(direction)
  }
  const shift = leaving ? -leaving * 135 : offset
  const progress = Math.min(1, Math.abs(shift) / 90)
  const spacing = compact ? 1.35 : 6
  const direction = leaving || (offset ? -Math.sign(offset) : lastDirection)
  return <div className="text-center">
    <div role="group" aria-label="Monthly photos" tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      onPointerDown={e => {
        if (!e.isPrimary || leaving || e.button !== 0) return
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp }
      }}
      onPointerMove={e => {
        const start = drag.current
        if (start?.id === e.pointerId) setOffset(100 * (e.clientX - start.x) / e.currentTarget.clientWidth)
      }}
      onPointerCancel={() => { drag.current = null; setOffset(0) }}
      onPointerUp={e => {
        const start = drag.current
        if (!start || start.id !== e.pointerId) return
        drag.current = null
        const dx = e.clientX - start.x
        if (Math.abs(dx) > e.currentTarget.clientWidth * .2 ||
            (Math.abs(dx) > 12 && Math.abs(dx) / Math.max(1, e.timeStamp - start.time) > .42)) {
          step(dx < 0 ? 1 : -1)
        } else setOffset(0)
      }}
      className={`relative touch-pan-y select-none cursor-grab ${compact ? 'mt-[2cqw] h-[56cqw]' : 'mt-[5cqw] h-[112cqw]'}`}>
      {photos.map((photo, i) => {
        const depth = ((i - index) * direction + count) % count
        const level = depth === 0 ? 0 : depth - progress
        const transform = depth === 0
          ? 'translateX(' + shift + '%) rotate(' + shift * .11 + 'deg)'
          : 'translateY(-' + level * spacing + 'cqw) scale(' + (1 - level * .042) + ')'
        return <div key={photo.id} aria-hidden={depth !== 0} className={`pointer-events-none absolute inset-x-0 bottom-0 origin-top overflow-hidden rounded-[7cqw] shadow-[0_1cqw_2cqw_#40102b44] outline-1 outline-[#fff8] ${offset || (depth === count - 1 && !leaving) ? 'transition-none' : 'motion-safe:transition-transform duration-240 ease-[cubic-bezier(.22,.75,.24,1)]'}`}
          style={{ top: (count - 1) * spacing + 'cqw', zIndex: count - depth, transform }}><Photo photo={photo}/></div>
      })}
    </div>
    <div className="flex items-center justify-center gap-[3cqw]">
      <button className="deck-arrow" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
      <span aria-live="polite">{index + 1} / {count}</span>
      <button className="deck-arrow" aria-label="Next photo" onClick={() => step(1)}>›</button>
    </div>
    <div className="max-h-[15cqw] overflow-auto wrap-anywhere">{photos[index].caption}</div>
  </div>
}
