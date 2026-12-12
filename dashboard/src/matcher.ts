// Decides when the expected script line has been spoken, from live speech-to-text.
const NUMBER_WORDS: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', forty: '40', hundred: '00',
}
// Words speech-to-text often hears instead of the South African ones.
const ALIASES: Record<string, string> = {
  locker: 'lekker', lecker: 'lekker', lacquer: 'lekker', lekka: 'lekker', leka: 'lekker',
  eesh: 'eish', aish: 'eish', ish: 'eish', ash: 'eish', esh: 'eish', milosh: 'milosz', milos: 'milosz', meelosh: 'milosz',
  rollback: 'rollback',
}
const STOP = new Set(['the', 'and', 'you', 'will', 'are', 'was', 'for', 'its', 'man', 'don'])

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`]/g, "'")
    .replace(/'(re|ll|s|t|ve|m|d)\b/g, '')
    .replace(/roll back/g, 'rollback')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => NUMBER_WORDS[t] ?? ALIASES[t] ?? t)
}

export function keyTokens(text: string): string[] {
  const out: string[] = []
  for (const t of tokens(text)) {
    if ((t.length >= 3 || /\d/.test(t)) && !STOP.has(t) && !out.includes(t)) out.push(t)
  }
  return out
}

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

function similar(heard: string, want: string): boolean {
  if (heard === want) return true
  if (/\d/.test(want)) return heard.replace(/\D/g, '') === want.replace(/\D/g, '') && heard.length > 0
  if (want.length >= 5 && heard.length >= 4 && (heard.startsWith(want.slice(0, 4)) || lev(heard, want) <= 1)) return true
  return false
}

export interface MatchResult { score: number; lastHit: boolean }

export function match(heardText: string, expected: string): MatchResult {
  const want = keyTokens(expected)
  const heard = tokens(heardText)
  if (want.length === 0) return { score: 0, lastHit: false }
  const hit = want.map((w) => heard.some((h) => similar(h, w)))
  const score = hit.filter(Boolean).length / want.length
  return { score, lastHit: hit[hit.length - 1] }
}

// Fire as early as possible but not before the speaker has (almost) finished.
export function shouldFire(heardText: string, expected: string, isFinal: boolean): boolean {
  const { score, lastHit } = match(heardText, expected)
  if (score >= 0.5 && lastHit) return true
  if (isFinal && score >= 0.35) return true
  return false
}
