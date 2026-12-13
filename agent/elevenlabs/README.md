# ElevenLabs personal agents

Two ElevenLabs Agents, one per listener, created on 12 Dec 2026. Each listens to the OTHER person and tells its owner what that person meant.
The adapted line is spoken in the speaker's voice (stock voices for now; swap in the team members' cloned voices once recorded with consent).

| Agent | Listens to | Voice (stock) | Agent id | Talk to it |
|---|---|---|---|---|
| Piotr's agent (hears Thabo) | Thabo | Travis, South African English (`xvDjI8KMgjF1nCoPoNKX`) | `agent_8701m9n13jn4e8wb5rtj6qmcefd0` | https://elevenlabs.io/app/talk-to?agent_id=agent_8701m9n13jn4e8wb5rtj6qmcefd0 |
| Thabo's agent (hears Piotr) | Piotr | Amir, Polish accent (`lh3DpiIvYKliryahXrpY`) | `agent_4101m9n13qxsfd0b1r0bdmj7tbvf` | https://elevenlabs.io/app/talk-to?agent_id=agent_4101m9n13qxsfd0b1r0bdmj7tbvf |

Files:
- `piotr-agent-prompt.md`, `thabo-agent-prompt.md`: the exact system prompts in the agents. Edit here first, then paste into ElevenLabs.
- `shared-rules.md`: guardrails both prompts include.
- Context cards: `../cards/*.json` (data contract in `AGENTS.md`).

Quick test (Piotr's agent, you play Thabo):
1. "The client is keen. Could your team maybe have a look at the integration at some point? No pressure, we'll sort the details just now." -> it should ask "By when do you need it?"
2. "End of the week." -> "For Piotr: ... deadline Friday ..."
3. "Receipt." -> understood receipt.

Test for Thabo's agent (you play Piotr): "Not possible. Their API has no OAuth and a rate limit of 100 requests a minute. We need middleware. Three sprints."
