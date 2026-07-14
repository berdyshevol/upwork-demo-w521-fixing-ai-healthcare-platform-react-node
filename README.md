# AI Symptom Intake Triage Assistant

## Live demo

https://upwork-demo-w521-fixing-ai-healthca.vercel.app


A live demo of a resilient, AI-integrated healthcare intake feature built with Next.js (App Router), TypeScript, Tailwind, and the Vercel AI SDK. It exists to prove one thing: that an AI feature can be shipped with real error-handling rigor — request timeout, retry-once, and graceful degradation — instead of crashing or blanking the screen when the model call fails.

## What it demonstrates

- **Symptom intake → structured triage.** Free-text plus quick-select symptoms are sent to an LLM, which returns a structured summary: an urgency level (Low / Medium / High / Emergency), a likely category, and a recommended next step.
- **An explicit resilience layer.** Every triage call is wrapped in a timeout, retried once on failure, and degrades to a safe fallback message — never an uncaught error or a blank UI.
- **A "simulate API failure" toggle.** Flip it on and submit to see the graceful-degradation path live, exactly as it would behave under a real outage or rate-limit.
- **Loading state** while the model responds.
- **Session history** at `/history` — seeded examples plus anything you submit this session. In-memory / localStorage only; no database, no login.
- **Bring Your Own Key (BYOK).** At `/settings`, choose Anthropic, OpenAI, or Google and paste your own key. It is stored only in your browser and used to call the provider directly — the deployed demo never bills anyone but the visitor, and never stores or logs the key. A one-click **demo mode** uses a deterministic mock model so you can exercise the full flow with no key.

Not in scope (by design): real patient data / PHI, HIPAA infrastructure, authentication, a persistent database, or EHR integrations. This is a triage/routing aid with a visible disclaimer — not a diagnostic tool.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Vercel AI SDK (`ai`) with pluggable providers: `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`
- Playwright for behavioral (acceptance) tests

## Run locally

```bash
pnpm install
pnpm dev
# open http://localhost:3000
```

On first load the AI feature is gated with a hint — open **Settings**, add a provider key (or click **demo mode**), then submit symptoms on the intake form.

## Tests

Behavioral Playwright tests cover every acceptance criterion (triage happy path, simulated-failure fallback, BYOK gate, session history, mobile responsiveness, no-auth usage). They stub the LLM with a deterministic mock model, so no real API key is required.

```bash
pnpm exec playwright install --with-deps chromium   # one-time
pnpm test
```

## Build

```bash
pnpm build
```
