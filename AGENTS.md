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
- Our one-sentence solution: TODO
- Demo scenario (the exact 3-minute flow we show the jury): TODO

> **Check our idea against the brief first.** This repo was scaffolded before kick-off for a voice-agent ticket-triage idea (`agent/`, `n8n/`, `dashboard/`, `supabase/` and the data contract below). That was a guess at the challenge, not the brief. Before building further, the team must check the idea against "Communication 2036": 55% of the score is creativity and future vision, and "adding an AI feature alone is not a vision of the future", so a better 2026 hotline is unlikely to score well on its own. Keep, reframe or replace the idea as a team decision, then fill in the solution and demo scenario above. The stack and data contract below stay valid only if the idea stays.
> Code written before the event does not count, so nothing built before 12 December may be presented as our work.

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
- Voice agent: ElevenLabs Agents (alternative: fonio.ai if the challenge is phone-first and German-language).
- Automation and actions: n8n Cloud. The agent calls n8n through webhook tools.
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
Caller -> ElevenLabs agent -> n8n webhook (POST) -> Supabase insert -> n8n returns ticket id -> agent reads it out
Dashboard -> Supabase select + Realtime subscription -> dashboard UI

## Repo layout
| Folder | Area | Contents |
|---|---|---|
| `agent/` | Voice agent | System prompt, first message, FAQ / knowledge base, tool definitions, test scripts |
| `n8n/` | Automation | Exported n8n workflow JSON, webhook URLs and payload docs |
| `dashboard/` | Frontend | React app shown in the demo |
| `supabase/` | Data | `schema.sql`: table, RLS policy, Realtime, seed rows |
| `pitch/` | Business & pitch | Pitch outline, demo script, market numbers with sources, Q&A prep |

Roles and owners: TODO, assigned at kick-off.

## Data contract (update at kick-off, then keep stable)
All parts must use exactly these field names. Example for a call ticket:
```json
{
  "id": "number (set by the database, short so the agent can read it out)",
  "created_at": "ISO 8601 timestamp (set by the database)",
  "caller_name": "string",
  "language": "en | de",
  "intent": "string (one of the intents below)",
  "summary": "string, 1-2 sentences",
  "urgency": "low | medium | high",
  "handed_to_human": "boolean",
  "status": "new | in_progress | done"
}
```
Intents: TODO (3-5 max, for example `report_issue`, `check_status`, `book_appointment`, `talk_to_human`).
Values are lowercase as listed. n8n normalises what the agent sends (for example "Medium" -> `medium`) before inserting.
The schema lives in `supabase/schema.sql`; change it through a pull request.
Changing the contract is a shared change: branch and pull request (see "Git workflow").

## Environment variables
Secrets live in `.env` only (gitignored). Never commit keys, never paste them into code or docs.
Keep `.env.example` up to date with variable names and empty values:
- `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID`
- `N8N_WEBHOOK_URL` (POST, agent writes tickets)
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (dashboard; Vite only exposes variables prefixed `VITE_`)
- `VITE_USE_MOCK` (`true` = dashboard uses `dashboard/src/mock/tickets.json`)
- Never put the Supabase secret key (`sb_secret_...`) in `.env`, the repo or the frontend. It belongs only in the n8n credential.

## Voice agent rules (agent/)
- First sentence must say it is an AI assistant (EU AI Act Art. 50 transparency, in force since 2 August 2026).
- Short answers: 1-2 sentences, one question at a time. No lists, links or long explanations in speech.
- Answer only from the provided FAQ. If unsure, say so and offer a human.
- Always offer handover to a human when the caller asks, is upset, or the request is out of scope.
- Repeat collected details back to the caller before saving them.
- Say "one moment, let me check" before any tool call.
- Support English and German.
- Keep the system prompt as a text file in `agent/` so the team can review changes in git.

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
- Mock data first, so no part waits for another. `tickets` is seeded with sample rows; the dashboard runs with `VITE_USE_MOCK=true` until it is connected to Supabase.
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
Structure, 6-8 slides: problem, who it affects, solution (live demo), how it works, business model (B2B via WorldDirect/A1), market, compliance (EU AI Act, data in the EU), next steps and team.
- Every number on a slide needs a source in `pitch/sources.md`.
- Live demo runs in the browser, not over a real phone line. Keep a backup recording.
- Copy style: British English, plain sentences, no em-dashes.
