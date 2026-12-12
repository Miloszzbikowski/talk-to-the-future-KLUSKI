# Partner tools

*Transcribed from the official partner tools PDF, 12 December 2026. All partner tools are optional. Coupon codes, claim forms and QR codes are deliberately left out: the organisers asked us not to share them outside the event and this repo is public. Use the printed PDF for those.*

| If you want to | Use |
|---|---|
| Add speech or a voice agent | ElevenLabs |
| Run steps automatically and connect apps | n8n |
| Take notes on conversations and ask questions about them | Granola |
| Set up an AI phone assistant | fonio.ai |
| Build a web app or website | Lovable |

**ElevenLabs vs fonio.ai:** ElevenLabs lets you design your own voice agent for a website, phone or WhatsApp: more control, more setup. fonio.ai gives a ready assistant, mainly for phone calls, that runs within minutes, with less control.

**Tools that work well together**
- Lovable and ElevenLabs: voice inside your app, through Lovable's ElevenLabs connector.
- ElevenLabs or fonio.ai with n8n: the agent starts a workflow during the conversation.
- Granola with ChatGPT or Claude: use meeting notes inside your AI assistant.
- Lovable and n8n: your app sends data to an n8n workflow.

---

## ElevenLabs

Text to speech and speech to text in more than 90 languages, plus voice agents.

- Voice agents that listen, answer and take actions (for example booking a meeting). Website, phone, WhatsApp and, with some setup, Microsoft Teams.
- Text to speech with more than 10,000 voices, including multi-speaker dialogue. Design a new voice or clone your own.
- Speech to text from a file or live, with speaker detection.
- Dubbing: translate audio and video into other languages in the original voices.
- Music, sound effects, voice changer and noise removal.
- No code needed (ElevenCreative web app, ElevenAgents). Everything is also in the API.

**Start:** open ElevenAgents, create an agent from a template or from scratch, write its first message and job, pick a voice and language, test in the browser, then embed it or share a link.

**Free:** one month of the Creator plan, 131,000 credits (worth USD 22) per participant. Redeem through the ElevenLabs Discord, channel `#coupon-codes`, with the email used to apply for the hackathon.

**Extra prizes:** overall winning team gets 3 months of Pro per member (USD 297 each). The best project built with ElevenLabs gets 3 months of Scale per member (USD 897 each). **To qualify, answer yes to "Did you use ElevenLabs in your project?" in the submission.** Support: `#hackathon-support` on Discord.

Links: [docs](https://elevenlabs.io/docs)

## n8n

Connects apps and AI models in workflows that run when triggered. Little or no code.

- Workflows from steps; once active they run on their own.
- Read from and write to more than 1,000 apps (Gmail, Slack, Notion and so on).
- AI agent node that reads text, decides and uses connected apps.
- ChatGPT or Claude can start workflows, or describe a workflow and have it built in n8n.

**Start:** claim the free code first, then sign up at n8n.io. Add a trigger, add steps, test with a real example, then **switch the workflow to active. An inactive workflow doesn't run on its own, so check this before the demo.**

**Free:** one month of n8n Cloud Pro, one licence per person, only for a new subscription, redeem by 15 December 2026 (claim form in the PDF).

Links: [docs](https://docs.n8n.io) · [templates](https://n8n.io/workflows) · [forum](https://community.n8n.io)

## Granola

AI notepad for meetings. You type keywords, Granola listens and writes the full notes. No bot joins the call.

- Transcribes in 32 languages. Audio is deleted afterwards.
- Answers questions across one or many meetings, with sources.
- Templates per meeting type, Recipes (saved prompts, for example a follow-up email).
- Share notes in team folders or by link; use them in ChatGPT, Claude and other AI tools.
- Desktop app for Mac and Windows (Zoom, Meet, Teams and more), apps for iPhone, Android and Apple Watch for in-person conversations.

**Free:** a personal code at check-in. Enter it under Settings > Billing > Use coupon in the workspace you will use at the hackathon (it can't be moved later).

Links: [download](https://granola.ai/download)

## fonio.ai

AI phone assistant: answers calls, books appointments, sends results to other tools.

- Answers calls, handles common questions, puts urgent callers through to the right person.
- Books slots during the call into a calendar such as Google Calendar.
- Looks up or adds data in Google Sheets, or starts an n8n workflow, during the call.
- Sends a transcript and summary after every call.
- Same assistant as a chatbot on a website or WhatsApp. API available.

**Start:** enter a website address and fonio builds a first assistant from it; adjust voice, greeting and tasks; call it.

**Free:** "Start Hack Test" accounts with 3,600 phone minutes, 400 web chats and 1,000 WhatsApp conversations. The START team hands out access links on the day. **Accounts are deleted on Monday 14 December: save anything you want to keep.**

Links: [website](https://www.fonio.ai/de/) · [help centre](https://fonio.info/de) · [API docs](https://app.fonio.ai/api/docs)

## Lovable

Builds web apps (interface, database, login, integrations) from a plain-language description.

- Generates editable code. Change it by chatting, plan in Plan mode, or click elements to restyle.
- Lovable Cloud adds a database, login and AI features.
- Connects payments, Telegram or ElevenLabs for voice.
- Syncs code to GitHub.

**Start:** first prompt describes who the app is for and its main screens; iterate in small steps; Publish and share.

**Free:** Pro Plan 1 (100 credits) with the event code from the PDF. Redeem before the event ends; checkout must be in euros; can be cancelled right after activation.

Links: [app](https://lovable.dev) · [docs](https://docs.lovable.dev)
