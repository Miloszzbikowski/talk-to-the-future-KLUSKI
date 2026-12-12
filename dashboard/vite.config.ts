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
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ttsEndpoint],
})
