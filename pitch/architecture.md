# ContextGiver: agent architecture

Every person has one personal agent. Agents never talk to the other person directly: they talk to each other, then to their own owner.

```
 Miłosz ──speech──▶ Miłosz's agent ◀══ protocol ══▶ Sifiso's agent ──text / voice──▶ Sifiso
   ▲                 (owner context)                 (owner context)                    │
   └──────────text / voice─────────────────────────────────────────────────◀──speech──┘
```

## 1. Where the context comes from (per owner)
- Layers set by the owner and learned from use: culture and language, expertise and department, personal style
  (for example neurodiversity, only if the owner adds it and allows sharing), preferences ("exact times, no idioms").
- Each layer has a sharing level: private, shared with this contact, shared with everyone.
- Never inferred from nationality, never from emotion recognition (EU AI Act Art. 5(1)(f)).

## 2. Protocol between two agents
1. **Handshake**: both owners agree to connect. Agents exchange context cards (only the shareable layers) and agree the setting
   ("incident call, internal"). Session key, data stays in the EU.
2. **Message + intent (envelope)**: the speaker's agent sends the transcript, its reading of the intent, and **locked facts**
   (numbers, times, prices, names, commitments) that no agent may change.
3. **Clarify loop**: the listener's agent checks the envelope against its owner's needs. If anything is unclear
   (idiom, jargon, vague time, decision or information?), it sends an `ask`. The speaker's agent answers from its owner's context,
   or asks its owner in one short question if it cannot. Repeat until there is no open question (capped, for example 3 rounds).
4. **Verify**: the listener's agent renders the message for its owner (language, plain words, tone, literalness). The draft is checked
   against the locked facts; any change to a locked fact is rejected.
5. **Deliver**: as a context message (text) or as speech in the speaker's own cloned voice, in the listener's language.
   The original words stay available.

## 3. Context switching
- The setting from the handshake and the running conversation (what has been agreed so far) travel with every envelope.
- Mode switches (text only, voice translation, language change such as Miłosz moving to Polish) are part of the envelope,
  so the listener's agent adapts without either person pressing anything.
- After the call: an understood receipt lists who agreed to what by when (roadmap).

## Message types (as shown in the demo)
| Type | Direction | Content |
|---|---|---|
| `card` | both | shareable context layers |
| `handshake` | both | consent, setting |
| `envelope` | speaker → listener agent | transcript, intent, locked facts |
| `ask` / `answer` | listener ↔ speaker agent | clarification loop |
| `verify` | listener agent | locked facts unchanged |

In the demo the messages are scripted for reliability; in the product each step is an LLM call with both context cards in the prompt.
