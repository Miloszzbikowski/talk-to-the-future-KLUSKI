import { useCallback, useEffect, useRef, useState } from 'react'
import { STEPS, PEOPLE, HANDSHAKE, OWNER_CONTEXT, type Mode, type PersonId, type Packet, type PacketType } from './meetScript'
import voiceLines from './voice-lines.json'
import { shouldFire, match } from './matcher'
import { useSplitCamera } from './camera'
import { Icon } from './icons'

const params = new URLSearchParams(location.search)
// Product name shown on screen (the pitch deck embeds the demo with ?brand=Common%20Ground).
const BRAND = params.get('brand') ?? 'ContextGiver'
// Embedded as a slide in the pitch deck (/pitch/): keys that leave the demo go to the deck.
const EMBEDDED = window.parent !== window
const toDeck = (dir: 'next' | 'prev') => window.parent.postMessage({ cg: 'nav', dir }, location.origin)
const LANG = params.get('lang') ?? 'en-US'
const PACKET_MS = Number(params.get('ms') ?? 420) // time between agent-to-agent messages
const LEFT: PersonId = 'milosz'
const RIGHT: PersonId = 'sifiso'
const other = (p: PersonId): PersonId => (p === 'milosz' ? 'sifiso' : 'milosz')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SR: any = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition

type StepState = 'listening' | 'processing' | 'delivering' | 'done'
type Delivered = { kind: 'text' | 'voice'; text: string; key: string }

export default function MeetApp() {
  const [step, setStep] = useState(0)
  const [state, setState] = useState<StepState>('listening')
  const [mode, setMode] = useState<Mode>('off')
  const [captions, setCaptions] = useState<Record<PersonId, string>>({ milosz: '', sifiso: '' })
  const [thinking, setThinking] = useState<Record<PersonId, { lines: string[]; shown: number }>>({
    milosz: { lines: [], shown: 0 }, sifiso: { lines: [], shown: 0 },
  })
  const [packets, setPackets] = useState<(Packet & { key: string })[]>([])
  const [stage, setStage] = useState<Stage>('idle')
  const [showArch, setShowArch] = useState(false)
  const [delivered, setDelivered] = useState<Record<PersonId, Delivered | null>>({ milosz: null, sifiso: null })
  const [hearing, setHearing] = useState<PersonId | null>(null)
  const [heard, setHeard] = useState('')
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(!params.has('nocam'))
  const [debug, setDebug] = useState(params.has('debug'))
  const [micError, setMicError] = useState<string | null>(null)
  const [joined, setJoined] = useState(false)
  const cam = useSplitCamera(camOn)

  const stepRef = useRef(0)
  stepRef.current = step
  const modeRef = useRef<Mode>('off')
  modeRef.current = mode
  const firedRef = useRef(false)
  const wantListening = useRef(false)
  const recRef = useRef<any>(null)
  const timers = useRef<number[]>([])
  const clips = useRef<Record<string, HTMLAudioElement>>({})

  // ---------- audio clips (Part 2b) ----------
  useEffect(() => {
    for (const l of voiceLines.lines) {
      ;(async () => {
        for (const url of [`/audio2/${l.id}.mp3`, `/api/tts2/${l.id}`]) {
          try {
            const res = await fetch(url)
            if (!res.ok || !(res.headers.get('content-type') ?? '').includes('audio')) continue
            const a = new Audio(URL.createObjectURL(await res.blob()))
            a.preload = 'auto'
            clips.current[l.id] = a
            return
          } catch { /* next */ }
        }
      })()
    }
  }, [])

  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }

  const stopAudio = useCallback(() => {
    Object.values(clips.current).forEach((a) => { a.onended = null; a.pause() })
    speechSynthesis.cancel()
    setHearing(null)
  }, [])

  const playVoice = useCallback((id: string, text: string, to: PersonId, done: () => void) => {
    setHearing(to)
    let finished = false
    const finish = () => { if (!finished) { finished = true; setHearing(null); done() } }
    const a = clips.current[id]
    if (a) { a.currentTime = 0; a.onended = finish; a.play().catch(finish); return }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-GB'
    u.onend = finish
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
    later(1500 + text.length * 75, finish)
  }, [])

  // ---------- speech recognition ----------
  const stopListening = useCallback(() => {
    wantListening.current = false
    try { recRef.current?.abort() } catch { /* ignore */ }
  }, [])

  const startListening = useCallback((lang: string) => {
    if (!SR) { setMicError('Speech recognition needs Chrome or Edge. Use Space to advance.'); return }
    const rec = recRef.current
    wantListening.current = true
    setHeard('')
    if (rec.lang !== lang) { try { rec.abort() } catch { /* */ } rec.lang = lang }
    try { rec.start() } catch { /* restarts in onend */ }
  }, [])

  const goTo = useCallback((i: number, opts: { keepScreen?: boolean } = {}) => {
    clearTimers()
    stopAudio()
    firedRef.current = false
    if (i >= STEPS.length) { setStep(STEPS.length - 1); setState('done'); stopListening(); return }
    const s = STEPS[i]
    setStep(i)
    setState('listening')
    if (s.modeOnStart) setMode(s.modeOnStart)
    if (!opts.keepScreen) {
      setThinking((t) => ({ ...t, [s.speaker]: { lines: [], shown: 0 } }))
    }
    if (micOn) startListening(s.lang ?? LANG)
  }, [micOn, startListening, stopAudio, stopListening])

  const fire = useCallback(() => {
    if (firedRef.current) return
    firedRef.current = true
    const i = stepRef.current
    const s = STEPS[i]
    stopListening()
    setCaptions((c) => ({ ...c, [s.speaker]: s.said }))
    const agentsOn = modeRef.current !== 'off' || !!s.modeOnStart
    if (s.modeAfter) {
      setMode(s.modeAfter)
    }
    if (!agentsOn || (!s.output && !s.thinking)) { goTo(i + 1); return }

    setState('processing')
    const pk = s.packets ?? []
    const total = Math.max(2, pk.length) * PACKET_MS
    // speaker's agent thinks
    const lines = s.thinking ?? []
    setThinking((t) => ({ ...t, [s.speaker]: { lines, shown: 0 } }))
    setStage('envelope')
    lines.forEach((_, k) => later(Math.floor(((k + 1) * total * 0.7) / lines.length), () => setThinking((t) => ({ ...t, [s.speaker]: { lines, shown: k + 1 } }))))
    // agents exchange: envelope, clarification loop, verification
    pk.forEach((p, k) => later(120 + k * PACKET_MS, () => {
      setStage(STAGE_OF[p.type])
      setPackets((ps) => [...ps.slice(-9), { ...p, key: `${s.id}-${k}` }])
    }))
    if (!s.output) { later(total * 0.6, () => goTo(i + 1, { keepScreen: true })); return }
    const out = s.output
    later(120 + total + 150, () => {
      setState('delivering')
      setStage('deliver')
      setDelivered((d) => ({ ...d, [out.to]: { kind: out.kind, text: out.text, key: s.id } }))
      if (out.kind === 'voice') playVoice(s.id, out.text, out.to, () => goTo(i + 1, { keepScreen: true }))
      else later(400, () => goTo(i + 1, { keepScreen: true }))
    })
  }, [goTo, playVoice, stopListening])
  const skipTo = useCallback((j: number) => {
    let m: Mode = modeRef.current
    for (let k = stepRef.current; k < j; k++) {
      if (STEPS[k].modeOnStart) m = STEPS[k].modeOnStart!
      if (STEPS[k].modeAfter) m = STEPS[k].modeAfter!
    }
    if (STEPS[j].modeOnStart) m = STEPS[j].modeOnStart!
    modeRef.current = m
    setMode(m)
    stepRef.current = j
    setStep(j)
  }, [])
  const skipToRef = useRef(skipTo)
  skipToRef.current = skipTo
  // Turning ContextGiver on by hand during Part 1 jumps to Part 2a.
  const turnOn = useCallback((m: Mode) => {
    setMode(m)
    if (m !== 'off' && STEPS[stepRef.current].part === '1') {
      const first = STEPS.findIndex((x) => x.part !== '1')
      goTo(first)
    }
  }, [goTo])
  const fireRef = useRef(fire)
  fireRef.current = fire

  useEffect(() => {
    if (!SR) return
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = LANG
    rec.maxAlternatives = 3
    let silenceTimer = 0
    const evaluate = (variants: string[], isFinal: boolean) => {
      if (!wantListening.current || firedRef.current) return
      // Candidates: the expected line and the next two in the same language.
      const i = stepRef.current
      const lang = STEPS[i].lang ?? LANG
      const cands: number[] = []
      for (let j = i; j < Math.min(STEPS.length, i + 3); j++) if ((STEPS[j].lang ?? LANG) === lang && STEPS[j].part === STEPS[i].part) cands.push(j)
      const score = (j: number) => Math.max(...variants.map((v) => match(v, STEPS[j].match ?? STEPS[j].said, STEPS[j].said).score))
      // The caption belongs to the expected speaker unless another line clearly fits better.
      let owner = i
      const base = score(i)
      for (const j of cands) if (j !== i && score(j) >= base + 0.3) { owner = j; break }
      setCaptions((c) => ({ ...c, [STEPS[owner].speaker]: variants[0] }))
      let firing = cands.find((j) => variants.some((v) => shouldFire(v, STEPS[j].match ?? STEPS[j].said, isFinal, STEPS[j].said)))
      // Lines like the Polish one fire on any sentence once the speaker pauses.
      if (firing === undefined && STEPS[i].anySpeech && isFinal && (variants[0] ?? '').trim().split(/\s+/).length >= 2) firing = i
      if (firing === undefined) return
      if (firing !== i) skipToRef.current(firing)
      fireRef.current()
    }
    // Safety net for anySpeech lines: the browser heard speech end, even if it produced no words.
    let speechStep = -1
    rec.onspeechstart = () => { speechStep = stepRef.current }
    rec.onspeechend = () => {
      const i = stepRef.current
      if (speechStep !== i || !STEPS[i].anySpeech) return
      window.setTimeout(() => { if (stepRef.current === i && wantListening.current && !firedRef.current) fireRef.current() }, 500)
    }
    rec.onresult = (e: any) => {
      let prefix = ''
      const n = e.results.length
      for (let r = 0; r < n - 1; r++) prefix += ' ' + e.results[r][0].transcript
      const last = e.results[n - 1]
      const variants: string[] = []
      for (let k = 0; k < (last.length ?? 1); k++) if (last[k]) variants.push((prefix + ' ' + last[k].transcript).trim())
      setHeard(variants[0] ?? '')
      evaluate(variants, last.isFinal)
      // Treat 0.7 s without new words as the end of the sentence, even if the browser has not finalised it yet.
      window.clearTimeout(silenceTimer)
      const at = stepRef.current
      silenceTimer = window.setTimeout(() => { if (stepRef.current === at) evaluate(variants, true) }, 700)
    }
    let disposed = false
    const alive = () => !disposed && recRef.current === rec && wantListening.current
    rec.onstart = () => setMicError(null)
    rec.onerror = (e: any) => {
      console.warn('speech recognition error', e.error)
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') setMicError('Microphone blocked: click the lock icon in the address bar, allow the microphone, reload. Space still advances.')
      else if (e.error === 'network') setMicError('Speech recognition has no internet connection. Space still advances.')
      else if (e.error === 'audio-capture') setMicError('No microphone found. Check the input device in Windows sound settings.')
    }
    rec.onend = () => { if (alive()) setTimeout(() => { if (alive()) try { rec.start() } catch { /* */ } }, 30) }
    recRef.current = rec
    return () => { disposed = true; wantListening.current = false; rec.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Switching ContextGiver on: each agent loads its owner's context, then the agents shake hands.
  const prevMode = useRef<Mode>('off')
  useEffect(() => {
    const was = prevMode.current
    prevMode.current = mode
    if (was !== 'off' || mode === 'off') return
    setStage('context')
    for (const id of ['milosz', 'sifiso'] as PersonId[]) {
      const lines = OWNER_CONTEXT[id]
      setThinking((t) => ({ ...t, [id]: { lines, shown: 0 } }))
      lines.forEach((_, k) => window.setTimeout(() => setThinking((t) => ({ ...t, [id]: { lines, shown: k + 1 } })), 250 + k * 220))
    }
    HANDSHAKE.forEach((p, k) => window.setTimeout(() => {
      setStage(STAGE_OF[p.type])
      setPackets((ps) => [...ps.slice(-9), { ...p, key: `hs-${k}-${Date.now()}` }])
    }, 900 + k * 380))
  }, [mode])

  const reset = useCallback(() => {
    setMode('off')
    setCaptions({ milosz: '', sifiso: '' })
    setPackets([])
    setStage('idle')
    setDelivered({ milosz: null, sifiso: null })
    setThinking({ milosz: { lines: [], shown: 0 }, sifiso: { lines: [], shown: 0 } })
    goTo(0)
  }, [goTo])

  // A click is needed first: browsers only allow microphone recognition and audio playback after a user gesture.
  const join = useCallback(() => {
    setJoined(true)
    const a = new Audio()
    a.play().catch(() => { /* just unlocking audio */ })
    goTo(0)
  }, [goTo])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isNext = ['Space', 'ArrowRight', 'PageDown', 'Enter'].includes(e.code)
      const isBack = ['ArrowLeft', 'PageUp'].includes(e.code)
      if (EMBEDDED && (isNext || isBack)) {
        // Shift+arrow always changes slide; plain next/back leaves the demo at its ends.
        const leave = e.shiftKey || (isNext && joined && state === 'done') || (isBack && (!joined || (step === 0 && state === 'listening')))
        if (leave) { e.preventDefault(); toDeck(isNext ? 'next' : 'prev'); return }
      }
      if (!joined) { if (isNext) { e.preventDefault(); join() } return }
      if (isNext) {
        e.preventDefault()
        if (state === 'listening') fire()
        else if (state !== 'done') goTo(step + 1, { keepScreen: true })
      } else if (isBack) goTo(Math.max(0, step - (state === 'listening' ? 1 : 0)))
      else if (e.key === 'r' || e.key === 'R') reset()
      else if (e.key === 'a' || e.key === 'A') setShowArch((v) => !v)
      else if (e.key === 'f' || e.key === 'F') cam.recenter()
      else if (e.key === 'd' || e.key === 'D') setDebug((d) => !d)
      else if (e.key === 'c' || e.key === 'C') setCamOn((c) => !c)
      else if (e.key === 't' || e.key === 'T') turnOn(mode === 'off' ? 'text' : mode === 'text' ? 'voice' : 'off')
      else if (e.key === 'm' || e.key === 'M') setMicOn((on) => { if (on) stopListening(); else startListening(STEPS[step].lang ?? LANG); return !on })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [joined, join, state, step, mode, fire, goTo, reset, startListening, stopListening, turnOn])

  const on = mode !== 'off'
  const s = STEPS[step]
  const speaking = state === 'listening' ? s.speaker : null

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#202124] text-white">
      <div className="flex items-center gap-3 px-6 pt-4 text-sm text-slate-300">
        <span className="font-medium">Incident sync</span>
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        <div className="ml-auto">
          {on && (
            <span className="rounded-full bg-gradient-to-r from-emerald-400/20 to-sky-400/20 px-3 py-1 text-xs text-emerald-200 ring-1 ring-emerald-400/30">
              {BRAND} on · {mode === 'text' ? 'context messages' : 'voice, first person'} · AI-assisted, voices AI-generated
            </span>
          )}
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 gap-3 p-4 transition-all duration-700 ${on ? 'grid-cols-[1fr_430px_1fr]' : 'grid-cols-[1fr_0px_1fr]'}`}>
        <Tile id={LEFT} canvas={cam.left} camOn={camOn && cam.status === 'on'} speaking={speaking === LEFT}
          caption={captions[LEFT]} agentsOn={on} thinking={thinking[LEFT]} delivered={delivered[LEFT]}
          hearing={hearing === LEFT} processing={state === 'processing' && s.speaker === LEFT} mode={mode} />
        <Exchange on={on} packets={packets} busy={state === 'processing'} stage={stage} />
        <Tile id={RIGHT} canvas={cam.right} camOn={camOn && cam.status === 'on'} speaking={speaking === RIGHT}
          caption={captions[RIGHT]} agentsOn={on} thinking={thinking[RIGHT]} delivered={delivered[RIGHT]}
          hearing={hearing === RIGHT} processing={state === 'processing' && s.speaker === RIGHT} mode={mode} />
      </div>

      <ControlBar mode={mode} micOn={micOn} camOn={camOn}
        onToggle={() => turnOn(mode === 'off' ? 'text' : 'off')}
        onMode={turnOn} onMic={() => setMicOn((v) => !v)} onCam={() => setCamOn((v) => !v)} />

      {!joined && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-[#202124]/95">
          <div className="text-3xl font-light">Ready to join?</div>
          <div className="text-sm text-slate-400">Incident sync · Miłosz and Sifiso</div>
          <button onClick={join} className="rounded-full bg-sky-500 px-8 py-3 text-lg font-medium text-slate-950 transition hover:scale-105">Join now</button>
          <div className="text-xs text-slate-500">Allow the camera and microphone when Chrome asks.</div>
        </div>
      )}
      {showArch && <Architecture onClose={() => setShowArch(false)} />}
      {debug && (
        <div className="absolute bottom-24 left-4 max-w-xl rounded bg-black/80 p-3 font-mono text-xs text-slate-300">
          <div>step {step + 1}/{STEPS.length} [{s.part}] {state} · lang {s.lang ?? LANG} · cam {cam.status} faces {cam.faces}</div>
          <div>expect: {s.said}</div>
          <div>heard: {heard || '…'}</div>
          {micError && <div className="text-rose-400">{micError}</div>}
          <div className="text-slate-500">Space/→ next · ← back · T {BRAND} mode · F re-centre camera · A architecture · M mic · C camera · R reset · D debug</div>
        </div>
      )}
      {joined && !debug && (
        <div className="absolute bottom-6 left-6 flex max-w-sm items-center gap-2 truncate text-xs text-slate-500">
          <span className={`h-2 w-2 shrink-0 rounded-full ${state === 'listening' && micOn ? 'animate-pulse bg-rose-500' : 'bg-slate-600'}`} />
          <span className="truncate">{heard || (state === 'listening' ? 'listening…' : '')}</span>
        </div>
      )}
      {!debug && micError && <div className="absolute bottom-24 left-4 rounded bg-rose-900/80 px-3 py-2 text-xs">{micError}</div>}
    </div>
  )
}

// "Culture: …", "Personal: …", "Wants: …" get a bold label.
function Line({ text }: { text: string }) {
  const m = text.match(/^(Culture|Personal|Wants):\s*(.*)$/)
  if (!m) return <>{text}</>
  return <><b className="font-semibold text-white">{m[1]}:</b> {m[2]}</>
}

function Tile(props: {
  id: PersonId
  canvas: React.RefObject<HTMLCanvasElement | null>
  camOn: boolean
  speaking: boolean
  caption: string
  agentsOn: boolean
  thinking: { lines: string[]; shown: number }
  delivered: Delivered | null
  hearing: boolean
  processing: boolean
  mode: Mode
}) {
  const p = PEOPLE[props.id]
  const accent = props.id === 'milosz' ? 'from-sky-400 to-indigo-500' : 'from-amber-400 to-orange-500'
  return (
    <div className={`relative min-h-0 overflow-hidden rounded-2xl bg-[#3c4043] transition-all duration-300 ${props.speaking ? 'ring-4 ring-sky-400/80' : ''} ${props.hearing ? 'ring-4 ring-emerald-400/80 animate-[glow_1.4s_ease-in-out_infinite]' : ''}`}>
      <canvas ref={props.canvas} className={`absolute inset-0 h-full w-full ${props.camOn ? '' : 'invisible'}`} />
      {!props.camOn && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br ${accent} text-6xl font-semibold`}>{p.name[0]}</div>
        </div>
      )}
      <div className="absolute left-4 top-4 rounded-md bg-black/50 px-2 py-1 text-sm font-medium">{p.name}</div>
      {props.speaking && <div className="absolute right-4 top-4 flex gap-1">{[0, 1, 2].map((k) => <span key={k} className="h-4 w-1 animate-pulse rounded bg-sky-300" style={{ animationDelay: `${k * 120}ms` }} />)}</div>}

      {/* agent */}
      {props.agentsOn && (
        <div className="absolute right-4 top-14 w-72 animate-[agentin_.6s_cubic-bezier(.2,.9,.3,1.15)] rounded-xl border border-white/10 bg-black/60 p-3 text-xs backdrop-blur">
          <div className="flex items-center gap-2">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${accent} text-white`}><Icon name="sparkle" className="h-3.5 w-3.5" /></span>
            <span className="font-semibold">{p.agentName}</span>
            {props.processing && <span className="ml-auto h-3 w-3 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" />}
          </div>
          <ul className="mt-2 space-y-1 text-slate-200">
            {props.thinking.lines.length === 0 && <li className="text-slate-500">Listening · knows {p.name}'s context</li>}
            {props.thinking.lines.slice(0, props.thinking.shown).map((l, k) => (
              <li key={k} className="animate-[fadein_.25s_ease]"><span className="text-emerald-300">✓</span> <Line text={l} /></li>
            ))}
          </ul>
        </div>
      )}

      {/* what this person receives */}
      {props.agentsOn && props.delivered && (
        props.delivered.kind === 'text' ? (
          <div key={props.delivered.key} className="absolute bottom-24 left-4 right-4 animate-[slideup_.45s_cubic-bezier(.2,.9,.3,1.15)] rounded-xl bg-white p-4 text-slate-900 shadow-2xl">
            <div className="text-xs font-semibold text-emerald-700">{BRAND} → {p.name}</div>
            <div className="mt-1 text-xl font-medium leading-snug">{props.delivered.text}</div>
          </div>
        ) : (
          <div key={props.delivered.key} className="absolute bottom-24 left-4 right-4 animate-[slideup_.45s_cubic-bezier(.2,.9,.3,1.15)] rounded-xl border border-emerald-400/40 bg-emerald-950/85 p-4 shadow-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Icon name="translate" className={`h-4 w-4 ${props.hearing ? 'animate-pulse' : ''}`} /> {p.name} hears {PEOPLE[other(props.id)].name}, in {PEOPLE[other(props.id)].name}'s voice
            </div>
            <div className="mt-1 text-xl font-medium leading-snug">"{props.delivered.text}"</div>
          </div>
        )
      )}

      {/* live captions */}
      {props.caption && (
        <div className="absolute inset-x-0 bottom-4 flex justify-center px-6">
          <div className="max-w-full rounded-lg bg-black/70 px-4 py-2 text-lg leading-snug">
            <span className="mr-2 text-sm font-semibold text-slate-400">{p.name}:</span>{props.caption}
          </div>
        </div>
      )}
    </div>
  )
}

type Stage = 'idle' | 'context' | 'handshake' | 'envelope' | 'clarify' | 'verify' | 'deliver'
const STAGES: { id: Stage; label: string }[] = [
  { id: 'context', label: 'Context' },
  { id: 'handshake', label: 'Handshake' },
  { id: 'envelope', label: 'Intent' },
  { id: 'clarify', label: 'Clarify' },
  { id: 'verify', label: 'Verify' },
  { id: 'deliver', label: 'Deliver' },
]
const STAGE_OF: Record<PacketType, Stage> = { card: 'handshake', handshake: 'handshake', envelope: 'envelope', ask: 'clarify', answer: 'clarify', verify: 'verify' }
const TAG: Record<PacketType, { label: string; cls: string }> = {
  card: { label: 'CONTEXT CARD', cls: 'bg-violet-400/20 text-violet-200' },
  handshake: { label: 'HANDSHAKE', cls: 'bg-violet-400/20 text-violet-200' },
  envelope: { label: 'MESSAGE + INTENT', cls: 'bg-slate-400/20 text-slate-200' },
  ask: { label: 'ASKS', cls: 'bg-amber-300/20 text-amber-100' },
  answer: { label: 'ANSWERS', cls: 'bg-sky-300/20 text-sky-100' },
  verify: { label: 'VERIFIED', cls: 'bg-emerald-400/20 text-emerald-200' },
}

function Exchange({ on, packets, busy, stage }: { on: boolean; packets: (Packet & { key: string })[]; busy: boolean; stage: Stage }) {
  const last = packets[packets.length - 1]
  const stageIdx = STAGES.findIndex((st) => st.id === stage)
  return (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900 to-slate-950 transition-all duration-700 ${on ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
      <div className="flex items-center justify-between px-4 pt-3 text-xs">
        <span className="flex items-center gap-2 font-semibold text-sky-300"><span className="h-2 w-2 rounded-full bg-sky-400" />Miłosz's agent</span>
        <span className="font-semibold text-amber-300 flex items-center gap-2">Sifiso's agent<span className="h-2 w-2 rounded-full bg-amber-400" /></span>
      </div>
      {/* the wire between the two agents, with the latest message travelling along it */}
      <div className="relative mx-4 mt-3 h-1 rounded-full bg-white/10">
        {last && (
          <span key={last.key}
            className={`absolute -top-1 h-3 w-3 rounded-full shadow-[0_0_12px_4px] ${last.from === 'milosz' ? 'bg-sky-300 shadow-sky-400/70 animate-[wire-lr_.5s_ease-in-out_forwards]' : 'bg-amber-300 shadow-amber-400/70 animate-[wire-rl_.5s_ease-in-out_forwards]'}`} />
        )}
        {busy && <span className="absolute inset-0 animate-pulse rounded-full bg-emerald-400/20" />}
      </div>
      <div className="mt-3 flex justify-between gap-1 px-3">
        {STAGES.map((st, k) => (
          <span key={st.id} className={`flex-1 whitespace-nowrap rounded-full px-1 py-1 text-center text-[9px] font-semibold uppercase tracking-wide transition-all duration-300 ${k === stageIdx ? 'scale-105 bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/30' : k < stageIdx ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/5 text-slate-500'}`}>
            {st.label}
          </span>
        ))}
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden p-4 [mask-image:linear-gradient(to_bottom,transparent,black_25%)]">
        {packets.map((p) => {
          const fromLeft = p.from === 'milosz'
          const tag = TAG[p.type]
          return (
            <div key={p.key} className={`flex ${fromLeft ? 'justify-start animate-[fromleft_.45s_cubic-bezier(.2,.9,.3,1.2)]' : 'justify-end animate-[fromright_.45s_cubic-bezier(.2,.9,.3,1.2)]'}`}>
              <div className={`max-w-[88%] rounded-xl px-3 py-2 text-xs leading-snug shadow-lg ${fromLeft ? 'rounded-bl-sm bg-sky-500/15 text-sky-50 ring-1 ring-sky-400/30' : 'rounded-br-sm bg-amber-500/15 text-amber-50 ring-1 ring-amber-400/30'}`}>
                <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wider ${tag.cls}`}>{tag.label}</span>
                <div>{p.text}</div>
              </div>
            </div>
          )
        })}
      </div>
      <div className="border-t border-white/10 px-4 py-2 text-center text-[10px] text-slate-500">Adapts the form, never the content · 🔒 numbers, times and commitments locked</div>
    </div>
  )
}

function Architecture({ onClose }: { onClose: () => void }) {
  const box = 'rounded-xl border border-white/15 bg-slate-900/90 p-4'
  return (
    <div onClick={onClose} className="absolute inset-0 z-20 flex animate-[fadein_.3s_ease] items-center justify-center bg-black/80 p-8 backdrop-blur">
      <div className="w-full max-w-6xl text-sm text-slate-200">
        <h2 className="mb-6 text-center text-2xl font-semibold text-white">How {BRAND} agents work</h2>
        <div className="grid grid-cols-[1fr_1.4fr_1fr] items-stretch gap-4">
          {(['milosz', 'sifiso'] as PersonId[]).map((id, col) => (
            <div key={id} className={`${box} ${col === 1 ? 'order-3' : 'order-1'}`}>
              <div className={`font-semibold ${id === 'milosz' ? 'text-sky-300' : 'text-amber-300'}`}>{PEOPLE[id].agentName}</div>
              <div className="mt-1 text-xs text-slate-400">Owner context (set by {PEOPLE[id].name}, learns from use)</div>
              <ul className="mt-3 space-y-1 text-xs">{OWNER_CONTEXT[id].map((l) => <li key={l}>• <Line text={l} /></li>)}</ul>
              <div className="mt-3 rounded-lg bg-white/5 p-2 text-xs text-slate-400">Shares only what the owner allows. Hears the owner live (speech to text), speaks to the owner in the form they need.</div>
            </div>
          ))}
          <div className={`${box} order-2`}>
            <div className="font-semibold text-emerald-300">Agent-to-agent protocol</div>
            <ol className="mt-3 space-y-2 text-xs">
              <li><b className="text-violet-200">1 Handshake</b> · both owners consent, agents swap context cards, agree the setting</li>
              <li><b className="text-slate-100">2 Message + intent</b> · speaker's agent sends what was said, the intent and 🔒 locked facts (numbers, times, commitments)</li>
              <li><b className="text-amber-100">3 Clarify loop</b> · listener's agent asks until the meaning is clear; the speaker's agent answers from its owner's context, or asks its owner</li>
              <li><b className="text-emerald-200">4 Verify</b> · locked facts unchanged, only form adapted</li>
              <li><b className="text-white">5 Deliver</b> · as text (message window) or in the speaker's own voice, in the listener's language</li>
            </ol>
          </div>
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">No emotion recognition · nothing inferred from nationality · AI-assisted and AI voices labelled · data stays in the EU</p>
      </div>
    </div>
  )
}

function ControlBar({ mode, micOn, camOn, onToggle, onMode, onMic, onCam }: {
  mode: Mode; micOn: boolean; camOn: boolean
  onToggle: () => void; onMode: (m: Mode) => void; onMic: () => void; onCam: () => void
}) {
  const round = 'group relative flex h-14 w-14 items-center justify-center rounded-full text-white transition-all duration-200 hover:brightness-125 active:scale-95'
  const on = mode !== 'off'
  return (
    <div className="flex items-center justify-center gap-3 pb-5">
      <button onClick={onMic} className={`${round} ${micOn ? 'bg-[#3c4043]' : 'bg-[#ea4335]'}`} title="Microphone (M)">
        <Icon name={micOn ? 'mic' : 'micOff'} />
      </button>
      <button onClick={onCam} className={`${round} ${camOn ? 'bg-[#3c4043]' : 'bg-[#ea4335]'}`} title="Camera (C)">
        <Icon name={camOn ? 'cam' : 'camOff'} />
      </button>
      <button className={`${round} bg-[#3c4043]`} title="Live captions"><Icon name="cc" /></button>
      <button onClick={onToggle} title={`${BRAND} (T)`}
        className={`relative flex h-14 items-center gap-3 overflow-hidden rounded-full pl-4 pr-6 text-[15px] font-medium transition-all duration-300 active:scale-95 ${on ? 'bg-[#8ab4f8] text-[#062e6f] shadow-[0_0_24px_rgba(138,180,248,.45)]' : 'bg-[#3c4043] text-white hover:brightness-125'}`}>
        <span className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${on ? 'rotate-[360deg] bg-[#062e6f] text-[#8ab4f8]' : 'bg-white/10'}`}>
          <Icon name="sparkle" className="h-5 w-5" />
        </span>
        {BRAND}
      </button>
      <div className={`flex items-center gap-1 overflow-hidden rounded-full bg-[#3c4043] transition-all duration-300 ${on ? 'max-w-md p-1 opacity-100' : 'max-w-0 p-0 opacity-0'}`}>
        {(['text', 'voice'] as Mode[]).map((m) => (
          <button key={m} onClick={() => onMode(m)}
            className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-3 text-sm transition-all duration-200 ${mode === m ? 'bg-[#a8c7fa] text-[#062e6f]' : 'text-slate-200 hover:bg-white/10'}`}>
            <Icon name={m === 'text' ? 'chat' : 'translate'} className="h-5 w-5" />
            {m === 'text' ? 'Context messages' : 'Voice translation'}
          </button>
        ))}
      </div>
      <button className="flex h-14 w-20 items-center justify-center rounded-full bg-[#ea4335] text-white transition hover:brightness-110 active:scale-95" title="Leave call">
        <Icon name="callEnd" className="h-7 w-7" />
      </button>
    </div>
  )
}
