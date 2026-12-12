# Talk to the Future: AI Hackathon

> This file holds the project instructions for every AI coding agent we use.
> Codex reads `AGENTS.md` directly. Claude Code reads `CLAUDE.md`, which only imports this file.
> Edit `AGENTS.md`, never `CLAUDE.md`, so both tools always see the same rules.

Team project for the START Innsbruck "Talk to the Future" AI hackathon.
Saturday 12 December 2026, Campus Technik, University of Innsbruck.
Team of 4. All code, comments, commits, docs and UI copy are in English.

## The event
- Theme: the future of communication.
- Challenge partner: WorldDirect. Challenge: "Communication 2036" (see "Challenge" below; full official text in `research/challenge.md`).
- Format: one day, 8 hours of building, then evening pitches to a jury. Winners announced at 21:00.
- **Submission deadline: 18:00.** One submission per team on the event page under "Your submission". Any member can edit it until 18:00, then it locks. No late submissions.
  - Required: project name, tagline (one line), description (problem, solution, how we built it), pitch deck link (anyone with the link can open it), demo link (video, live app or clickable prototype), and whether we used ElevenLabs (only "yes" teams can win the ElevenLabs prize).
  - Optional: demo video link, repository link, anything else for the jury.
  - Every team member must be in our team on the website, or they are not part of the submission.
- **Pitch: from 19:00.** 3 minutes of pitching, then 2 minutes of jury questions. If we tick "We pitch from our own laptop" we can show the live demo and/or the deck; otherwise the organisers show only our deck.
- Prizes: 1st EUR 300, 2nd EUR 200, 3rd a one-day Axamer Lizum ski pass per member. Extra ElevenLabs prizes: overall winner gets 3 months Pro per member; best ElevenLabs project gets 3 months Scale per member.
- Help on site from WorldDirect: Georg Rinnhofer (Head of Market Telecommunications), Philipp Kalb (Head of Technology Telecommunications), Mario Raunig (Marketing).

## Challenge: Communication 2036
- Problem statement from WorldDirect: it is 2036 and we look back at 2026, when people typed messages, wrote emails, missed calls, sat through meetings just to exchange information, switched between apps and channels, and sometimes still used fax. Find a real everyday communication problem of 2026 (complicated, inefficient, frustrating or unnecessary), imagine how we will communicate in 2036, and bring our solution to life with a technical proof of concept. The goal is the better idea, not the most software.
- End user: open, we choose (professional, personal or in between).
- Constraints: none on medium, technology or use case. Only work created during the event counts. A PoC is required.
- Our one-sentence solution: every person has a personal agent that knows their context; when people connect, the agents exchange context so each person hears what the other **meant**, not only what they said, across nationality, department and expertise.
- Demo scenario: see "Demo scenario" under "Our idea" below.

> Code written before the event does not count, so nothing built before 12 December may be presented as our work.
> The repo was scaffolded before kick-off for a voice-agent ticket idea. That idea is dropped. Reuse its stack (ElevenLabs, n8n, Supabase, React) only where "Our idea" needs it.

## Our idea (agreed by the team on 12 Dec, before 12:30)
Name: TBD (no name chosen yet).

### Problem (2026)
How might we close the gap between what is said and what is meant, across cultures, departments and expertise?
- In business, people work in a shared language (usually English) but decode it by different rules: national culture (direct vs indirect, "a soft no"), regional English ("just now" in South Africa means later, not now), idioms carried over from a first language, and department jargon (MOQ, EXW, SSO, ROI) that other departments do not understand.
- Result: misunderstandings, extra rounds of clarifying questions and lost time. Translation tools translate words, not meaning.

### Insight
Everyone is foreign to someone: by nationality, by department, by generation, by the way their mind works. It is one problem with many layers, not many separate problems.

### Solution (2036)
- Every person has a **personal agent** that knows their context. It learns from use and is built in layers: nationality/culture, department/expertise, generation, and individual preferences that the person sets themselves.
- When people connect (call, meeting, message), their agents do a **context handshake**: each person agrees to connect, and the agents exchange context cards and agree the setting (for example "first price negotiation").
- During the conversation, every utterance travels with context. Each listener gets the message adapted to them, plus a short note of what was **not said** (implied meaning, a clarification of jargon).
- After the conversation, an **understood receipt** confirms what each side actually took away (who agreed to what, by when). In 2026 we had read receipts; in 2036 we have understood receipts.
- The agent adapts the form, never the content: it does not negotiate or decide for the person.

### Demo scenario (video-call style, about 60 seconds, all in English)
Two people on a browser video call. Nobody presses a button to talk: the app listens and detects when someone has finished speaking. The demo shows three gaps in one conversation: national difference (agreeing a deadline), expertise (IT to sales) and neurodiversity (autism). Personas (rename to fit the team):
- **Thabo**, South Africa, sales manager: relationship-first, South African English, not technical.
- **Piotr**, Poland, IT integration engineer: direct, technical. His own card says (self-declared): "I am autistic. I take words literally; please make requests, deadlines and whether something is optional explicit."

| Time | What happens | What the other person's panel shows |
|---|---|---|
| 0-8 s | Both click Connect | Two context cards (Piotr's self-declared note visible to Thabo); agents set the scene: "internal request, client integration" |
| 8-22 s | Thabo: "The client is keen. Could your team maybe have a look at the integration at some point? No pressure, we'll sort the details just now." | Piotr: "Request: assess the client integration. It is a real request, not optional. No deadline given; 'just now' in South African English means later, not immediately." Piotr's agent asks Thabo: "By when do you need it?" Thabo: "End of the week." Piotr sees: "Deadline: end of this week (Friday)." |
| 22-38 s | Piotr: "Not possible. Their API has no OAuth and a rate limit of 100 requests a minute. We need middleware. Three sprints." | Thabo: "He cannot finish it this week. The client's system needs an extra connecting layer built first, which takes three development cycles (sprints). His 'not possible' is a direct, honest answer, not rudeness." Literal line in grey. |
| 38-50 s | Thabo: "Eish, OK. Can you give the client something by Friday?" | Piotr: "Explicit question: can you deliver a smaller first step by Friday? Please answer yes or no, and what it would be." Piotr: "Yes. A written integration plan." |
| 50-60 s | Call ends | Understood receipt for both: "Piotr: written integration plan by Friday · full integration: three sprints · Thabo: updates the client". |

Pitch hook: "Same words. Different meanings." Point out that the adaptation works both ways: Piotr does not have to mask, and Thabo does not have to guess.

### Scope: build vs roadmap
| Build for the demo (must) | Build if time allows (should) | Roadmap slide only |
|---|---|---|
| Context cards for the 2 personas, including Piotr's self-declared note | Understood receipt read out by an ElevenLabs voice | Earbud/wearable hardware |
| Connect button and context handshake | "View original" toggle per line | Generations, more disabilities, sign language, more than two people |
| Video-call screen with automatic end-of-speech detection (no press-to-talk), speech to text | Calendar follow-up created from the receipt | Email and chat as output formats |
| One LLM step per utterance: adapted line per listener, "not said" note, grey literal line | | Agent answers simple requests by itself (for example sends a PDF) |
| Adapted line shown as text and spoken in the speaker's own cloned voice (ElevenLabs voice cloning of each team member, with their consent) | | Phone calls |

### Guardrails (say them in the pitch)
- The original words are always visible next to the adapted version.
- Numbers, dates, prices and commitments are never changed by the agent.
- Context comes from the person's own profile and history, never from stereotypes. A disability such as autism is only on a card if the person chose to add it, and they decide who sees it.
- No emotion recognition: the EU AI Act bans inferring employees' emotions at work (Art. 5(1)(f)). A mood or status is only what the person sets themselves.
- Everyone is told the conversation is AI-assisted (AI Act Art. 50). The adapted audio is a synthetic copy of the speaker's voice, so it is labelled as AI-generated (Art. 50(4)) and only cloned with the person's consent. Data stays in the EU (WorldDirect selling point).
- Input does not have to be voice: typing works too, so people who do not speak are not excluded.

### Competitors (checked 12 Dec 2026)
- Microsoft Teams Interpreter: live speech translation in meetings and 1:1 calls, can keep your voice; no cultural adaptation.
- DeepL Voice: live meeting translation.
- Grammarly Reader Reactions: predicts how a text lands with a chosen reader profile (role, not culture); text only.
- Tone rewriters (Slack, Superhuman and others): generic tone changes.
- Hackathon prototypes such as "Nuance" on Devpost: manual cultural friction check for pasted text.
- Our difference: they help the writer polish words; we adapt to each reader's own context, both ways, with a handshake between agents and an understood receipt.

### Open decisions (defaults until the team says otherwise)
Decided by the team on 12 Dec (12:30):
- Demo: two people; it shows a national difference (agreeing a deadline), an expertise gap (IT to sales) and autism.
- Format: like a video call, with no press-to-talk. Speech end is detected automatically.
- Email is not in the demo; roadmap only.
- Voice: the listener hears the adapted line in the speaker's own voice (cloned with ElevenLabs from each team member, with consent), not a generic voice.

Still open (defaults apply):
- Name: none yet.
- Roles and owners.
- Video: real webcam tiles or avatars. Default: local webcam tiles if they work quickly, otherwise avatars. No video is sent between computers; only text and audio results go through Supabase.
- Speech end detection: default is a simple silence detector in the browser that sends each finished utterance to speech to text. Use real-time streaming only if it works within an hour.

## Judging criteria
The best idea for the future of communication wins, not the best software: 75% idea, vision and value; 15% proof of concept; 10% pitch.
Each juror scores every criterion 0 to 5 (0 not met, 1 weak, 2 fair, 3 good, 4 very good, 5 outstanding). Score per criterion = points / 5 x weight; total 0 to 100.

| Criterion | Weight | What the jury asks |
|---|---|---|
| Creativity & Originality | 30% | How surprising, unusual and original is the idea? Unusual approaches and new combinations score high. |
| Innovation & Future Vision | 25% | How boldly does it go beyond today's ways of communicating? Adding an AI feature alone is not a vision of the future. |
| Problem Relevance & Value | 20% | Is the 2026 problem relevant and easy to understand, and is the benefit clear? |
| Technical Proof of Concept | 15% | Does the PoC convincingly show the core idea? A working demo is enough. Code quality, scalability and production readiness are not assessed. |
| Presentation & Wow Factor | 10% | A clear, memorable, engaging problem-solution story. |

Key question for the jury: is this an idea that could make us wonder in 2036 why we were still communicating in such a cumbersome way in 2026?

## Hackathon rules
- A technical proof of concept is required. It does not need to be production-ready.
- Start from a real communication problem of 2026 and show a solution for 2036.
- No restrictions on medium (speech, text, video, gestures, thoughts, something new), who talks (human to human, human to machine, machine to machine), technology or use case.
- Only work created during the event counts. Prepared ideas are fine; code written beforehand is not.
- Open-source libraries, public APIs and existing tools are allowed if we respect their licences. Partner tools are optional (summary in `research/partner-tools.md`).

## About WorldDirect (context for product decisions)
- Software and IT infrastructure company, 100% subsidiary of A1 Telekom Austria, HQ in Sistrans near Innsbruck.
- Sectors: telecommunications, energy, healthcare, finance, real estate, public sector.
- Communication products: UC Flow (graphical call-flow manager for phone systems), Hosted Communication Service (cloud telephony), CCS (Cloud Communication Service), UC Weave (connects data sources to communication systems).
- They care about security and digital sovereignty (ISO 27001, NIS-2, DORA). Keeping data in the EU is a selling point.
- Their customers are businesses and institutions, so our solution should be sellable B2B through WorldDirect/A1.

## Knowledge base (read before deciding)
`research/knowledge-base.md` holds verified, sourced research compiled on 11 Dec 2026: EU AI Act and GDPR rules for voice agents, Austrian call-recording and accessibility law, pitch statistics, WorldDirect/A1 facts, reference cases, tool limits and build gotchas for ElevenLabs, n8n and Supabase.
- `research/challenge.md` holds the full official challenge text, rules and judging criteria. `research/partner-tools.md` summarises the partner tools.
- The knowledge base was written before kick-off for a voice-agent idea. Where its event facts differ (for example prizes), `research/challenge.md` wins.
- Before product, architecture, compliance or pitch decisions, read the relevant section (search by heading; do not load the whole file if one section answers the question).
- Use numbers only from that file or from a new official source you cite. Never invent statistics.
- Respect its labels: [PROJECTION], [INFERENCE], [GAP], [MEDIA], [VENDOR].

## Stack
- Speech: ElevenLabs speech to text (input) and text to speech in each speaker's own cloned voice (record a short sample of each team member early; fallback: one distinct stock voice per persona). ElevenLabs Agents only if we need a conversational agent; the demo does not.
- Adaptation: one LLM call per utterance, with the speaker's and each listener's context card in the prompt. It runs in an n8n webhook or in the app; keep the prompt as a text file in `agent/`.
- Automation and actions: n8n Cloud, optional (for example the calendar follow-up).
- Data store: Supabase (Postgres), project `dzqzmgcoyzonfjdfjkmh` in an EU region (Ireland, eu-west-1), table `public.tickets`. Schema is already applied and seeded with 3 sample rows.
  - n8n writes rows with the Supabase node using the secret key (`sb_secret_...`). The secret key bypasses Row Level Security, so it lives only in the n8n credential.
  - RLS is on. The `anon` role may only `select` (demo data only, no real personal data).
  - Realtime is enabled on `tickets`, so new rows appear in the dashboard without polling.
  - Fallback if Supabase fails on the day: n8n data table.
- Dashboard: React + Vite + TypeScript + Tailwind CSS, built with Claude Code or Codex in `dashboard/`.
  Reads `tickets` directly with `@supabase/supabase-js` and the publishable key, and subscribes to Realtime inserts.
  Do not read data through n8n webhooks: every webhook call counts as an n8n execution (trial cap: 1,000).
- Partner tools (all optional): ElevenLabs, n8n, Lovable, fonio.ai, Granola. What each does and what is free: `research/partner-tools.md`.

## Data flow
Speaker talks; the browser detects the end of the utterance -> ElevenLabs speech to text -> LLM step (speaker card + listener cards) -> Supabase insert into `utterances` -> Realtime -> each listener's browser shows the adapted line and plays it with ElevenLabs text to speech
End of call -> LLM step builds the understood receipt from all utterances -> shown to everyone

The old ticket flow (caller -> agent -> n8n -> `tickets`) is no longer used. Leave `tickets` in place; do not build on it.

## Repo layout
| Folder | Area | Contents |
|---|---|---|
| `agent/` | Agents | Adaptation prompt, context cards for the personas (JSON), demo script lines, test inputs |
| `n8n/` | Automation | Exported n8n workflow JSON, webhook URLs and payload docs |
| `dashboard/` | Frontend | React app shown in the demo: call screen with Connect, press-to-talk and the per-listener panel |
| `supabase/` | Data | `schema.sql`: table, RLS policy, Realtime, seed rows |
| `pitch/` | Business & pitch | Pitch outline, demo script, market numbers with sources, Q&A prep |

Roles and owners: TODO, the team decides (suggested split: voice and ElevenLabs, LLM prompt and context cards, call screen UI, pitch and deck).

## Data contract (proposed 12 Dec, confirm before changing `supabase/schema.sql`)
All parts must use exactly these field names. Values are lowercase where listed.

Context card (one per persona; can live as JSON in `agent/cards/` for the demo):
```json
{
  "id": "string, for example lucia",
  "display_name": "string",
  "country": "string, for example Spain",
  "department": "string, for example procurement",
  "expertise": "string, short description of what jargon they know",
  "communication_style": "string, for example relationship-first, indirect",
  "notes": "string, anything the person chose to share"
}
```
Utterance (one row per thing said; table `public.utterances`, Realtime on):
```json
{
  "id": "number (set by the database)",
  "created_at": "ISO 8601 timestamp (set by the database)",
  "call_id": "string",
  "speaker_id": "string, a context card id",
  "original_text": "string, what was said (speech to text)",
  "adaptations": "JSON object keyed by listener id: { adapted_text, not_said, literal_text }"
}
```
Understood receipt: `{ "call_id": "string", "items": [ { "who": "card id", "what": "string", "by_when": "string or null" } ] }`.
Changing the contract is a shared change: branch and pull request (see "Git workflow").

## Environment variables
Secrets live in `.env` only (gitignored). Never commit keys, never paste them into code or docs.
Keep `.env.example` up to date with variable names and empty values:
- `ELEVENLABS_API_KEY` (speech to text and voices; never expose it in the frontend, call ElevenLabs from n8n or a server function)
- `N8N_WEBHOOK_URL` (POST, adaptation step, if it runs in n8n)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (dashboard; Vite only exposes variables prefixed `VITE_`)
- `VITE_USE_MOCK` (`true` = the call screen uses canned utterances so the UI can be built before the pipeline works)
- Never put the Supabase secret key (`sb_secret_...`) in `.env`, the repo or the frontend. It belongs only in the n8n credential.

## Agent rules (agent/)
- Tell everyone at the start that the conversation is AI-assisted (EU AI Act Art. 50).
- Adapt form, never content: keep every number, date, price, name and commitment exactly as said.
- Always return the literal line alongside the adapted line.
- Adapted lines are short: 1-2 sentences. The "not said" note is one sentence or empty.
- If the meaning is unclear, ask the speaker one clarifying question instead of guessing.
- Use only what is in the context cards and the conversation. No stereotypes beyond the card, no inferred emotions or health conditions.
- Keep the prompt and the cards as text files in `agent/` so the team can review changes in git.

## Git workflow
- Small changes inside the area you are working on: commit straight to `main`. Run `git pull --rebase` before `git push`.
- Use a branch and a pull request when you:
  - change shared files (`AGENTS.md`, `CLAUDE.md`, the data contract, `.env.example`, root config),
  - edit an area someone else is currently working on,
  - make a change bigger than about one hour of work.
- Branch names: `feature/short-name` or `fix/short-name`.
- Keep branches short-lived: merge within about an hour. One teammate takes a quick look, then merge.
  `gh pr create --fill` to open, `gh pr merge --squash --delete-branch` to merge.
- Commit messages: short, imperative, in English (for example "Add ticket list to dashboard").
- From feature freeze onwards, everything is merged and the demo runs from `main`.

## How we work
- Demo over completeness. Build only what the demo scenario needs.
- Mock data first, so no part waits for another. The call screen runs with `VITE_USE_MOCK=true` and canned utterances until the speech and LLM pipeline works.
- Keep it simple: no auth, no complex infrastructure, no new framework without asking the team.
- Sync every 60-90 minutes: what works, what blocks, what we cut.
- Feature freeze at 17:00, so the submission is complete before it locks at 18:00. After that: bug fixes, demo rehearsal and a backup screen recording only.

## Instructions for AI coding agents (Claude Code and Codex)
- Before larger changes, propose a short plan and wait for a go-ahead.
- Show evidence when something is done: the command you ran and its output, or a screenshot. "It works" is not enough.
- Prefer the simplest working solution over a clean architecture. This is a one-day prototype.
- Ask before adding a dependency or changing the data contract.
- Do not read or print `.env`. Use `.env.example` for variable names.
- Team members use different agents. Do not rely on tool-specific files or features (for example `.claude/` or `.codex/`) for anything the whole team needs; put shared rules in this file.
- If a change touches shared files or an area someone else is working on, create a branch and open a pull request instead of pushing to `main`.

## Commands
- Dashboard (once created): `cd dashboard && npm install && npm run dev` (Vite dev server, default http://localhost:5173)
- TODO: add other commands as the project grows.

## Pitch (pitch/)
Hard limit: 3 minutes of pitching, then 2 minutes of questions. The deck link must open for anyone with the link and be in the submission by 18:00.
Structure, 6-8 slides: problem ("same words, different meanings"), insight (everyone is foreign to someone), solution and live demo, how it works (agents, handshake, understood receipt), why it is not a translator (competitors), business model (B2B via WorldDirect/A1), trust and compliance (guardrails, EU AI Act, data in the EU), roadmap and team.
- Every number on a slide needs a source in `pitch/sources.md`.
- Live demo runs in the browser, not over a real phone line. Keep a backup recording.
- Copy style: British English, plain sentences, no em-dashes.
