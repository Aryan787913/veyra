# Veyra — the two-way counter

**A Deaf customer signs. Staff just read it. Staff reply, and a signing avatar signs it back.**

Built for the [Sign-Speak IRIS 5 Hackathon](https://www.sign-speak.com/hackathon) by Aaryan Singh (solo). All-new project, built 29 Dec 2026.

> **Live demo:** https://veyra-apuw.onrender.com (sample + bring-your-own-key live mode) · **Static fallback:** https://aryan787913.github.io/veyra/ (labelled sample only) · **Demo video (68s):** https://youtu.be/qwC8gMBa9-s
>
> **Try it in 30 seconds:** open the demo link and press **“Run the 30-second sample.”** No camera, no key, no account. Sample text is labelled SAMPLE everywhere it appears — it never pretends to be a live translation or a real avatar.

## The problem

Counters are where Deaf people get stuck: clinics, pharmacies, transit desks, government offices. Staff rarely sign. Writing notes back and forth is slow, and important details (medicine timing, platform changes, return dates) get lost. Voice assistants and meeting tools all expect speech or typing, so ASL users get left out — the exact gap the [hackathon brief](https://www.sign-speak.com/hackathon) names.

## What Veyra does

- **Customer signs → staff read.** Live camera over WebRTC, or a link to a signing video, becomes big clear text in a shared conversation log.
- **Staff reply → avatar signs back.** One-tap preset phrases for clinic / pharmacy / transit / government desks, or typed replies, become a signing avatar video, with optional spoken audio.
- **A card to take away.** The whole conversation downloads or prints as a plain-text card — what was said, when, and what happens next. No app needed to keep it.
- **Accessible by default.** Big-type conversation, “Bigger text” toggle, keyboard focus rings, `prefers-reduced-motion` support, plain-English helper for staff replies, works on a phone or a counter tablet.
- **Honest modes.** Sample mode (labelled) for anyone; live mode calls the real Sign-Speak API. No invented users, no fake stats, no stored conversations.

## How Sign-Speak is integrated

A zero-dependency Node server proxies every API call, so the API key never reaches the browser. Key comes from the `SIGN_SPEAK_API_KEY` environment variable on the host; if the server has none, a visitor can paste their own key (stored only in their browser's localStorage, sent per-request to the proxy, never logged).

| Veyra feature | Sign-Speak endpoint |
|---|---|
| Translate a signing-video link | `POST /v1/sign/translations` (model `iris.5.glance`) |
| Live camera signing | `POST /v1/realtime/calls` (WebRTC) |
| Signing avatar reply | `POST /v1/sign/generations` |
| Spoken reply | `POST /v1/audio/speech` |
| Background-job polling | `GET` on the job reference returned by the 202 response |

### Verified vs unverified (checked 29 Dec 2026)

**Verified** from [docs.sign-speak.com](https://docs.sign-speak.com/) and the [Sign-Speak homepage](https://www.sign-speak.com/):

- Base URL `https://api.sign-speak.com/v1`; auth header `Authorization: Bearer <key>`.
- `POST /sign/translations` body: `{ "model": ..., "input": { "url": ... }, "sign_language": "ase", "language": "en" }`.
- Endpoints `/sign/generations`, `/audio/transcriptions`, `/audio/speech`, `/realtime/calls` exist; translation/generation/transcription are background jobs returning `202`; speech is synchronous MP3; realtime streams a browser camera over WebRTC and sends results as events.
- IRIS 5 models `iris.5.glimpse / glance / view / gaze`; `glance` is the docs' recommended realtime balance, so it is Veyra's default.

**Unverified** (the docs subpages for these were not readable in our fetch, so we did not invent certainty): exact request bodies for generations/speech/transcriptions/realtime, exact response schemas, and the realtime SDP/event shapes. Those calls reuse the documented envelope style, the client extracts text/media/job references tolerantly from common field names, and every unverified path is marked `UNVERIFIED` in code comments. First live-key test should confirm these shapes and tighten the parser.

## Run it locally

```bash
git clone <repo-url> veyra && cd veyra
npm test                                   # 7 tests, no dependencies to install
SIGN_SPEAK_API_KEY=your_key npm start      # or omit the key for Sample mode
# open http://localhost:3000
```

Node ≥ 18. No build step, no paid dependencies.

## Deploy (free, for judges through 5 Jan 2027)

Render free web service via the included `render.yaml`:

1. Push this repo to GitHub.
2. Render → New → Blueprint → pick the repo (it reads `render.yaml`).
3. In the service's Environment tab, set `SIGN_SPEAK_API_KEY` to the hackathon key.
4. Deploy, then open the `*.onrender.com` URL in a private window and run the sample + one live translation.

Note: Render free services sleep when idle; the first judge visit may take ~30s to wake. The sample button works as soon as the page loads.

**Static fallback (sample mode only):** `.github/workflows/pages.yml` deploys `public/` to GitHub Pages on push to `main` (enable Pages → Source: GitHub Actions once). A static host has no `/api` proxy and must never hold the API key, so on `*.github.io` the app labels itself “Sample mode — static demo”, skips the health check, and live buttons explain that live mode needs the server deploy. Judges can always run the full labelled sample there, even if the Render service is asleep or down.

## Architecture

```mermaid
flowchart LR
  A[Customer camera / video link] --> B[Veyra web app]
  C[Staff phrases / typed reply] --> B
  B --> D[Node proxy - key stays server-side]
  D --> E[Sign-Speak API - IRIS 5]
  E --> D --> B
  B --> F[Conversation log + printable card]
```

## Honest limits

- Recognition is ASL via Sign-Speak; accuracy depends on lighting, framing, and model choice. Veyra shows text, it does not promise perfect translation, and it is not a substitute for a qualified interpreter in medical or legal settings.
- Plain-English is a small local word-swap helper, not a translation service — labelled as such in the UI.
- Conversations live only in the browser tab. Closing it clears them (export first).

## What's next

1. Confirm the unverified endpoint shapes with a live key and add recorded-response tests.
2. Counter “attract screen” mode + QR code so customers can continue on their own phone.
3. Pilot feedback loop with Deaf community reviewers before any real counter deployment.

## Team & disclosure

Solo: Aaryan Singh. All code in this repo is new for this hackathon (started 29 Dec 2026), written with AI assistance and disclosed as such. Sample conversation text was written for the demo and is labelled SAMPLE in the app. MIT license.
