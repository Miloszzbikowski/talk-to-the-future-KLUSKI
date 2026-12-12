// Shared ElevenLabs text-to-speech helper. Runs only in Node (script or Vite dev server),
// so the API key never reaches the browser.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
export const dashboardDir = path.resolve(here, '..')
export const audioDir = path.join(dashboardDir, 'public', 'audio')
export const script = JSON.parse(fs.readFileSync(path.join(dashboardDir, 'src', 'script.json'), 'utf8'))

export const MODEL_ID = 'eleven_multilingual_v2'

export function readApiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY
  for (const file of [path.join(dashboardDir, '.env'), path.join(dashboardDir, '..', '.env')]) {
    if (!fs.existsSync(file)) continue
    const m = fs.readFileSync(file, 'utf8').match(/^ELEVENLABS_API_KEY=(.+)$/m)
    if (m && m[1].trim()) return m[1].trim().replace(/^["']|["']$/g, '')
  }
  return null
}

export function clipPath(index) {
  return path.join(audioDir, `turn-${index + 1}.mp3`)
}

// Generates the adapted line of turn `index` in the speaker's voice and saves it.
export async function generateClip(index, apiKey) {
  const turn = script.turns[index]
  if (!turn) throw new Error(`No turn ${index + 1}`)
  const voiceId = script.personas[turn.speaker].voice_id
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text: turn.adapted, model_id: MODEL_ID }),
  })
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`)
  const buf = Buffer.from(await res.arrayBuffer())
  fs.mkdirSync(audioDir, { recursive: true })
  fs.writeFileSync(clipPath(index), buf)
  return buf
}
