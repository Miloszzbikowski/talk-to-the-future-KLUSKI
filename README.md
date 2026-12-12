# ContextGiver

**Same words. Different meanings. ContextGiver makes sure you hear what the other person meant.**

Built in one day at the START Innsbruck "Talk to the Future" AI hackathon (12 December 2026) for the WorldDirect challenge "Communication 2036".

---

## The problem (2026)

At work we share a language, usually English, but we decode it by different rules:

- **Culture:** in South Africa "just now" means *later*, "shame" means *sympathy*, "lekker" means *great*. A direct Polish "No" sounds rude to some listeners. A polite, indirect request sounds optional to others.
- **Expertise:** "memory leak" and "rollback" mean nothing to customer service. "We'll sort it" means nothing to an engineer who needs a time.
- **Personal:** a neurodiverse colleague may take every word literally and reply in short, factual sentences, which others read as cold.

Translation tools translate words, not meaning. So we send follow-up messages, ask "what did you mean?", and miss deadlines nobody actually agreed.

**Insight: everyone is foreign to someone.** By nationality, by department, by the way their mind works. It is one problem with many layers.

## The solution (2036)

Every person has a **personal agent** that knows their context, set by them and learned from use:

| Layer | Miłosz (Kraków) | Sifiso (Johannesburg) |
|---|---|---|
| Department | IT department | Customer service |
| **Culture** | Polish, direct | South African English |
| **Personal** | neurodiverse, literal (shared with consent) | casual, expressive |
| **Wants** | exact times, no idioms | friendly, no jargon |

When two people connect, their agents talk to each other first, then each agent speaks to its own owner in the form that owner needs:

1. **Handshake:** both people consent; agents swap context cards (only what each owner allows) and agree the setting.
2. **Message + intent:** the speaker's agent sends what was said, the intent and **locked facts** (times, numbers, commitments).
3. **Clarify loop:** the listener's agent asks until the meaning is clear ("Is this information, or does Sifiso have to decide?", "'Just now' means when exactly?"). The speaker's agent answers from its owner's context, or asks its owner.
4. **Verify:** locked facts unchanged; only the form is adapted.
5. **Deliver:** as a short context message, or spoken in the **speaker's own voice**, in the listener's language.

**The agent adapts the form, never the content.** It never negotiates or decides for anyone. Full description: [`pitch/architecture.md`](pitch/architecture.md).

## The demo (about 60 seconds, live on stage)

A Google Meet-style call. Miłosz (IT, Poland) and Sifiso (customer service, South Africa) stand in front of **one camera**; the app finds both faces and gives each a tile. Everything they say is transcribed live.

| Part | What happens |
|---|---|
| **1. Without ContextGiver** | "Eish, the system crashed again, né? I'll phone the server okes just now." / "Sorry? We have a memory leak. I need a rollback before 14:00." / "Hayibo, what do you mean by rollback? Let's turn our agents on." Nobody understands anybody. |
| **2a. Context messages** | The agents appear. In the middle the jury sees them exchange context cards, intent, questions and answers. Sifiso reads: *"Milosz found the problem and needs to restore the old version by 2 pm. Do you approve? Milosz is neurodivergent, so short answers aren't rude."* |
| **2b. Voice translation** | Miłosz switches to Polish mid-sentence. Sifiso hears, in Miłosz's own voice: *"It takes about 10 minutes. The new shop version overloaded the server."* Sifiso's "just now" reaches Miłosz as *"Yes. I will inform the customers before 13:30."* |

The adaptation works both ways: **Miłosz does not have to mask, and Sifiso does not have to guess.**

## Why this is not a translator

| Today | What it does | What ContextGiver adds |
|---|---|---|
| Teams Interpreter, DeepL Voice | live speech translation | meaning, not words; culture, expertise and personal context |
| Grammarly and tone rewriters | help the writer polish text | adapts to each *listener's* context, in both directions |
| | | agent-to-agent handshake and clarification loop before anything reaches you |

In 2026 we had read receipts. In 2036 we have **understood** receipts.

## Trust by design

- Context comes only from each person's own profile, never from assumptions about nationality.
- A personal trait such as neurodiversity is shared only if the person adds it and chooses who sees it.
- No emotion recognition (banned at work under EU AI Act Art. 5(1)(f)); a mood is only what a person sets.
- Everyone is told the conversation is AI-assisted and that adapted voices are AI-generated (AI Act Art. 50). Voices are cloned only with consent.
- Numbers, times and commitments are locked; the original words stay visible.
- Built to run with data kept in the EU.

## Business

B2B. Sold to companies through WorldDirect and A1 as a layer on top of the calls, meetings and chats they already run (telephony, UC, Teams, Meet). Each employee keeps one context profile across every channel. First fit: international teams and support desks where misunderstandings cost time and customers.

## Proof of concept: what is built

- Browser app (React, Vite, TypeScript, Tailwind) in [`dashboard/`](dashboard/).
- **One camera, two faces:** MediaPipe face detection runs locally in the browser (no cloud), mirrored and auto-cropped into two tiles.
- **Live transcription:** browser speech recognition (English, and Polish for the language switch), fuzzy-matched to the script so the demo survives misheard words.
- **Agents and protocol:** owner context, handshake, intent, clarify, verify, deliver, animated between the tiles. Press **A** for the architecture view.
- **Voices:** ElevenLabs text to speech; Part 2b lines in each speaker's cloned voice (with consent).
- For stage reliability the agent messages of the demo are scripted; in the product each step is an LLM call with both context cards.

### Run it

```bash
cd dashboard
npm install
npm run dev        # open http://localhost:5173 in Chrome, click "Join now", allow camera and microphone
```

Keys: Space next line · T ContextGiver · A architecture · D debug · R restart.

## Roadmap

Wearables and earbuds, more than two people, sign language and more personal layers, email and chat as outputs, understood receipts with calendar follow-ups, agents that answer simple requests on their own.

## Team

Team KLUSKI, START Innsbruck AI Hackathon 2026.
