import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Memory } from './memories'
import { reducedMotion } from './styles'

export function Photo({ photo }: { photo: Memory }) {
  return <img src={photo.src} draggable={false} alt={photo.caption || 'City skyline'}
    style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover',
      objectPosition: photo.focus, transformOrigin: photo.focus, transform: 'scale(' + photo.zoom + ')' }}/>
}

const arrow: CSSProperties = { background: 'transparent', color: '#830652', border: 0,
  font: '9cqw Georgia', cursor: 'pointer', width: '14cqw', height: '12cqw', lineHeight: 1 }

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
  return <div style={{ textAlign: 'center' }}>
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
      style={{ height: compact ? '56cqw' : '112cqw', position: 'relative', touchAction: 'pan-y',
        userSelect: 'none', cursor: 'grab', marginTop: compact ? '2cqw' : '5cqw' }}>
      {photos.map((photo, i) => {
        const depth = ((i - index) * direction + count) % count
        const level = depth === 0 ? 0 : depth - progress
        const transform = depth === 0
          ? 'translateX(' + shift + '%) rotate(' + shift * .11 + 'deg)'
          : 'translateY(-' + level * spacing + 'cqw) scale(' + (1 - level * .042) + ')'
        return <div key={photo.id} aria-hidden={depth !== 0} style={{
          position: 'absolute', inset: (count - 1) * spacing + 'cqw 0 0', zIndex: count - depth,
          transformOrigin: 'top center', transform, borderRadius: '7cqw', overflow: 'hidden',
          boxShadow: '0 1cqw 2cqw #40102b44', outline: '1px solid #fff8', pointerEvents: 'none',
          transition: !motion || offset || (depth === count - 1 && !leaving) ? 'none' : 'transform 240ms cubic-bezier(.22,.75,.24,1)',
        }}><Photo photo={photo}/></div>
      })}
    </div>
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '3cqw' }}>
      <button style={arrow} aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
      <span aria-live="polite">{index + 1} / {count}</span>
      <button style={arrow} aria-label="Next photo" onClick={() => step(1)}>›</button>
    </div>
    <div style={{ overflowWrap: 'anywhere', maxHeight: '15cqw', overflow: 'auto' }}>{photos[index].caption}</div>
  </div>
}
