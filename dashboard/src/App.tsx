import { useCallback, useEffect, useRef, useState } from 'react'
import data from './script.json'
import { shouldFire } from './matcher'

type PersonaId = 'sifiso' | 'milosz'
type Persona = (typeof data.personas)['sifiso']
type Turn = { speaker: PersonaId; listener: PersonaId; said: string; adapted: string; context: string }

const personas = data.personas as Record<PersonaId, Persona>
const turns = data.turns as Turn[]
const ORDER: PersonaId[] = ['sifiso', 'milosz']

const params = new URLSearchParams(location.search)
const LANG = params.get('lang') ?? 'en-US'

const THEME: Record<PersonaId, { ring: string; text: string; bg: string; border: string; soft: string }> = {
  sifiso: { ring: 'ring-amber-400', text: 'text-amber-300', bg: 'bg-amber-500', border: 'border-amber-400/40', soft: 'bg-amber-400/10' },
  milosz: { ring: 'ring-sky-400', text: 'text-sky-300', bg: 'bg-sky-500', border: 'border-sky-400/40', soft: 'bg-sky-400/10' },
}

type Phase = 'intro' | 'handshake' | 'call'
type TurnState = 'listening' | 'playing' | 'finished'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SR: any = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition

export default function App() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [turn, setTurn] = useState(0)
  const [turnState, setTurnState] = useState<TurnState>('listening')
  const [heard, setHeard] = useState('')
  const [micOn, setMicOn] = useState(true)
  const [micError, setMicError] = useState<string | null>(null)
  const [debug, setDebug] = useState(params.has('debug'))
  const [audioInfo, setAudioInfo] = useState('')

  const clips = useRef<(HTMLAudioElement | null)[]>([])
  const recRef = useRef<any>(null)
  const fallbackTimer = useRef<number | undefined>(undefined)
  const wantListening = useRef(false)
  const firedRef = useRef(false)
  const turnRef = useRef(0)
  turnRef.current = turn

  // ---------- audio ----------
  const loadClips = useCallback(async () => {
    let ok = 0
    clips.current = await Promise.all(
      turns.map(async (_, i) => {
        for (const url of [`/audio/turn-${i + 1}.mp3`, `/api/tts/${i + 1}`]) {
          try {
            const res = await fetch(url)
            const type = res.headers.get('content-type') ?? ''
            if (!res.ok || !type.includes('audio')) continue
            const a = new Audio(URL.createObjectURL(await res.blob()))
            a.preload = 'auto'
            ok++
            return a
          } catch {
            /* try next */
          }
        }
        return null
      }),
    )
    setAudioInfo(ok === turns.length ? 'ElevenLabs voices ready' : `${ok}/${turns.length} ElevenLabs clips, rest uses browser voice`)
  }, [])

  // ---------- speech recognition ----------
  const stopListening = useCallback(() => {
    wantListening.current = false
    try { recRef.current?.abort() } catch { /* ignore */ }
  }, [])

  const startListening = useCallback(() => {
    if (!SR) { setMicError('Speech recognition needs Chrome or Edge. Use Space to advance.'); return }
    wantListening.current = true
    setHeard('')
    try { recRef.current?.start() } catch { /* already running */ }
  }, [])

  const play = useCallback((i: number, onDone: () => void) => {
    const clip = clips.current[i]
    if (clip) {
      clip.currentTime = 0
      clip.onended = onDone
      clip.play().catch(onDone)
      return
    }
    // Fallback: browser voice, with a timer in case the browser never reports the end.
    let done = false
    const finish = () => { if (!done) { done = true; onDone() } }
    const u = new SpeechSynthesisUtterance(turns[i].adapted)
    u.lang = 'en-GB'
    u.onend = finish
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
    fallbackTimer.current = window.setTimeout(finish, 1500 + turns[i].adapted.length * 75)
  }, [])

  const stopAudio = useCallback(() => {
    clips.current.forEach((c) => { if (c) { c.onended = null; c.pause() } })
    window.clearTimeout(fallbackTimer.current)
    speechSynthesis.cancel()
  }, [])

  const goToTurn = useCallback((i: number) => {
    stopAudio()
    firedRef.current = false
    if (i >= turns.length) {
      setTurn(turns.length - 1)
      setTurnState('finished')
      stopListening()
      return
    }
    setTurn(i)
    setTurnState('listening')
    if (micOn) startListening()
  }, [micOn, startListening, stopAudio, stopListening])

  const fire = useCallback(() => {
    if (firedRef.current) return
    firedRef.current = true
    const i = turnRef.current
    stopListening()
    setTurnState('playing')
    play(i, () => goToTurn(i + 1))
  }, [goToTurn, play, stopListening])

  // create recognizer once
  useEffect(() => {
    if (!SR) return
    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = LANG
    rec.onresult = (e: any) => {
      let text = ''
      let lastFinal = false
      for (let r = 0; r < e.results.length; r++) {
        text += ' ' + e.results[r][0].transcript
        lastFinal = e.results[r].isFinal
      }
      setHeard(text.trim())
      if (!wantListening.current || firedRef.current) return
      if (shouldFire(text, turns[turnRef.current].said, lastFinal)) fireRef.current()
    }
    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed') setMicError('Microphone blocked. Allow it in the address bar, or use Space to advance.')
      else if (e.error === 'network') setMicError('Speech recognition has no network. Use Space to advance.')
    }
    rec.onend = () => {
      if (wantListening.current) setTimeout(() => { if (wantListening.current) try { rec.start() } catch { /* ignore */ } }, 50)
    }
    recRef.current = rec
    return () => { wantListening.current = false; rec.abort() }
  }, [])

  const fireRef = useRef(fire)
  fireRef.current = fire

  // ---------- flow ----------
  const connect = useCallback(async () => {
    setPhase('handshake')
    const loading = loadClips()
    await new Promise((r) => setTimeout(r, 2600))
    await loading
    setPhase('call')
    goToTurn(0)
  }, [goToTurn, loadClips])

  const reset = useCallback(() => {
    stopAudio()
    stopListening()
    firedRef.current = false
    setTurn(0)
    setTurnState('listening')
    setHeard('')
    setPhase('intro')
  }, [stopAudio, stopListening])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowRight' || e.code === 'PageDown' || e.code === 'Enter') {
        e.preventDefault()
        if (phase === 'intro') connect()
        else if (phase === 'call') {
          if (turnState === 'listening') fire()
          else if (turnState === 'playing') goToTurn(turnRef.current + 1)
        }
      } else if ((e.code === 'ArrowLeft' || e.code === 'PageUp') && phase === 'call') {
        goToTurn(Math.max(0, turnRef.current - (turnState === 'finished' ? 0 : 1)))
      } else if (e.key === 'r' || e.key === 'R') reset()
      else if (e.key === 'd' || e.key === 'D') setDebug((d) => !d)
      else if ((e.key === 'm' || e.key === 'M') && phase === 'call') {
        setMicOn((on) => {
          if (on) stopListening()
          else if (turnState === 'listening') startListening()
          return !on
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, turnState, connect, fire, goToTurn, reset, startListening, stopListening])

  // Show the understood receipt a moment after the last line, so the audience can read it first.
  const [showReceipt, setShowReceipt] = useState(false)
  useEffect(() => {
    if (turnState !== 'finished') { setShowReceipt(false); return }
    const t = window.setTimeout(() => setShowReceipt(true), 2500)
    return () => window.clearTimeout(t)
  }, [turnState])

  // turns already delivered (shown in the listener's panel)
  const delivered = turns
    .map((t, i) => ({ ...t, i }))
    .filter((t) => t.i < turn || (t.i === turn && turnState !== 'listening'))

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <Header phase={phase} micOn={micOn} turnState={turnState} />
      {phase === 'intro' && <Intro onConnect={connect} />}
      {phase === 'handshake' && <Handshake />}
      {phase === 'call' && (
        <main className="mx-auto max-w-7xl px-6 pb-28">
          <p className="mb-4 text-center text-sm text-slate-400">
            Context handshake complete · Setting: <span className="text-slate-200">{data.setting}</span>
          </p>
          <div className="grid grid-cols-2 gap-6">
            {ORDER.map((id) => (
              <Column
                key={id}
                id={id}
                speaking={turnState === 'listening' && turns[turn].speaker === id}
                receiving={turnState === 'playing' && turns[turn].listener === id}
                items={delivered.filter((t) => t.listener === id).reverse().slice(0, 3)}
                activeIndex={turnState === 'playing' ? turn : -1}
              />
            ))}
          </div>
          {showReceipt && <Receipt />}
        </main>
      )}
      {phase === 'call' && (
        <footer className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/95 px-6 py-3 text-sm">
          <div className="mx-auto flex max-w-7xl items-center gap-4">
            <MicDot on={micOn && turnState === 'listening'} />
            <span className="text-slate-400">
              {turnState === 'listening' && <>Listening to <b className="text-slate-200">{personas[turns[turn].speaker].display_name}</b>{micOn ? '' : ' (mic off, press Space)'}</>}
              {turnState === 'playing' && <>ContextGiver is speaking to <b className="text-slate-200">{personas[turns[turn].listener].display_name}</b></>}
              {turnState === 'finished' && <>Call ended</>}
            </span>
            {micError && <span className="text-rose-400">{micError}</span>}
            <span className="ml-auto text-xs text-slate-600">{audioInfo}</span>
          </div>
          {debug && (
            <div className="mx-auto mt-2 max-w-7xl font-mono text-xs text-slate-500">
              <div>expected [{turn + 1}/{turns.length}]: {turns[turn].said}</div>
              <div>heard: {heard || '…'}</div>
              <div>keys: Space/→ next · ← back · M mic · R reset · D debug</div>
            </div>
          )}
        </footer>
      )}
    </div>
  )
}

function Header({ phase, micOn, turnState }: { phase: Phase; micOn: boolean; turnState: TurnState }) {
  return (
    <header className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-sky-500 text-lg font-black text-slate-950">C</div>
      <div>
        <h1 className="text-xl font-bold tracking-tight">ContextGiver</h1>
        <p className="text-xs text-slate-400">Hear what they meant, not only what they said.</p>
      </div>
      <div className="ml-auto flex items-center gap-2 text-xs">
        <span className="rounded-full border border-slate-700 px-3 py-1 text-slate-300">AI-assisted conversation · adapted voices are AI-generated</span>
        {phase === 'call' && turnState !== 'finished' && (
          <span className={`rounded-full px-3 py-1 ${micOn ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-400'}`}>● Live</span>
        )}
      </div>
    </header>
  )
}

function MicDot({ on }: { on: boolean }) {
  return (
    <span className="relative flex h-3 w-3">
      {on && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />}
      <span className={`relative inline-flex h-3 w-3 rounded-full ${on ? 'bg-rose-500' : 'bg-slate-600'}`} />
    </span>
  )
}

function PersonaCard({ id, compact = false }: { id: PersonaId; compact?: boolean }) {
  const p = personas[id]
  const t = THEME[id]
  return (
    <div className={`rounded-2xl border ${t.border} bg-slate-900 p-5`}>
      <div className="flex items-center gap-3">
        <Avatar id={id} size="h-12 w-12 text-xl" />
        <div>
          <div className="text-lg font-semibold">{p.display_name}</div>
          <div className="text-sm text-slate-400">{p.city} · {p.department}</div>
        </div>
      </div>
      {!compact && (
        <table className="mt-4 w-full text-left text-sm">
          <tbody>
            {p.levels.map((l) => (
              <tr key={l.level} className="border-t border-slate-800 align-top">
                <td className={`py-2 pr-3 font-medium ${t.text}`}>{l.level}</td>
                <td className="py-2 pr-3 text-slate-400">{l.source}</td>
                <td className="py-2 text-slate-300">{l.shows}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className={`mt-3 rounded-lg ${t.soft} px-3 py-2 text-sm text-slate-300`}>
        <span className="text-xs uppercase tracking-wide text-slate-500">Own profile · </span>{p.profile}
      </div>
    </div>
  )
}

function Avatar({ id, size }: { id: PersonaId; size: string }) {
  return (
    <div className={`flex ${size} shrink-0 items-center justify-center rounded-full ${THEME[id].bg} font-bold text-slate-950`}>
      {personas[id].display_name[0]}
    </div>
  )
}

function Intro({ onConnect }: { onConnect: () => void }) {
  return (
    <main className="mx-auto max-w-7xl px-6">
      <div className="grid grid-cols-2 gap-6">
        {ORDER.map((id) => <PersonaCard key={id} id={id} />)}
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        Context comes only from each person's own profile, never from assumptions about nationality.
      </p>
      <div className="mt-6 flex justify-center">
        <button
          onClick={onConnect}
          className="rounded-full bg-gradient-to-r from-amber-400 to-sky-500 px-10 py-4 text-lg font-bold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:scale-105"
        >
          Connect
        </button>
      </div>
    </main>
  )
}

function Handshake() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-6 pt-10 text-center">
      <div className="flex items-center gap-8">
        <Avatar id="sifiso" size="h-20 w-20 text-3xl" />
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className="h-2 w-2 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
        <Avatar id="milosz" size="h-20 w-20 text-3xl" />
      </div>
      <h2 className="mt-8 text-2xl font-semibold">Context handshake</h2>
      <ul className="mt-4 space-y-2 text-slate-300">
        <li>✓ Sifiso and Milosz agreed to connect</li>
        <li>✓ Agents exchanged context cards</li>
        <li>✓ Milosz chose to share: "I'm autistic. Literal and explicit, please."</li>
        <li>✓ Setting agreed: incident call, IT and customer service</li>
      </ul>
    </main>
  )
}

function Column({ id, speaking, receiving, items, activeIndex }: {
  id: PersonaId
  speaking: boolean
  receiving: boolean
  items: (Turn & { i: number })[]
  activeIndex: number
}) {
  const p = personas[id]
  const t = THEME[id]
  const other = personas[id === 'sifiso' ? 'milosz' : 'sifiso']
  return (
    <section>
      <div className={`relative flex h-44 items-center justify-center rounded-2xl bg-slate-900 ring-4 transition ${speaking ? t.ring : 'ring-transparent'}`}>
        <Avatar id={id} size="h-24 w-24 text-4xl" />
        <div className="absolute bottom-3 left-4 text-sm">
          <span className="font-semibold">{p.display_name}</span>
          <span className="text-slate-400"> · {p.city} · {p.department}</span>
        </div>
        {speaking && <span className={`absolute right-4 top-3 text-xs font-semibold ${t.text}`}>speaking</span>}
        {receiving && <span className="absolute right-4 top-3 text-xs font-semibold text-emerald-300">🔊 hearing ContextGiver</span>}
      </div>
      <h3 className="mb-2 mt-5 text-xs uppercase tracking-wider text-slate-500">What {p.display_name} receives</h3>
      <div className="space-y-3">
        {items.length === 0 && <div className="rounded-xl border border-dashed border-slate-800 p-4 text-sm text-slate-600">Waiting for {other.display_name}…</div>}
        {items.map((it, k) => {
          const latest = k === 0
          return (
            <div
              key={it.i}
              className={`rounded-xl border p-4 transition ${latest ? `${t.border} bg-slate-900` : 'border-slate-800 bg-slate-900/40 opacity-60'} ${it.i === activeIndex ? 'shadow-lg shadow-emerald-500/10' : ''}`}
            >
              <div className="text-xs text-slate-500">ContextGiver → {p.display_name}</div>
              <div className={`mt-1 ${latest ? 'text-xl' : 'text-base'} font-medium leading-snug text-slate-50`}>{it.adapted}</div>
              {latest && (
                <div className={`mt-3 rounded-lg ${t.soft} px-3 py-2 text-sm text-slate-200`}>
                  <span className={`font-semibold ${t.text}`}>Context: </span>{it.context}
                </div>
              )}
              <div className="mt-2 text-sm text-slate-500">
                {other.display_name} said: <span className="italic">"{it.said}"</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Receipt() {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm">
    <div className="w-full max-w-3xl rounded-2xl border border-emerald-400/40 bg-slate-900 p-8 shadow-2xl shadow-emerald-500/10">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-emerald-300">Understood receipt</h2>
        <span className="text-xs text-slate-400">Confirmed by Sifiso ✓ · Milosz ✓</span>
      </div>
      <ul className="mt-4 space-y-2">
        {data.receipt.map((r, k) => (
          <li key={k} className="flex items-baseline gap-3">
            <Avatar id={r.who as PersonaId} size="h-6 w-6 text-xs" />
            <span className="font-medium">{personas[r.who as PersonaId].display_name}:</span>
            <span className="text-slate-200">{r.what}</span>
            <span className="ml-auto whitespace-nowrap text-sm text-slate-400">{r.by_when}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-slate-500">In 2026 we had read receipts. In 2036 we have understood receipts.</p>
    </div>
    </div>
  )
}
