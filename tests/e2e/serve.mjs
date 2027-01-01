// Static server for e2e runs that mirrors the Vercel setup: dist/ output, vercel.json headers,
// trailing-slash folders and the 404 page. Usage: node tests/e2e/serve.mjs [port]
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'

const root = resolve('dist')
const port = Number(process.argv[2] || 4321)
const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml', '.txt': 'text/plain',
  '.webm': 'audio/webm', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg',
}

function headersFor(path) {
  const out = {}
  for (const rule of config.headers ?? []) {
    const re = new RegExp(`^${rule.source.replace('(.*)', '.*')}$`)
    if (re.test(path)) for (const h of rule.headers) out[h.key] = h.value
  }
  return out
}

export function startServer(p = port) {
  return new Promise((done) => {
    const server = createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
      let file = join(root, path)
      if (!file.startsWith(root)) {
        res.writeHead(400).end()
        return
      }
      if (existsSync(file) && statSync(file).isDirectory()) {
        if (!path.endsWith('/')) {
          res.writeHead(308, { Location: `${path}/` }).end()
          return
        }
        file = join(file, 'index.html')
      }
      const headers = headersFor(path)
      if (!existsSync(file)) {
        res.writeHead(404, { ...headers, 'Content-Type': types['.html'] })
        res.end(readFileSync(join(root, '404.html')))
        return
      }
      res.writeHead(200, { ...headers, 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
      createReadStream(file).pipe(res)
    })
    server.listen(p, '127.0.0.1', () => done(server))
  })
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await startServer()
  console.log(`serving dist on http://127.0.0.1:${port}`)
}
