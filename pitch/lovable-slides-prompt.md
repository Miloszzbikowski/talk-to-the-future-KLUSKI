# Lovable prompt: Common Ground pitch slides

How to use:
1. Open lovable.dev, start a new project, switch to **Plan mode**.
2. Paste everything inside the box below as the first prompt. Let Lovable propose the plan, approve it.
3. Check the preview, fix details in small follow-up prompts (see "Follow-up prompts" at the end).
4. Click **Publish** and put the link in the submission as the pitch deck link (anyone with the link can open it).
5. Record the video call demo, upload it (YouTube unlisted, Google Drive or Loom) and paste the link into slide 7 with the follow-up prompt.

---

```
Build a full-screen presentation web app (a pitch deck) for a 3-minute hackathon pitch. No login, no database, no backend. Single page, slides navigated with arrow keys, space, click and swipe. 16:9 slide frame centred on a dark background, scales to any screen. Show small progress dots at the bottom. Press "N" to toggle presenter notes under the slide, "F" for fullscreen. Each slide animates in softly (fade and slight rise, 400 ms). Everything in British English. No em-dashes anywhere.

PRODUCT
Name: Common Ground
Tagline: Say it your way. Be understood as you meant it.
Event: Talk to the Future, WorldDirect challenge "Communication 2036", 12 December 2026.

DESIGN
- Colours: deep ink #1B1F3B (dark slides, main text), white #FFFFFF, soft lavender #EEF0FA (cards on light slides), coral #FF6B5B (accent: problems, the "heard" wrong meaning), periwinkle #7C83FD (second accent), teal #2EC4B6 (understood, success), amber #FFB347 (clarifying question).
- Fonts: Inter or a similar clean sans-serif. Titles 44-56px bold, body 20-24px. Left-align body text.
- Visual motif used across the deck: two overlapping translucent circles (coral and periwinkle), the overlap is "what is meant". On the title slide they slowly drift together until they overlap. Reuse a small version on the closing slide.
- Dark slides: 1, 4, 5, 12. All others light (white background, lavender cards).
- No stock photos. Use simple line icons (lucide-react).
- Every number on a slide has a small grey source line under it (14px).

SLIDES

Slide 1 (dark). Title.
- Big: "Common Ground"
- Tagline in italic lavender: "Say it your way. Be understood as you meant it."
- Bottom small: "Talk to the Future · WorldDirect challenge · 12 December 2026"
- Animation: the two circles drift together; the label "what is meant" fades in where they overlap.
- Notes: "Nobody should be misunderstood. Our mission is to close the gap between what is said and what is meant."

Slide 2 (light). "We lose a day a week to being misunderstood"
- Three big stat cards side by side:
  1. "7.47 hours" / "a week that teams lose to poor communication, almost a full working day" / source: "Grammarly and The Harris Poll, 251 US business leaders, 2022"
  2. "25%" / "of working time spent just searching for answers" / source: "Atlassian State of Teams 2025, 12,000 knowledge workers"
  3. "40%" / "of US malpractice cases from 2014 to 2024 involved communication failures" / source: "Candello benchmarking report, Nov 2025"
- Bottom line in bold: "We have never had more ways to talk. We have never lost more time to misunderstanding."
- Notes: "These are the verified numbers. Europe doesn't even measure this: the last EU figure on the cost of language misunderstanding is from 2006."

Slide 3 (light). "We solved words. We never solved meaning"
- Four cards in a 2x2 grid. Each card has a small label and three rows: SAID / MEANT / HEARD (HEARD in coral, bold).
  1. ACROSS CULTURES: Said "Your design has three errors." / Meant "Let's fix it together by Friday." / Heard "You failed."
  2. ACROSS EXPERTISE: Said "There is a 5% risk." / Meant "It is safe to go ahead." / Heard "It is dangerous."
  3. ACROSS GENERATIONS: Said "Call me when you have time." / Meant "I miss you. Please call this week." / Heard "No rush."
  4. ON SOCIAL MEDIA: Said "Great job, really." / Meant "Honestly impressed." / Heard "Sarcasm."
- Bottom: "Every one of these is translated perfectly in 2026. And still misunderstood."

Slide 4 (dark). "We confirm everything except understanding"
- Four tiles in a row with icons: Parcel → "Tracked" (teal), Message → "Read" (teal), Data packet → "Delivered" (teal), Meaning → "Understood?" (coral, coral outline, gently pulsing).
- Bottom: "Communication today is one-way and stateless. Every message starts from zero, and nothing tells you whether it landed."

Slide 5 (dark). The 2036 vision. Title: "2036: communication without loss"
- Left column, big statement: "Context travels with every word."
- Right column, three short lines with icons:
  - "No more lost hours: every message arrives with the meaning it was sent with."
  - "No more starting from zero: every relationship remembers how you mean things."
  - "No more guessing: you know you were understood, not just read."
- Bottom quote in lavender: "In 2036 we will wonder why we ever sent words without their meaning."

Slide 6 (light). "How it works: a shared meaning layer"
- Three columns, each with an icon in a coloured circle:
  1. (book icon, periwinkle) "The dictionary of us": "Learns how two people or a team mean things. Both sides see it, confirm it and correct it. Personal, not stereotypes."
  2. (check icon, teal) "Understood receipts": "Not just seen, but understood as meant. When the gap is too big, it asks instead of rewriting."
  3. (eye icon, coral) "The unsaid, surfaced": "Spots the assumptions nobody says out loud and brings them up before they cause damage."
- Rounded pill at the bottom: "It never speaks for you · Both sides see everything · It asks, it doesn't assume"

Slide 7 (light). "Live: a video call with Common Ground"
- Large 16:9 video area on the left (about 65% width) showing a placeholder: two people in a video call with a subtle overlay. Make the video URL a single constant at the top of the file (VIDEO_URL) so it can be replaced with a YouTube or Loom embed later. If VIDEO_URL is empty, show the static mock-up described below.
- Static mock-up inside the video area: a video call with two tiles ("Anna, Vienna" and "Kenji, Osaka"). Under Anna's tile a live caption: SAID "Your design has three errors." Beside it a floating Common Ground panel with three rows that appear one after another (1 second apart): MEANT "Let's fix it together by Friday" (lavender), ASKS "Kenji, does this feel like criticism of you or of the design?" (amber), UNDERSTOOD "Both now mean the same thing" (teal with a check).
- Right column: a dark card titled "Dictionary of us: Anna and Kenji" with three entries that appear one by one:
  "'three errors'" = "focus on the work, not on you"
  "'we will consider it'" = "polite no"
  "'by Friday'" = "a firm deadline"
  and a small line: "Confirmed by both ✓"
- Notes: "Here we play our demo video: a real video call where Common Ground shows what was meant and checks it was understood."

Slide 8 (light). "Everywhere we talk"
- A horizontal row of six channel icons in lavender circles, each with a label: Video calls, Phone calls, Team chat, Email, Social media, Family messages. A thin line connects them to one shared "Common Ground" circle in the centre below (coral and periwinkle overlap motif).
- Text under it: "One meaning layer across every channel. Your context follows the relationship, not the app."
- Small line: "Social media: comments carry the intent they were written with, so fewer threads explode over a misread tone."

Slide 9 (light). "For the first time, machines can understand intent"
- Three big numbers:
  "1bn+" / "people use generative AI platforms every month" / source "DataReportal, Digital 2026"
  "150+" / "organisations back the agent-to-agent protocol A2A" / source "Linux Foundation, 2026"
  "50+" / "languages translated live inside a phone network" / source "T-Mobile, Feb 2026"
- Bottom card: "Words are being solved. Meaning is next, and nobody has built the layer that shares it."

Slide 10 (light). "A €41bn market. We start with WorldDirect"
- Left: three nested circles (TAM large lavender with border, SAM medium periwinkle, SOM small coral), bottom-aligned, labelled TAM, SAM, SOM.
- Right, three rows:
  TAM · WORLDWIDE: "€41bn" / "1.14 billion knowledge workers x €36 a year"
  SAM · EUROPEAN UNION: "€3.7bn" / "104 million EU workers on business communication tools"
  SOM · WORLDDIRECT FIRST: "€2.9m" / "80,000+ business connections on WorldDirect CCS, ready to switch on. Then A1 Group: €10.8m by year 5"
- Small grey footnote: "Price of €3 per seat per month, the 50% EU share and the A1 seat count are our assumptions. Sources: Gartner, Eurostat, WorldDirect, A1 Group."

Slide 11 (light). "Sold by the network that already carries the call"
- Left dark card: phone icon, big coral "80,000+", text "business phone connections already run on WorldDirect's CCS cloud telephony", small "Hosted in the EU. No transfer to third countries."
- Right: three lavender cards stacked:
  "Business add-on": "Per seat per month, inside WorldDirect telephony and Teams"
  "Vertical packages": "Hospitals, public sector, multinational teams"
  "Family and social tier, later": "Bundled into A1 mobile plans"

Slide 12 (dark). Close.
- Line 1 (white, big): "In 2026 we had a receipt for every parcel."
- Line 2 (coral, big): "None for being understood."
- Below: "Common Ground" and "Team KLUSKI", the small overlapping circles motif on the right.

Make all slide content live in one data file (src/slides.ts) so text can be edited easily. Keep the code simple.
```

---

## Follow-up prompts (paste one at a time if needed)

- "Set VIDEO_URL to <your YouTube or Loom link> and embed it on slide 7 with autoplay muted and controls."
- "Replace 'Team KLUSKI' on slide 12 with our names: <name 1>, <name 2>, <name 3>, <name 4>."
- "Make slide 2's numbers count up from zero when the slide appears."
- "Add a hidden backup slide after slide 12 with a comparison table: Translators / Writing assistants / Meeting note takers / Common Ground, columns 'What they do' and 'What they miss'."
- "Check every slide on a 1280x720 screen: nothing may overflow or overlap."

## Numbers used and their status

| Slide | Figure | Status |
|---|---|---|
| 2 | 7.47 hours a week | Verified on Grammarly's page (US vendor survey, leaders' estimate) |
| 2 | 25% of time searching | Verified on Atlassian's page (vendor) |
| 2 | 40% of malpractice cases | Verified on Candello's page (US) |
| 9 | 1bn+, 150+, 50+ | From search summaries, not re-verified |
| 10 | TAM, SAM, SOM | See `pitch/market-sizing.md`; price and two shares are our assumptions |
| 11 | 80,000+ connections | WorldDirect page, not re-verified today |
