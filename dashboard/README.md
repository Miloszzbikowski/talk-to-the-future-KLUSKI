# dashboard/: ContextGiver scripted demo

Call screen for the live pitch. Two people speak the scripted lines live; the app recognises each line,
instantly plays the pre-generated ContextGiver line (in the speaker's voice) to the other person and shows the "Context" note.
No LLM or TTS runs during the demo, so there is no waiting.

## Run

```bash
cd dashboard
npm install
npm run dev        # http://localhost:5173  (open in Chrome or Edge, allow the microphone)
```

## Voice clips (do this once, before the pitch)

The clips live in `public/audio/turn-1.mp3` … `turn-8.mp3`. Generate them with ElevenLabs:

```bash
# needs ELEVENLABS_API_KEY in ../.env or dashboard/.env (never committed)
npm run audio            # only missing clips
npm run audio -- --force # regenerate all, after changing a line in src/script.json
```

While `npm run dev` runs, missing clips are also generated automatically on Connect (key read on the server side, never sent to the browser).
Commit the mp3 files so every laptop has them. If a clip is missing and there is no key, the browser's own voice reads the line.

Voices: Sifiso's lines use Travis (South African English), Milosz's lines use Amir (Polish accent). Change `voice_id` in `src/script.json`, for example to cloned team voices, then regenerate with `--force`.

## Presenting

- Click **Connect** (or press Space). The context handshake shows, then the call starts listening.
- The speaker's tile glows. Say the line; as soon as most of it, including its last word, has been heard, ContextGiver speaks.
  The mic is paused while ContextGiver speaks, so it never hears itself.
- After the last line the understood receipt appears.

Keys (a presentation clicker works too):

| Key | Action |
|---|---|
| Space, →, Enter, PageDown | Advance: trigger the current line if recognition missed it, or skip the playing clip |
| ←, PageUp | Go back one line |
| M | Microphone on/off (off = fully manual demo with the clicker) |
| D | Debug bar: expected line and what the mic heard |
| R | Reset to the start |

URL options: `?debug` shows the debug bar from the start, `?lang=en-ZA` changes the recognition language (default `en-US`).

## Notes for a noisy room

- Speech recognition is Chrome/Edge Web Speech and needs internet. If the venue network fails, press M and drive it with the clicker.
- Use a headset or lapel mic close to the speakers, and keep the laptop speaker volume up so the room hears ContextGiver.
- Rehearse with `?debug` to see what the mic hears; add words it often mishears to `ALIASES` in `src/matcher.ts`.

## Files

- `src/script.json`: personas, the 8 turns (said, adapted, context) and the receipt. Edit lines here.
- `src/matcher.ts`: fuzzy line detection.
- `src/App.tsx`: the screens.
- `scripts/`: ElevenLabs clip generation.
