# Partner tools: summary

*Summary of the "Partner tools" PDF handed out on 12 December 2026. All partner tools are optional. Personal coupon codes and claim forms are given out on site; do not commit them to this repo (it is public).*

## Which tool for what

| If you want to | Use |
|---|---|
| Add speech or a voice agent | ElevenLabs |
| Run steps automatically and connect apps | n8n |
| Take notes on conversations and ask questions about them | Granola |
| Set up an AI phone assistant | fonio.ai |
| Build a web app or website | Lovable |

**ElevenLabs vs fonio.ai:** ElevenLabs lets you design your own voice agent for a website, phone or WhatsApp: more control, more setup. fonio.ai gives a ready assistant, mainly for phone calls, running within minutes, with less control.

**Combinations that work well:**
- Lovable + ElevenLabs: voice inside your app, through Lovable's ElevenLabs connector.
- ElevenLabs or fonio.ai + n8n: the agent starts a workflow during the conversation.
- Granola + ChatGPT or Claude: use meeting notes inside your AI assistant.
- Lovable + n8n: your app sends data to an n8n workflow.

## ElevenLabs

- Voice agents that listen, answer and take actions (for example booking a meeting). Website, phone, WhatsApp and, with some setup, Microsoft Teams.
- Text to speech in 90+ languages with 10,000+ voices, including multi-speaker dialogue; design a new voice or clone your own.
- Speech to text from a file or live, with speaker detection. Dubbing into other languages in the original voices. Music, sound effects, voice changer, noise removal.
- No code needed for ElevenCreative (web app) or ElevenAgents. Everything is also available through the API.
- Start: open ElevenAgents, create an agent from a template or from scratch, write its first message and job, pick a voice and language, test in the browser, then embed or share a link.
- Free: one month of the Creator plan, 131,000 credits (worth $22) per participant. Redeem through the ElevenLabs Discord, channel #coupon-codes, using the email you applied with.
- Prizes: overall winning team gets 3 months of Pro per member ($297 each). Best project built with ElevenLabs gets 3 months of Scale per member ($897 each); you must answer yes to "Did you use ElevenLabs in your project?" in the submission.
- Support: #hackathon-support on the ElevenLabs Discord during the event.
- Docs: elevenlabs.io/docs

## n8n

- Workflows from steps; once active, they run on their own every time they are triggered.
- Read from and write to 1,000+ apps (Gmail, Slack, Notion, ...). AI agent node that reads text, decides and uses connected apps. ChatGPT or Claude can start workflows or describe one to be built.
- Start: claim the free code first, sign up at n8n.io, create a workflow or import a template, add a trigger, test with a real example, then **switch the workflow to active** (an inactive workflow does not run on its own; check before the demo).
- Free: one month of n8n Cloud Pro. One licence per person, only for a new n8n Cloud subscription, redeem by 15 December 2026.
- Docs: docs.n8n.io · Templates: n8n.io/workflows · Forum: community.n8n.io

## Granola

- AI notepad for meetings: you type keywords, it listens and writes full notes. No bot joins the call. Audio is deleted afterwards.
- Transcribes in 32 languages. Answers questions across one or many meetings, with sources. Templates for note layouts, Recipes (saved prompts, for example a follow-up email). Share by team folder or link; usable inside ChatGPT, Claude and other AI tools.
- Desktop app for Mac and Windows (Zoom, Google Meet, Teams and more) and apps for iPhone, Android and Apple Watch for in-person conversations.
- Free: personal code at check-in, entered under Settings › Billing › Use coupon. It only works in the workspace where you enter it.
- Download: granola.ai/download

## fonio.ai

- AI phone assistant: answers calls, handles common questions, puts urgent callers through to the right person.
- Books slots during the call (for example Google Calendar), looks up or adds data in Google Sheets, or starts an n8n workflow during the call. Sends a transcript and summary after every call.
- The same assistant can run as a website chatbot or on WhatsApp. API available.
- Start: enter a website address and fonio builds a first assistant from it, adjust voice, greeting and tasks, then call it.
- Free: "Start Hack Test" accounts with 3,600 phone minutes, 400 web chats and 1,000 WhatsApp conversations. The START Innsbruck team hands out access links on the day. **Accounts are deleted on Monday 14 December 2026**, so export anything worth keeping.
- Help center: fonio.info/de · API docs: app.fonio.ai/api/docs

## Lovable

- Builds web apps from a plain-language description, including interface, database, login and integrations, as editable code.
- Change by chatting, plan in Plan mode, or click an element to restyle it. Lovable Cloud adds database, login and AI features. Connectors include payments, Telegram and ElevenLabs. Code syncs to GitHub.
- Start: describe who the app is for and its main screens, iterate in small steps on the preview, click Publish and share the link.
- Free: Pro Plan 1 (100 credits) with an event code (on the PDF, not stored here). Redeem before the event ends, checkout in euros; card details may be requested and you can cancel right after activation.
- Docs: docs.lovable.dev · GitHub integration: docs.lovable.dev/integrations/github

## Note

Thrad, listed as a partner in earlier research, is not in the Partner tools PDF.
