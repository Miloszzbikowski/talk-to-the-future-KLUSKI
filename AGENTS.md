# Talk to the Future: AI Hackathon

> This file holds the project instructions for every AI coding agent we use.
> Codex reads `AGENTS.md` directly. Claude Code reads `CLAUDE.md`, which only imports this file.
> Edit `AGENTS.md`, never `CLAUDE.md`, so both tools always see the same rules.

Team project for the START Innsbruck "Talk to the Future" AI hackathon.
Saturday 12 December 2026, Campus Technik, University of Innsbruck.
Team of 4. All code, comments, commits, docs and UI copy are in English.

## The event
- Theme: the future of communication.
- Challenge partner: WorldDirect. The concrete challenge is revealed at kick-off (see "Challenge" below).
- Format: one day, about 8 hours of building, then evening pitches to a jury. Winners announced at 21:00.
- Deliverables: a working prototype plus a short pitch with a live demo.
- Judging criteria, pitch length and submission format: TODO, fill in after kick-off.

## Challenge (fill in at kick-off)
- Problem statement from WorldDirect: TODO
- End user (who calls / who uses it): TODO
- Constraints (their APIs, data, telephony, language): TODO
- Our one-sentence solution: TODO
- Demo scenario (the exact 3-minute flow we show the jury): TODO

## About WorldDirect (context for product decisions)
- Software and IT infrastructure company, 100% subsidiary of A1 Telekom Austria, HQ in Sistrans near Innsbruck.
- Sectors: telecommunications, energy, healthcare, finance, real estate, public sector.
- Communication products: UC Flow (graphical call-flow manager for phone systems), Hosted Communication Service (cloud telephony), CCS (Cloud Communication Service), UC Weave (connects data sources to communication systems).
- They care about security and digital sovereignty (ISO 27001, NIS-2, DORA). Keeping data in the EU is a selling point.
- Their customers are businesses and institutions, so our solution should be sellable B2B through WorldDirect/A1.

## Knowledge base (read before deciding)
`research/knowledge-base.md` holds verified, sourced research compiled on 11 Dec 2026: EU AI Act and GDPR rules for voice agents, Austrian call-recording and accessibility law, pitch statistics, WorldDirect/A1 facts, reference cases, tool limits and build gotchas for ElevenLabs, n8n and Supabase.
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
- Partner credits available: ElevenLabs, n8n, Lovable, fonio.ai, Granola, Thrad.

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
- Feature freeze 2 hours before pitches. After that: bug fixes, demo rehearsal and a backup screen recording only.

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
Structure, 6-8 slides: problem, who it affects, solution (live demo), how it works, business model (B2B via WorldDirect/A1), market, compliance (EU AI Act, data in the EU), next steps and team.
- Every number on a slide needs a source in `pitch/sources.md`.
- Live demo runs in the browser, not over a real phone line. Keep a backup recording.
- Copy style: British English, plain sentences, no em-dashes.
