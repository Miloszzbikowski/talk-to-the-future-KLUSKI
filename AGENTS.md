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

## Stack
- Voice agent: ElevenLabs Agents (alternative: fonio.ai if the challenge is phone-first and German-language).
- Automation and actions: n8n Cloud. The agent calls n8n through webhook tools.
- Data store: Google Sheet. Only n8n reads and writes it (Google Sheets node). Sheet columns match the data contract below.
- Dashboard: React + Vite + TypeScript + Tailwind CSS, built with Claude Code or Codex in `dashboard/`.
  The dashboard never talks to Google directly. It reads data from an n8n GET webhook that returns rows as JSON.
- Partner credits available: ElevenLabs, n8n, Lovable, fonio.ai, Granola, Thrad.

## Data flow
Caller -> ElevenLabs agent -> n8n webhook (POST) -> Google Sheet
Dashboard -> n8n webhook (GET) -> Google Sheet rows -> dashboard UI

## Repo layout
| Folder | Area | Contents |
|---|---|---|
| `agent/` | Voice agent | System prompt, first message, FAQ / knowledge base, tool definitions, test scripts |
| `n8n/` | Automation | Exported n8n workflow JSON, webhook URLs and payload docs |
| `dashboard/` | Frontend | React app shown in the demo |
| `pitch/` | Business & pitch | Pitch outline, demo script, market numbers with sources, Q&A prep |

Roles and owners: TODO, assigned at kick-off.

## Data contract (update at kick-off, then keep stable)
All parts must use exactly these field names. Example for a call ticket:
```json
{
  "id": "string",
  "created_at": "ISO 8601 timestamp",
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
Changing the contract is a shared change: branch and pull request (see "Git workflow").

## Environment variables
Secrets live in `.env` only (gitignored). Never commit keys, never paste them into code or docs.
Keep `.env.example` up to date with variable names and empty values:
- `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID`
- `N8N_WEBHOOK_URL` (POST, agent writes tickets)
- `VITE_N8N_READ_URL` (GET, dashboard reads tickets; Vite only exposes variables prefixed `VITE_`)
- `VITE_USE_MOCK` (`true` = dashboard uses `dashboard/src/mock/tickets.json`)
- `GOOGLE_SHEET_ID`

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
- Mock data first, so no part waits for another. Seed the Google Sheet with sample rows; the dashboard runs with `VITE_USE_MOCK=true` until the n8n read webhook works.
- Keep it simple: no auth, no complex infrastructure, no new framework without asking the team.
- Sync every 60-90 minutes: what works, what blocks, what we cut.
- Feature freeze 2 hours before pitches. After that: bug fixes, demo rehearsal and a backup screen recording only.

## Instructions for AI coding agents (Claude Code and Codex)
- Before larger changes, propose a short plan and wait for a go-ahead.
- Show evidence when something is done: the command you ran and its output, or a screenshot. "It works" is not enough.
- Prefer the simplest working solution over a clean architecture. This is a one-day prototype.
- Ask before adding a dependency or changing the data contract.
- Do not read or print `.env`. Use `.env.example` for variable names.
- If a change touches shared files or an area someone else is working on, create a branch and open a pull request instead of pushing to `main`.

## Commands
- Dashboard (once created): `cd dashboard && npm install && npm run dev` (Vite dev server, default http://localhost:5173)
- TODO: add other commands as the project grows.

## Pitch (pitch/)
Structure, 6-8 slides: problem, who it affects, solution (live demo), how it works, business model (B2B via WorldDirect/A1), market, compliance (EU AI Act, data in the EU), next steps and team.
- Every number on a slide needs a source in `pitch/sources.md`.
- Live demo runs in the browser, not over a real phone line. Keep a backup recording.
- Copy style: British English, plain sentences, no em-dashes.
