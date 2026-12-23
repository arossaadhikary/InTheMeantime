import { createReadStream, statSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

// Serve only this one file, only to the local browser, never from a production build.
export const localIntro: Plugin = {
  name: 'local-luci-intro',
  configureServer(server) {
    const file = resolve(server.config.root, '../.private/luci/l-intro.mov')
    server.middlewares.use((req, res, next) => {
      if (req.url !== '/local-luci-intro.mov') return next()
      const loopback = ['127.0.0.1', '::1', '::ffff:127.0.0.1']
      res.setHeader('Cache-Control', 'private, no-store')
      res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
      if (!loopback.includes(req.socket.remoteAddress ?? '') ||
          (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host &&
           req.headers.origin !== 'https://' + req.headers.host) ||
          (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
        res.writeHead(403).end()
        return
      }
      const info = statSync(file, { throwIfNoEntry: false })
      if (!info?.isFile() || !info.size) {
        res.writeHead(404).end()
        return
      }

      // Safari probes videos with a small byte-range request before playback.
      const size = info.size
      const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
      const start = range ? Number(range[1]) : 0
      const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1
      if (start > end) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end()
        return
      }
      res.setHeader('Content-Type', 'video/quicktime')
      res.setHeader('Accept-Ranges', 'bytes')
      res.setHeader('Content-Length', end - start + 1)
      if (range) {
        res.statusCode = 206
        res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`)
      }
      if (req.method === 'HEAD') return res.end()
      const stream = createReadStream(file, { start, end })
      res.on('close', () => stream.destroy())
      stream.on('error', () => res.destroy())
      stream.pipe(res)
    })
  },
}
