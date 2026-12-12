// Pre-generates every ContextGiver line as an mp3 in public/audio/, so the live demo has no TTS latency.
// Usage: npm run audio            (only missing clips)
//        npm run audio -- --force (regenerate all)
import fs from 'node:fs'
import { script, readApiKey, generateClip, clipPath } from './tts.mjs'

const apiKey = readApiKey()
if (!apiKey) {
  console.error('ELEVENLABS_API_KEY not found in the environment, dashboard/.env or ../.env')
  process.exit(1)
}
const force = process.argv.includes('--force')
for (let i = 0; i < script.turns.length; i++) {
  if (!force && fs.existsSync(clipPath(i))) { console.log(`turn ${i + 1}: exists, skipped`); continue }
  const buf = await generateClip(i, apiKey)
  console.log(`turn ${i + 1}: ${buf.length} bytes -> ${clipPath(i)}`)
}
