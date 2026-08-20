<p align="center">
  <strong>English</strong> · <a href="./README.md">中文</a>
</p>

<p align="center">
  <img src="./assets/readme/hero-en.gif" width="100%" alt="YouTube Sensei turns the video you are watching into a small learning session.">
</p>

<p align="center">
  <a href="#start-in-two-minutes">Quick start</a> ·
  <a href="#two-learning-paths">Choose a path</a> ·
  <a href="#learning-primitives">Learning primitives</a> ·
  <a href="./docs/process-log-zh.md">Build log (中文)</a>
</p>

<p align="center">
  <img alt="Chrome Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-A995F2?logo=googlechrome&amp;logoColor=white">
  <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-FF8DAD">
  <img alt="Experimental" src="https://img.shields.io/badge/status-experimental-6BBF9E">
</p>

**YouTube Sensei Learn Extension** is an open-source Chrome extension that turns the YouTube video already on your screen into a small, actionable language-learning session. It reads the video context, generates a structured learning brief, and brings you back to the full Learn experience when you want to save, revisit, and practise.

> Honest status: the extension UI and both BYOK paths are implemented. The email login, three-per-day allowance, and hosted backend below are an integration contract—not a deployed public service yet.

<p align="center"><sub>Prefer a still image? Open the editable <a href="./assets/readme/hero-en.svg">SVG source</a>; its motion spec lives beside the GitHub-playable GIF in <code>assets/readme/</code>.</sub></p>

## From watching to learning

<p align="center"><img src="./assets/readme/section-01-en.svg" width="100%" alt="From watching to learning: a video, subtitle, and word card form a loop."></p>

1. Open a standard `youtube.com/watch?v=...` page.
2. Open the extension and generate a learning brief.
3. Get a focus, summary, useful language, and concrete practice prompts.
4. Open full Learn when you want to keep that moment and build on it.

The first version treats the **video URL as an interface**. Chrome captures context while you are watching; the web product owns the long-term record, account, notes, review, and learning path. The extension is not a replacement for a complete learning system; it makes a moment of curiosity flow into one.

## Two learning paths

<p align="center"><img src="./assets/readme/section-02-en.svg" width="100%" alt="Two paths: hosted login or bring your own API key."></p>

| Path | Best for | What it uses | Current status |
| --- | --- | --- | --- |
| **YouTube Sensei hosted** | Learners who want zero setup | Email login, a YouTube Sensei backend, server-held provider keys | Extension contract is ready; backend deployment is still required |
| **Bring your own OpenAI key** | Builders who want direct control | Your RapidAPI transcript endpoint/key + your OpenAI key | Implemented |
| **Bring your own DeepSeek key** | Builders who prefer DeepSeek | Your RapidAPI transcript endpoint/key + your DeepSeek key | Implemented |

The planned hosted free tier is **three learning briefs per account per day**. That limit belongs on the server, not in browser storage—otherwise it can be bypassed by reinstalling or switching devices. See the [hosted API contract](./docs/hosted-api-contract.md).

## Learning primitives

<p align="center"><img src="./assets/readme/section-03-en.svg" width="100%" alt="Learning primitives: text and word cards are composable modules."></p>

This project does not try to squeeze every language-learning feature into one popup. It starts with reusable **learning primitives** that can be combined into different teaching models and personal learning habits.

| Primitive | What it makes possible |
| --- | --- |
| **Video context** | A canonical video URL, title, and learning intent |
| **Time-aligned text** | Transcript, bilingual reading, timestamp jumps |
| **Selected moment** | Quotes, notes, sentence cards, saved expressions |
| **Language explanation** | Meaning, translation, grammar, contextual examples |
| **Attention marker** | Vocabulary, collocations, high-value sentences |
| **Rehearsal loop** | Replay, shadowing, pacing, spoken practice |
| **Memory object** | Word, phrase, or sentence cards that return later |
| **Learning record** | Notes, review schedule, goals, and cross-video progress |

A summary tool optimizes for speed; a shadowing tool optimizes for listening and speaking. YouTube Sensei wants to connect “I understood that moment” with “this can become my learning path.” That is why these primitives make a useful open-source starting point.

## Start in two minutes

<p align="center"><img src="./assets/readme/section-04-en.svg" width="100%" alt="Start in two minutes: load, set up, generate."></p>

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

This repo does not recommend or bundle one RapidAPI transcript product. Providers, pricing, caption coverage, and response formats change; choose a provider whose terms fit your use case.

#### YouTube Sensei hosted (requires a deployed backend)

1. Select **YouTube Sensei hosted — email login, 3 per day**.
2. Set the production Learn page and hosted API base URL.
3. Choose **Sign in with email**.
4. Generate a brief after the server completes the magic-link flow.

The expected endpoints and response shape are documented in [hosted-api-contract.md](./docs/hosted-api-contract.md). Until those endpoints are deployed, use a BYOK mode.

## What is inside a brief?

The chosen model returns a structured learning brief: a learning focus, transcript-grounded summary, key ideas, useful language, and a concrete practice step. The OpenAI path uses the Responses API with a JSON Schema so the popup can render stable fields instead of trying to parse arbitrary prose. Its prompt is deliberately limited to the supplied transcript and should not invent facts or quotations.

## Privacy & boundaries

<p align="center"><img src="./assets/readme/section-05-en.svg" width="100%" alt="Privacy and boundaries: your keys, your choice."></p>

- Your RapidAPI, OpenAI, and DeepSeek keys stay only in local Chrome extension storage. They are not written to source files or Chrome Sync.
- In hosted mode, provider keys must live only in the YouTube Sensei server environment—not in this open-source extension.
- The selected transcript is sent to the model provider you choose to generate the learning brief.
- A video URL is validated again by the server in hosted mode; the server must not trust a browser query parameter by itself.
- Caption availability and permitted use vary by video and provider. This project does not claim that the YouTube Data API grants unrestricted access to every public caption.

Read the fuller [privacy note](./PRIVACY.md) and [hosted API contract](./docs/hosted-api-contract.md) before deploying a shared service.

## Project map

```text
assets/readme/                  Editable README SVGs and motion sources
src/popup.*                     The in-browser learning entry point
src/options.*                   Hosted / OpenAI / DeepSeek configuration
src/background.js               Provider calls, auth flow, and learning-brief logic
docs/research.md                Competitor and API research notes
docs/hosted-api-contract.md     Backend contract for email login and the 3/day hosted plan
docs/process-log-zh.md          Chinese build log and podcast narrative
```

## Contributing

This is intentionally a small, hackable extension. Useful contributions include documented transcript adapters, brief templates for specific learning goals, accessibility and keyboard improvements, synthetic transcript tests, and a production implementation of the hosted API contract.

Please do not add provider keys, real user transcripts, or personal learning data to issues, pull requests, fixtures, or screenshots.

## Further reading

- [中文版 README](./README.md)
- [Build process log and podcast narrative (中文)](./docs/process-log-zh.md)
- [YouTube Digest Learning research](./docs/research.md)
- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/text)
- [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

## License

[MIT](./LICENSE) © 2026 EDU AI Builders.
