import voiceLines from './voice-lines.json'

// The agreed pitch script (Part 1 without ContextGiver, Part 2a message window, Part 2b first-person voice).
export type PersonId = 'milosz' | 'sifiso'
export type Mode = 'off' | 'text' | 'voice'

export interface Person {
  id: PersonId
  name: string
  agentName: string
  // ElevenLabs voice used when ContextGiver speaks *as* this person (first person).
  // Replace with the cloned voice id once cloned (see README).
  voiceId: string
}

export const PEOPLE: Record<PersonId, Person> = {
  milosz: { id: 'milosz', name: 'Miłosz', agentName: "Miłosz's agent", voiceId: voiceLines.voices.milosz.voice_id },
  sifiso: { id: 'sifiso', name: 'Sifiso', agentName: "Sifiso's agent", voiceId: voiceLines.voices.sifiso.voice_id },
}

export interface Packet {
  from: PersonId
  text: string
}

export interface Step {
  id: string
  part: '1' | '2a' | '2b'
  speaker: PersonId
  said: string
  // Text the recogniser listens for (defaults to `said`).
  match?: string
  lang?: string
  // Mode switched on as soon as this step starts.
  modeOnStart?: Mode
  // Mode switched on after this step is matched.
  modeAfter?: Mode
  // What the speaker's agent notes while processing.
  thinking?: string[]
  // What the agents send each other (shown in the middle).
  packets?: Packet[]
  // What the listener gets. Text in 2a, first-person voice in 2b.
  output?: { to: PersonId; kind: 'text' | 'voice'; text: string }
}

export const STEPS: Step[] = [
  {
    id: 's1', part: '1', speaker: 'sifiso',
    said: "Sawubona, Milosz! Eish, the system crashed again, né? I'll phone the server okes just now.",
    match: 'Milosz system crashed again phone server just now',
  },
  {
    id: 's2', part: '1', speaker: 'milosz',
    said: 'Sorry? We have a memory leak. I need a rollback before 14:00.',
    match: 'sorry memory leak need rollback before',
  },
  {
    id: 's3', part: '1', speaker: 'sifiso',
    said: "Hayibo, what do you mean by rollback? Let's turn our agents on.",
    match: 'what mean rollback turn agents on',
    modeAfter: 'text',
  },
  {
    id: 's4', part: '2a', speaker: 'milosz',
    said: 'We have a memory leak. I need a rollback before 14:00.',
    match: 'memory leak need rollback before',
    thinking: ['Transcribing', 'Jargon found: "memory leak", "rollback"', 'Decision needed from Sifiso', 'Deadline kept: 14:00'],
    packets: [
      { from: 'milosz', text: 'Intent: asks Sifiso to approve a rollback' },
      { from: 'milosz', text: 'Deadline: 14:00 (exact, do not change)' },
      { from: 'milosz', text: 'Shared with consent: neurodivergent, short replies' },
      { from: 'sifiso', text: 'Listener: non-technical, plain words, warm tone' },
    ],
    output: { to: 'sifiso', kind: 'text', text: "Milosz found the problem and needs to restore the old version by 2 pm. Do you approve? Milosz is neurodivergent, so short answers aren't rude." },
  },
  {
    id: 's5', part: '2a', speaker: 'sifiso',
    said: "Ahh, lekker! Go for it, you're a star.",
    match: 'lekker go for it star',
    thinking: ['Transcribing', '"lekker" = great', '"you\'re a star" = sincere praise', 'Answer: yes, approved'],
    packets: [
      { from: 'sifiso', text: 'Decision: rollback approved' },
      { from: 'sifiso', text: 'Tone: sincere praise, not irony' },
      { from: 'milosz', text: 'Listener: literal, explicit, no idioms' },
    ],
    output: { to: 'milosz', kind: 'text', text: 'Sifiso approves the rollback and is happy with your work.' },
  },
  {
    id: 's6a', part: '2b', speaker: 'milosz',
    said: "It takes 10 minutes. The reason is hard to explain in English, I'll switch to Polish.",
    match: 'takes 10 minutes reason hard explain english switch polish',
    modeOnStart: 'voice',
    thinking: ['Transcribing', 'Duration: 10 minutes', 'Language switch: English → Polish'],
  },
  {
    id: 's6b', part: '2b', speaker: 'milosz',
    said: 'Nowa wersja sklepu zapycha pamięć serwera.',
    match: 'nowa wersja sklepu zapycha pamięć serwera',
    lang: 'pl-PL',
    thinking: ['Transcribing Polish', '"zapycha pamięć" → overloaded the server', 'Speaking as Miłosz, in his voice'],
    packets: [
      { from: 'milosz', text: 'Polish → English, first person' },
      { from: 'milosz', text: 'Cause: new shop version overloads server memory' },
      { from: 'sifiso', text: 'Listener: plain words, no jargon' },
    ],
    output: { to: 'sifiso', kind: 'voice', text: 'It takes about 10 minutes. The new shop version overloaded the server.' },
  },
  {
    id: 's7', part: '2b', speaker: 'milosz',
    said: 'Can you inform the customers before 13:30?',
    match: 'can you inform customers before',
    thinking: ['Transcribing', 'Request: inform customers', 'Time kept: 13:30'],
    packets: [
      { from: 'milosz', text: 'Request + deadline 13:30 (exact)' },
      { from: 'sifiso', text: 'Listener prefers a softer, relationship-first ask' },
    ],
    output: { to: 'sifiso', kind: 'voice', text: 'Could you tell the customers before half past one?' },
  },
  {
    id: 's8', part: '2b', speaker: 'sifiso',
    said: "Ja, no stress, I'll message them just now.",
    match: 'ja no stress message them just now',
    thinking: ['Transcribing', '"Ja" = yes', '"just now" = later → pin agreed time 13:30'],
    packets: [
      { from: 'sifiso', text: 'Commitment: inform customers' },
      { from: 'sifiso', text: 'Agreed time: before 13:30' },
      { from: 'milosz', text: 'Listener: literal, exact times' },
    ],
    output: { to: 'milosz', kind: 'voice', text: 'Yes. I will inform the customers before 13:30.' },
  },
]
