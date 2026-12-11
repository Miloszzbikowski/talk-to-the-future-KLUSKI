# n8n/

Automation (n8n Cloud). Only n8n reads and writes the Google Sheet.

Put here:
- Exported workflow JSON files, one per workflow
- `webhooks.md`: each webhook's method, purpose, the `.env` variable that holds its URL, and an example payload

Workflows we need:
- POST webhook: the agent sends a ticket, n8n appends a row to the Sheet
- GET webhook: the dashboard asks for tickets, n8n returns Sheet rows as JSON

Payloads follow the data contract in the root `CLAUDE.md`. Do not commit real webhook URLs or credentials.
