# Rhetorix Web

Rhetorix Web is a debate-first React version of Rhetorix. It preserves the native app's core workflows: local topic library, debate setup, structured and free-flow rounds, BYOK AI provider configuration, debate review, history, Constructive Analysis, Fallacy Detector, and Rebuttal Trainer.

The product name is always **Rhetorix**. English and Simplified Chinese UI are supported, with the bilingual AI disclaimer kept as:

```text
内容由AI生成，仅供参考 AI-generated, for reference only
```

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Vite serves the web UI and proxies `/api/*` to the local Node server. The default Node server is:

```text
http://127.0.0.1:8788
```

For a production-style local check:

```bash
npm run build
npm run server
curl http://127.0.0.1:8788/health
```

## AI Providers

Rhetorix is BYOK-based. Users configure provider credentials in Settings. Supported providers:

- OpenAI
- Anthropic
- Google Gemini
- DeepSeek
- Groq
- Ollama / OpenAI-compatible endpoint

The local Node server is a thin proxy for provider calls and moderation checks. API keys are stored only in the browser's local storage for this MVP and are sent to the local proxy when the user runs AI-backed actions.

## Deployment Notes

The server can be deployed as a Node app behind Nginx or another reverse proxy. Suggested server environment:

```env
HOST=127.0.0.1
PORT=8788
```

Do not commit real `.env` files, API keys, database files, logs, or local data directories.

## Verification

Current local checks:

```bash
npm run lint
npm run build
node --check server/server.js
curl http://127.0.0.1:8788/health
```

A headless browser pass verified home, topic search, debate setup, face-to-face debate, text fallback, and transcript rendering at desktop and mobile viewport sizes.
