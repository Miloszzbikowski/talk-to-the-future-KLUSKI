// Part 2b voices: clone Miłosz's and Victor's voices (once) and generate the first-person clips.
// Usage (in dashboard/):  npm run voices
//   - put the consented samples in dashboard/voice-samples/milosz.m4a and victor.m4a (gitignored, never committed)
//   - needs ELEVENLABS_API_KEY in ../.env or dashboard/.env
//   npm run voices -- --force   regenerate clips (after a text or voice change)
import fs from 'node:fs'
import path from 'node:path'
import { dashboardDir, readApiKey, MODEL_ID } from './tts.mjs'

const linesFile = path.join(dashboardDir, 'src', 'voice-lines.json')
const outDir = path.join(dashboardDir, 'public', 'audio2')
const samplesDir = path.join(dashboardDir, 'voice-samples')
const SAMPLE = { milosz: 'milosz.m4a', sifiso: 'victor.m4a' }

const key = readApiKey()
if (!key) { console.error('ELEVENLABS_API_KEY not found in the environment, dashboard/.env or ../.env'); process.exit(1) }
const force = process.argv.includes('--force')
const cfg = JSON.parse(fs.readFileSync(linesFile, 'utf8'))

for (const [person, file] of Object.entries(SAMPLE)) {
  const v = cfg.voices[person]
  const sample = path.join(samplesDir, file)
  if (v.cloned) { console.log(`${person}: cloned voice ${v.voice_id}`); continue }
  if (!fs.existsSync(sample)) { console.log(`${person}: no sample at ${sample}, keeping stock voice`); continue }
  const form = new FormData()
  form.append('name', `ContextGiver demo - ${person}`)
  form.append('description', 'Hackathon demo voice, cloned with the speaker\'s consent')
  form.append('files', new Blob([fs.readFileSync(sample)], { type: 'audio/mp4' }), file)
  const res = await fetch('https://api.elevenlabs.io/v1/voices/add', { method: 'POST', headers: { 'xi-api-key': key }, body: form })
  if (!res.ok) { console.error(`${person}: cloning failed ${res.status}: ${await res.text()}`); process.exit(1) }
  const { voice_id } = await res.json()
  cfg.voices[person] = { voice_id, cloned: true }
  fs.writeFileSync(linesFile, JSON.stringify(cfg, null, 2) + '\n')
  console.log(`${person}: cloned -> ${voice_id}`)
  // the clips of this person must be regenerated with the new voice
  for (const l of cfg.lines) if (l.speaker === person) fs.rmSync(path.join(outDir, `${l.id}.mp3`), { force: true })
}

fs.mkdirSync(outDir, { recursive: true })
for (const l of cfg.lines) {
  const out = path.join(outDir, `${l.id}.mp3`)
  if (!force && fs.existsSync(out)) { console.log(`${l.id}: exists, skipped`); continue }
  const voiceId = cfg.voices[l.speaker].voice_id
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text: l.text, model_id: MODEL_ID }),
  })
  if (!res.ok) { console.error(`${l.id}: ${res.status} ${await res.text()}`); process.exit(1) }
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()))
  console.log(`${l.id}: saved ${out}`)
}
console.log('Done. Commit src/voice-lines.json and public/audio2/*.mp3 (never the samples).')
