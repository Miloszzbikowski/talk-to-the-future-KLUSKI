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
  if (want.length >= 5 && heard.length >= 4 && (heard.startsWith(want.slice(0, 4)) || lev(heard, want) <= (want.length >= 7 ? 2 : 1))) return true
  if (want.length >= 3 && want.length < 5 && heard.length >= 3 && lev(heard, want) <= 1 && heard[0] === want[0]) return true
  return false
}

// Character-bigram similarity of the whole sentence: robust when single words are misheard.
function bigrams(text: string): Map<string, number> {
  const t = ' ' + tokens(text).join(' ') + ' '
  const m = new Map<string, number>()
  for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); m.set(g, (m.get(g) ?? 0) + 1) }
  return m
}
function dice(a: string, b: string): number {
  const A = bigrams(a), B = bigrams(b)
  let inter = 0, na = 0, nb = 0
  A.forEach((v, k) => { na += v; inter += Math.min(v, B.get(k) ?? 0) })
  B.forEach((v) => { nb += v })
  return na + nb === 0 ? 0 : (2 * inter) / (na + nb)
}

export interface MatchResult { score: number; lastHit: boolean; sim: number; lenRatio: number }

export function match(heardText: string, expected: string, sentence = expected): MatchResult {
  const want = keyTokens(expected)
  const heard = tokens(heardText)
  const sim = dice(heardText, sentence)
  const lenRatio = tokens(heardText).join(' ').length / Math.max(1, tokens(sentence).join(' ').length)
  if (want.length === 0) return { score: sim, lastHit: false, sim, lenRatio }
  const hit = want.map((w) => heard.some((h) => similar(h, w)))
  const tokenScore = hit.filter(Boolean).length / want.length
  return { score: Math.max(tokenScore, sim), lastHit: hit[hit.length - 1], sim, lenRatio }
}

// Fire as early as possible but not before the speaker has (almost) finished.
export function shouldFire(heardText: string, expected: string, isFinal: boolean, sentence = expected): boolean {
  const { score, lastHit, sim, lenRatio } = match(heardText, expected, sentence)
  if (score >= 0.5 && lastHit) return true
  if (sim >= 0.55 && lenRatio >= 0.75) return true
  if (isFinal && (score >= 0.35 || sim >= 0.4)) return true
  return false
}
