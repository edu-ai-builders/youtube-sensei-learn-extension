<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="YouTube Sensei Learn Extension turns a video you are watching into a language-learning session you can return to.">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#two-ways-to-use-it">Hosted or BYOK</a> ·
  <a href="#learning-primitives">Learning primitives</a> ·
  <a href="./docs/process-log-zh.md">制作日志（中文）</a>
</p>

<p align="center">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&amp;logoColor=white">
  <img alt="Open source" src="https://img.shields.io/badge/license-MIT-1c1a18">
  <img alt="Status experimental" src="https://img.shields.io/badge/status-experimental-cf6148">
</p>

**YouTube Sensei Learn Extension** is an open-source Chrome extension for turning the YouTube video already on your screen into a small, actionable language-learning session. It captures the video context, generates a structured learning brief, and can send you to a full Learn experience where learning becomes a durable path—not a one-off summary.

> The extension UI and BYOK flows are implemented. The hosted email-login service, daily quota, and production backend described below are an integration contract—not a deployed public service yet.

## What happens in one click?

<p align="center">
  <img src="./assets/readme/workflow.svg" width="100%" alt="A YouTube watch page flows through the Chrome extension, then either the hosted path or a user-supplied API path, into a learning brief and the full Learn experience.">
</p>

1. Open a standard `youtube.com/watch?v=...` page.
2. Open the extension and generate a learning brief.
3. Get a focus, summary, useful language, and practice prompts.
4. Open full Learn when you want to save, revisit, and build on that video.

The first version deliberately treats the **video URL as an interface**. Chrome captures the learning context at the moment of watching; the web product owns the long-term record, account, notes, review, and learning path.

## Two ways to use it

| Path | Best for | What it uses | Current status |
| --- | --- | --- | --- |
| **YouTube Sensei hosted** | Learners who want zero setup | Email login, a YouTube Sensei backend, server-held provider keys | Extension contract is ready; backend deployment is still required |
| **Bring your own OpenAI key** | Builders who want direct control | Your RapidAPI transcript endpoint/key + your OpenAI key | Implemented in the extension |
| **Bring your own DeepSeek key** | Builders who prefer DeepSeek | Your RapidAPI transcript endpoint/key + your DeepSeek key | Implemented in the extension |

The planned hosted free tier is **3 learning briefs per account per day**. That limit must live on the server—not in browser storage—so it is fair across devices and cannot be bypassed by reinstalling the extension. See the [hosted API contract](./docs/hosted-api-contract.md).

## Learning primitives

This project is not trying to reproduce every language-learning feature in one popup. It starts with reusable building blocks that people can adapt to different teaching models.

| Primitive | What it makes possible |
| --- | --- |
| **Video context** | A canonical video URL, title, and learning intent |
| **Time-aligned text** | Transcript, bilingual reading, timestamp jumps |
| **Selected moment** | Quotes, notes, sentence cards, saved expressions |
| **Language explanation** | Meaning, translation, grammar, contextual examples |
| **Attention marker** | Vocabulary, collocations, high-value sentences |
| **Rehearsal loop** | Replay, shadowing, pacing, spoken practice |
| **Memory object** | Word, phrase, or sentence cards that can return later |
| **Learning record** | Notes, review schedule, goals, and cross-video progress |

Different forks can combine these primitives differently. A summary tool optimizes for speed; a shadowing tool optimizes for listening and speaking; YouTube Sensei aims to connect a moment of understanding to a personal learning path.

## Quick start

### 1. Load the extension locally

```text
1. Download or clone this repository.
2. In Chrome, open chrome://extensions.
3. Turn on Developer mode.
4. Click Load unpacked.
5. Select this repository folder—the one containing manifest.json.
```

### 2. Choose a mode

Open the extension details page in `chrome://extensions`, then choose **Extension options**.

#### Bring your own key (works without the YouTube Sensei backend)

1. Select **My RapidAPI + OpenAI key** or **My RapidAPI + DeepSeek key**.
2. Subscribe to a transcript API on RapidAPI and copy its request URL into the template field.
3. Use `{videoId}` and/or `{videoUrl}` where that provider expects the current video.
4. Add your RapidAPI key and the model-provider key you chose.
5. Save. Chrome will ask for permission to reach that API host.

Example template:

```text
https://YOUR-API.p.rapidapi.com/transcript?video_id={videoId}
```

This repository does not recommend or bundle one specific RapidAPI transcript product. Providers, pricing, caption coverage, and response formats change; select a provider whose terms fit your use case.

#### YouTube Sensei hosted (requires a deployed backend)

1. Select **YouTube Sensei hosted — email login, 3 per day**.
2. Set the production Learn page and hosted API base URL.
3. Choose **Sign in with email**.
4. Generate a brief after the server completes the magic-link flow.

The extension expects the endpoints and response shape documented in [hosted-api-contract.md](./docs/hosted-api-contract.md). Until those endpoints are deployed, use a BYOK mode.

## What the brief contains

The extension asks the chosen model for a structured learning brief:

```json
{
  "learning_focus": "The most useful learning goal for this video",
  "summary": "A concise, transcript-grounded explanation",
  "key_ideas": ["…"],
  "vocabulary": [{
    "term": "…",
    "meaning": "…",
    "context": "…",
    "why_it_matters": "…"
  }],
  "practice": ["A concrete next practice step"]
}
```

For OpenAI, the extension uses the Responses API with a JSON schema, so the popup can render consistent fields instead of parsing an arbitrary block of prose. The prompt is intentionally limited to the supplied transcript: it should not invent facts or quotations.

## Privacy and boundaries

- Your own RapidAPI, OpenAI, and DeepSeek keys are stored only in your local Chrome extension storage. They are not written to source files or Chrome Sync.
- In hosted mode, provider keys must live only in the YouTube Sensei server environment—not in this open-source extension.
- The selected transcript is sent to the model provider you choose to generate the learning brief.
- A video URL is validated again by the server in hosted mode; the server must not trust a browser query parameter by itself.
- Caption availability and permitted use vary by video and provider. This project does not claim that the YouTube Data API grants unrestricted access to all public captions.

Read the fuller [privacy note](./PRIVACY.md) and [hosted API contract](./docs/hosted-api-contract.md) before deploying a shared service.

## Project map

```text
assets/readme/                  README visuals, designed as editable SVG
src/popup.*                     The in-browser learning entry point
src/options.*                   Hosted / OpenAI / DeepSeek configuration
src/background.js               Provider calls, auth flow, and learning-brief logic
docs/research.md                Competitor and API research notes
docs/hosted-api-contract.md     Backend contract for email login and the 3/day hosted plan
docs/process-log-zh.md          Chinese build log and podcast narrative
```

## Contributing

This is intentionally a small, hackable extension. Useful contributions include:

- transcript adapters for a documented provider response shape;
- more learning-brief templates for specific learner goals;
- accessibility and keyboard improvements;
- tests using safe, synthetic transcript fixtures;
- a production implementation of the hosted API contract.

Please do not add provider keys, real user transcripts, or personal learning data to issues, pull requests, fixtures, or screenshots.

## Related reading

- [Build process log and podcast narrative (中文)](./docs/process-log-zh.md)
- [YouTube Digest Learning research](./docs/research.md)
- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/text)
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

## License

[MIT](./LICENSE) © 2026 EDU AI Builders.
