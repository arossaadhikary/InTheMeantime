import sample from './assets/sample-photo.jpg'

export type Memory = { id: string; src: string; caption: string; focus: string; zoom: number }
export type Albums = Partial<Record<number, Memory[]>>
const crops = [
  ['50% 50%', 1], ['5% 67%', 1.8], ['94% 53%', 1.65], ['60% 12%', 1.55], ['42% 95%', 1.45],
] as const

export function samples(month: number): Memory[] {
  return crops.map(([focus, zoom], i) => ({
    id: month + '-' + i, src: sample, caption: '', focus, zoom,
  }))
}

export function activeMonth() {
  const now = new Date()
  return Math.max(0, Math.min(19, (now.getFullYear() - 2027) * 12 + now.getMonth()))
}

export function readAlbums(): Albums {
  const albums: Albums = {}
  for (let i = 0; i <= activeMonth(); i++) {
    try {
      const captions = JSON.parse(localStorage.getItem('luci:record:' + i) || 'null')
      if (Array.isArray(captions) && captions.length === 5) {
        albums[i] = samples(i).map((photo, j) => ({ ...photo, caption: String(captions[j]) }))
      }
    } catch { /* Skip unavailable local previews. */ }
  }
  return albums
}

export function feature(albums: Albums, last?: Memory) {
  const photos = Object.values(albums).flatMap(album => album ?? [])
  const pool = photos.length ? photos : samples(0)
  const fresh = pool.filter(p => p.id !== last?.id && (p.src !== last?.src || p.focus !== last.focus))
  const choices = fresh.length ? fresh : pool
  return choices[Math.floor(Math.random() * choices.length)]
}
