import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
// @ts-expect-error plain JS helper
import { readApiKey, generateClip, clipPath } from './scripts/tts.mjs'

// Dev-only endpoint: GET /api/tts/<n> returns the mp3 for turn n.
// It serves the pre-generated file if it exists, otherwise generates it once with ElevenLabs
// (key read on the server side) and saves it to public/audio/.
const ttsEndpoint = {
  name: 'contextgiver-tts',
  configureServer(server: any) {
    // Pitch deck with the live demo as slide 6: http://localhost:5173/pitch
    server.middlewares.use((req: any, _res: any, next: any) => {
      if (req.url === '/pitch' || req.url === '/pitch/' || req.url?.startsWith('/pitch#') || req.url?.startsWith('/pitch/?')) req.url = '/pitch/index.html'
      next()
    })
    server.middlewares.use('/api/tts', async (req: any, res: any) => {
      const index = Number(String(req.url).replace(/^\//, '')) - 1
      try {
        let buf: Buffer
        if (fs.existsSync(clipPath(index))) buf = fs.readFileSync(clipPath(index))
        else {
          const key = readApiKey()
          if (!key) { res.statusCode = 503; res.end('no ELEVENLABS_API_KEY'); return }
          buf = await generateClip(index, key)
        }
        res.setHeader('content-type', 'audio/mpeg')
        res.end(buf)
      } catch (e: any) {
        res.statusCode = 500
        res.end(String(e?.message ?? e))
      }
    })
    // Part 2b clips: /api/tts2/<line id>, from src/voice-lines.json, saved to public/audio2/
    server.middlewares.use('/api/tts2', async (req: any, res: any) => {
      const id = String(req.url).replace(/^\//, '')
      const cfg = JSON.parse(fs.readFileSync('src/voice-lines.json', 'utf8'))
      const line = cfg.lines.find((l: any) => l.id === id)
      const out = `public/audio2/${id}.mp3`
      try {
        if (!line) { res.statusCode = 404; res.end('unknown line'); return }
        if (!fs.existsSync(out)) {
          const key = readApiKey()
          if (!key) { res.statusCode = 503; res.end('no ELEVENLABS_API_KEY'); return }
          const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${cfg.voices[line.speaker].voice_id}?output_format=mp3_44100_128`, {
            method: 'POST',
            headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
            body: JSON.stringify({ text: line.text, model_id: 'eleven_multilingual_v2' }),
          })
          if (!r.ok) throw new Error(`ElevenLabs ${r.status}`)
          fs.mkdirSync('public/audio2', { recursive: true })
          fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()))
        }
        res.setHeader('content-type', 'audio/mpeg')
        res.end(fs.readFileSync(out))
      } catch (e: any) {
        res.statusCode = 500
        res.end(String(e?.message ?? e))
      }
    })
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ttsEndpoint],
})
