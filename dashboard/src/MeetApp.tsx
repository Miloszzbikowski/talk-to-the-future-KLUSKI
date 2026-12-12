import { useCallback, useEffect, useRef, useState } from 'react'
import { STEPS, PEOPLE, type Mode, type PersonId, type Packet } from './meetScript'
import voiceLines from './voice-lines.json'
import { shouldFire } from './matcher'
import { useSplitCamera } from './camera'

const params = new URLSearchParams(location.search)
const LANG = params.get('lang') ?? 'en-US'
const PROCESS_MS = Number(params.get('ms') ?? 900) // how long the agents "work" before delivering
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
  const [delivered, setDelivered] = useState<Record<PersonId, Delivered | null>>({ milosz: null, sifiso: null })
  const [hearing, setHearing] = useState<PersonId | null>(null)
  const [heard, setHeard] = useState('')
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(!params.has('nocam'))
  const [debug, setDebug] = useState(params.has('debug'))
  const [micError, setMicError] = useState<string | null>(null)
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
    // speaker's agent thinks
    const lines = s.thinking ?? []
    setThinking((t) => ({ ...t, [s.speaker]: { lines, shown: 0 } }))
    const step = Math.max(80, Math.floor((PROCESS_MS * 0.8) / Math.max(1, lines.length)))
    lines.forEach((_, k) => later(step * (k + 1), () => setThinking((t) => ({ ...t, [s.speaker]: { lines, shown: k + 1 } }))))
    // agents exchange
    ;(s.packets ?? []).forEach((p, k) => later(150 + k * Math.floor(PROCESS_MS / Math.max(2, (s.packets ?? []).length + 1)), () =>
      setPackets((ps) => [...ps.slice(-7), { ...p, key: `${s.id}-${k}` }]),
    ))
    if (!s.output) { later(PROCESS_MS * 0.6, () => goTo(i + 1, { keepScreen: true })); return }
    const out = s.output
    later(PROCESS_MS, () => {
      setState('delivering')
      setDelivered((d) => ({ ...d, [out.to]: { kind: out.kind, text: out.text, key: s.id } }))
      if (out.kind === 'voice') playVoice(s.id, out.text, out.to, () => goTo(i + 1, { keepScreen: true }))
      else later(300, () => goTo(i + 1, { keepScreen: true }))
    })
  }, [goTo, playVoice, stopListening])
  const fireRef = useRef(fire)
  fireRef.current = fire

  useEffect(() => {
    if (!SR) return
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = LANG
    rec.onresult = (e: any) => {
      let text = ''
      let lastFinal = false
      for (let r = 0; r < e.results.length; r++) { text += ' ' + e.results[r][0].transcript; lastFinal = e.results[r].isFinal }
      text = text.trim()
      setHeard(text)
      if (!wantListening.current || firedRef.current) return
      const s = STEPS[stepRef.current]
      setCaptions((c) => ({ ...c, [s.speaker]: text }))
      if (shouldFire(text, s.match ?? s.said, lastFinal)) fireRef.current()
    }
    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed') setMicError('Microphone blocked. Allow it, or use Space to advance.')
      else if (e.error === 'network') setMicError('Speech recognition has no network. Use Space to advance.')
    }
    rec.onend = () => { if (wantListening.current) setTimeout(() => { if (wantListening.current) try { rec.start() } catch { /* */ } }, 30) }
    recRef.current = rec
    goTo(0)
    return () => { wantListening.current = false; rec.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const reset = useCallback(() => {
    setMode('off')
    setCaptions({ milosz: '', sifiso: '' })
    setPackets([])
    setDelivered({ milosz: null, sifiso: null })
    setThinking({ milosz: { lines: [], shown: 0 }, sifiso: { lines: [], shown: 0 } })
    goTo(0)
  }, [goTo])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['Space', 'ArrowRight', 'PageDown', 'Enter'].includes(e.code)) {
        e.preventDefault()
        if (state === 'listening') fire()
        else if (state !== 'done') goTo(step + 1, { keepScreen: true })
      } else if (['ArrowLeft', 'PageUp'].includes(e.code)) goTo(Math.max(0, step - (state === 'listening' ? 1 : 0)))
      else if (e.key === 'r' || e.key === 'R') reset()
      else if (e.key === 'd' || e.key === 'D') setDebug((d) => !d)
      else if (e.key === 'c' || e.key === 'C') setCamOn((c) => !c)
      else if (e.key === 't' || e.key === 'T') setMode((m) => (m === 'off' ? 'text' : m === 'text' ? 'voice' : 'off'))
      else if (e.key === 'm' || e.key === 'M') setMicOn((on) => { if (on) stopListening(); else startListening(STEPS[step].lang ?? LANG); return !on })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, step, fire, goTo, reset, startListening, stopListening])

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
              ContextGiver on · {mode === 'text' ? 'context messages' : 'voice, first person'} · AI-assisted, voices AI-generated
            </span>
          )}
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 gap-3 p-4 transition-all duration-700 ${on ? 'grid-cols-[1fr_360px_1fr]' : 'grid-cols-[1fr_0px_1fr]'}`}>
        <Tile id={LEFT} canvas={cam.left} camOn={camOn && cam.status === 'on'} speaking={speaking === LEFT}
          caption={captions[LEFT]} agentsOn={on} thinking={thinking[LEFT]} delivered={delivered[LEFT]}
          hearing={hearing === LEFT} processing={state === 'processing' && s.speaker === LEFT} mode={mode} />
        <Exchange on={on} packets={packets} busy={state === 'processing'} />
        <Tile id={RIGHT} canvas={cam.right} camOn={camOn && cam.status === 'on'} speaking={speaking === RIGHT}
          caption={captions[RIGHT]} agentsOn={on} thinking={thinking[RIGHT]} delivered={delivered[RIGHT]}
          hearing={hearing === RIGHT} processing={state === 'processing' && s.speaker === RIGHT} mode={mode} />
      </div>

      <ControlBar mode={mode} micOn={micOn} camOn={camOn}
        onToggle={() => setMode((m) => (m === 'off' ? 'text' : 'off'))}
        onMode={setMode} onMic={() => setMicOn((v) => !v)} onCam={() => setCamOn((v) => !v)} />

      {debug && (
        <div className="absolute bottom-24 left-4 max-w-xl rounded bg-black/80 p-3 font-mono text-xs text-slate-300">
          <div>step {step + 1}/{STEPS.length} [{s.part}] {state} · lang {s.lang ?? LANG} · cam {cam.status} faces {cam.faces}</div>
          <div>expect: {s.said}</div>
          <div>heard: {heard || '…'}</div>
          {micError && <div className="text-rose-400">{micError}</div>}
          <div className="text-slate-500">Space/→ next · ← back · T ContextGiver mode · M mic · C camera · R reset · D debug</div>
        </div>
      )}
      {!debug && micError && <div className="absolute bottom-24 left-4 rounded bg-rose-900/80 px-3 py-2 text-xs">{micError}</div>}
    </div>
  )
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
    <div className={`relative min-h-0 overflow-hidden rounded-2xl bg-[#3c4043] transition ${props.speaking ? 'ring-4 ring-sky-400/80' : ''}`}>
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
        <div className="absolute right-4 top-14 w-72 animate-[fadein_.5s_ease] rounded-xl border border-white/10 bg-black/60 p-3 text-xs backdrop-blur">
          <div className="flex items-center gap-2">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br ${accent} text-[10px] font-bold`}>AI</span>
            <span className="font-semibold">{p.agentName}</span>
            {props.processing && <span className="ml-auto h-3 w-3 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" />}
          </div>
          <ul className="mt-2 space-y-1 text-slate-200">
            {props.thinking.lines.length === 0 && <li className="text-slate-500">Listening · knows {p.name}'s context</li>}
            {props.thinking.lines.slice(0, props.thinking.shown).map((l, k) => (
              <li key={k} className="animate-[fadein_.25s_ease]"><span className="text-emerald-300">✓</span> {l}</li>
            ))}
          </ul>
        </div>
      )}

      {/* what this person receives */}
      {props.agentsOn && props.delivered && (
        props.delivered.kind === 'text' ? (
          <div key={props.delivered.key} className="absolute bottom-24 left-4 right-4 animate-[slideup_.35s_ease] rounded-xl bg-white p-4 text-slate-900 shadow-2xl">
            <div className="text-xs font-semibold text-emerald-700">ContextGiver → {p.name}</div>
            <div className="mt-1 text-xl font-medium leading-snug">{props.delivered.text}</div>
          </div>
        ) : (
          <div key={props.delivered.key} className="absolute bottom-24 left-4 right-4 animate-[slideup_.35s_ease] rounded-xl border border-emerald-400/40 bg-emerald-950/85 p-4 shadow-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              {props.hearing ? '🔊' : '✓'} {p.name} hears {PEOPLE[other(props.id)].name}, in {PEOPLE[other(props.id)].name}'s voice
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

function Exchange({ on, packets, busy }: { on: boolean; packets: (Packet & { key: string })[]; busy: boolean }) {
  return (
    <div className={`flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-slate-900 to-slate-950 transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-0'}`}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-xs">
        <span className="font-semibold text-sky-300">Miłosz's agent</span>
        <span className={`h-2 w-2 rounded-full ${busy ? 'animate-ping bg-emerald-400' : 'bg-emerald-600'}`} />
        <span className="font-semibold text-amber-300">Sifiso's agent</span>
      </div>
      <div className="px-4 pt-3 text-center text-[11px] uppercase tracking-widest text-slate-500">Context handshake ✓ · agents exchange</div>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden p-4">
        {packets.map((p) => {
          const fromLeft = p.from === 'milosz'
          return (
            <div key={p.key} className={`flex ${fromLeft ? 'justify-start animate-[fromleft_.45s_ease]' : 'justify-end animate-[fromright_.45s_ease]'}`}>
              <div className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-snug ${fromLeft ? 'bg-sky-500/15 text-sky-100 ring-1 ring-sky-400/30' : 'bg-amber-500/15 text-amber-100 ring-1 ring-amber-400/30'}`}>
                <span className="mr-1 opacity-60">{fromLeft ? '→' : '←'}</span>{p.text}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ControlBar({ mode, micOn, camOn, onToggle, onMode, onMic, onCam }: {
  mode: Mode; micOn: boolean; camOn: boolean
  onToggle: () => void; onMode: (m: Mode) => void; onMic: () => void; onCam: () => void
}) {
  const round = 'flex h-12 w-12 items-center justify-center rounded-full text-lg'
  return (
    <div className="flex items-center justify-center gap-3 pb-5">
      <button onClick={onMic} className={`${round} ${micOn ? 'bg-[#3c4043]' : 'bg-rose-600'}`} title="Microphone (M)">🎙</button>
      <button onClick={onCam} className={`${round} ${camOn ? 'bg-[#3c4043]' : 'bg-rose-600'}`} title="Camera (C)">📷</button>
      <button onClick={onToggle}
        className={`flex h-12 items-center gap-2 rounded-full px-5 text-sm font-semibold transition ${mode !== 'off' ? 'bg-gradient-to-r from-emerald-400 to-sky-500 text-slate-950' : 'bg-[#3c4043] text-white'}`}
        title="ContextGiver (T)">
        <span className={`h-3 w-6 rounded-full ${mode !== 'off' ? 'bg-slate-950/40' : 'bg-slate-500'} relative`}>
          <span className={`absolute top-0 h-3 w-3 rounded-full bg-white transition-all ${mode !== 'off' ? 'left-3' : 'left-0'}`} />
        </span>
        ContextGiver
      </button>
      {mode !== 'off' && (
        <div className="flex rounded-full bg-[#3c4043] p-1 text-xs">
          {(['text', 'voice'] as Mode[]).map((m) => (
            <button key={m} onClick={() => onMode(m)} className={`rounded-full px-3 py-2 ${mode === m ? 'bg-white text-slate-900' : 'text-slate-300'}`}>
              {m === 'text' ? 'Context messages' : 'Voice translation'}
            </button>
          ))}
        </div>
      )}
      <button className={`${round} w-16 bg-rose-600`} title="Leave">📞</button>
    </div>
  )
}
