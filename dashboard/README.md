# dashboard/

Frontend shown in the demo: React + Vite + TypeScript + Tailwind CSS.

Not created yet. Once it is:

```bash
cd dashboard && npm install && npm run dev
```

The dashboard reads tickets from the n8n GET webhook (`VITE_N8N_READ_URL`) and never talks to Google directly.
With `VITE_USE_MOCK=true` it uses `src/mock/tickets.json`, so it can be built before n8n is ready.
