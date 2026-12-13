import { createServer } from 'node:http'
import { site } from './site.mjs'
const port = Number(process.env.PORT || 4173)
createServer(async (req, res) => {
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404).end()
    return
  }
  try {
    const html = await site()
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(html)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end('Build error. Check the terminal.')
  }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port))
