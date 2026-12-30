# Veyra — IRIS 5 submission pack

Hackathon: https://www.sign-speak.com/hackathon · Submit by 31 Dec 2026, 11:59 PM ET (= 1 Jan 2027, 10:29 AM IST). Internal target: submit 31 Dec evening IST. Judging 1–5 Jan 2027; prototype must stay live/free for judges through 5 Jan 2027. Entry is final once submitted — check every field before sending.

Placeholders to fill at submit time: `https://veyra-apuw.onrender.com`, `https://youtu.be/qwC8gMBa9-s`, `https://github.com/Aryan787913/veyra`, `[EMAIL]`. Character counts verified ≤1000 where the form limits.

## Form fields (drafted)

**Your name:** Aaryan Singh
**Email:** axhhed@gmail.com
**Team name:** *(leave blank — solo)*
**Collaborators:** *(leave blank)*
**Project name:** Veyra — the two-way counter

**Short description** (sentence or two):
> Veyra is a two-way counter for clinics, pharmacies, transit and government desks: a Deaf customer signs and staff read it as big text; staff tap or type a reply and a signing avatar signs it back. Built on the Sign-Speak IRIS 5 API.

**What problem does it solve, and who is it for?** (≤1000 chars)
> Counters are where Deaf people get stuck. At a clinic, pharmacy, transit desk or government office, staff rarely sign, and passing written notes back and forth is slow and error-prone — medicine timing, platform changes and return dates get lost. Veyra sits on the counter as a tablet or web page. The customer signs to the camera and staff read it as big, clear text. Staff tap a preset phrase or type a reply, and a signing avatar signs it back, with optional speech. The whole conversation can be printed as a takeaway card, so nothing important depends on memory. It is built for Deaf and hard-of-hearing customers and the front-desk staff who serve them, with no account and no app install for the customer. A clearly labelled sample mode lets anyone see the full flow in 30 seconds without a camera or key.

**Which parts are new?** (≤1000 chars)
> All of it is new. Veyra was started on 29 December 2026 for this hackathon and built from scratch: the counter web app, the Node API proxy, the venue preset phrases, the conversation log and printable card, the sample mode, and all Sign-Speak integration code. No earlier project was reused. It was written with AI assistance, disclosed here and in the README. The sample conversation text was written for the demo and is labelled SAMPLE inside the app; it is not presented as a real translation.

**Working prototype:**
> https://veyra-apuw.onrender.com — free, no account. Press “Run the 30-second sample” for the full flow with labelled sample text, or use live mode: paste a public signing-video link to translate, turn on the camera for live signing, and tap a staff phrase to generate the signing avatar. Available through 5 January 2027. Local run: `npm start` (Node 18+, no dependencies), see README.

**Demo video:** https://youtu.be/qwC8gMBa9-s — YouTube/Vimeo, ≤3 minutes (script targets 60–90s, see DEMO-SCRIPT.md).

**How is Sign-Speak's technology integrated?** (≤1000 chars)
> A zero-dependency Node server proxies every call so the API key never reaches the browser (key from server env, or a visitor's own key kept in their localStorage). Sign-to-text: POST /v1/sign/translations with model iris.5.glance for video links, and POST /v1/realtime/calls (WebRTC) for live camera signing. Text-to-sign: POST /v1/sign/generations turns staff phrases and typed replies into the signing avatar video. POST /v1/audio/speech provides the optional spoken reply. Background jobs (202) are polled until text or media returns. Verified against docs.sign-speak.com and the homepage example on 29 Dec 2026; exact bodies for generations/speech/realtime were not readable in the docs fetch, so those use the documented envelope style with tolerant response parsing, marked UNVERIFIED in code and README.

**Technical verification:** (≤1000 chars)
> Public repository: https://github.com/Aryan787913/veyra. It contains the full app (server.js proxy + public/ front end), 7 passing tests (`npm test`, no dependencies), README with architecture and verified-vs-unverified API notes, and render.yaml for the live deploy. The live demo at https://veyra-apuw.onrender.com runs the same code; API usage on the hackathon key will show translations/generations calls from judge testing. Sample mode is clearly labelled and makes no API calls, so live usage is distinguishable from demo clicks.

**Code repository link:** https://github.com/Aryan787913/veyra

**Product feedback — How easy was the API to use?**
> The endpoint map on docs.sign-speak.com is clear: one table shows exactly which endpoint does what, and the model comparison (glimpse/glance/view/gaze with BLEURT and latency) made picking iris.5.glance for realtime easy.

**What worked well?**
> The homepage curl example for POST /v1/sign/translations (Bearer auth, model + input.url + sign_language/language) was enough to build a working proxy immediately. The 202 background-job pattern is sensible for video.

**What should we improve?**
> We could not read the docs subpages for generations/speech/realtime request and response shapes in our fetch, so we had to code defensively and mark those paths unverified. A single-page OpenAPI/llms.txt reference with example responses for every endpoint would remove that guesswork. A sandbox key with canned responses would also help hackathon teams test before credit activation.

## Submission-ready fields (added 30 Dec 2026 — paste-ready, counts verified)

Use these where the form asks for title/tagline/description/tech/challenges/AI disclosure; the drafted form fields above remain the primary text. All counts ≤1000 chars.

**Title:** Veyra — the two-way counter

**Tagline** (157 chars):
> Sign in, sign back, take the card home — a two-way counter where a Deaf customer signs, staff read it as big text, and a signing avatar signs the reply back.

**Description** (604 chars):
> Veyra is a two-way counter for clinics, pharmacies, transit and government desks. The customer signs to a camera (or a signing-video link is translated) and staff read it as big, clear text. Staff tap a venue preset phrase or type a reply, and a Sign-Speak signing avatar signs it back, with optional speech. The whole conversation prints or downloads as a takeaway card. No customer account, no app install. A clearly labelled 30-second sample mode shows the full flow with no camera and no key; live mode calls the real Sign-Speak IRIS 5 API through a server proxy so the key never reaches the browser.

**Tech stack / how it was built** (662 chars):
> Vanilla HTML/CSS/JS front end (no framework, no build step) + zero-dependency Node 18 server that serves the app and proxies Sign-Speak calls. Sign-to-text: POST /v1/sign/translations (model iris.5.glance) for video links and POST /v1/realtime/calls (WebRTC) for live camera. Text-to-sign: POST /v1/sign/generations for the avatar; POST /v1/audio/speech for optional spoken replies; 202 background jobs are polled to completion. Accessibility: big-type log, bigger-text toggle, focus rings, prefers-reduced-motion, mobile layout. 7 automated tests (npm test). Deployed free on Render (live) with a GitHub Pages static fallback that runs the labelled sample only.

**Challenges** (713 chars):
> The hardest part was honesty under uncertainty. The docs endpoint map and the translations example were readable, but the exact request/response shapes for generations, speech and realtime were not readable in our docs fetch. Instead of inventing certainty, we reused the documented envelope style, parsed responses tolerantly (direct, nested and segment shapes), marked every unverified path UNVERIFIED in code and README, and made sample mode clearly labelled so the demo never fakes a translation or an avatar. The second challenge was keeping the API key out of the browser on a free deploy: a zero-dependency Node proxy holds the key server-side, with an optional visitor key kept only in their localStorage.

**AI disclosure / new-work statement** (357 chars):
> Veyra was started on 29 December 2026 for this hackathon and built from scratch by Aaryan Singh (solo) with AI assistance, disclosed here and in the README. No earlier project was reused. The sample conversation text was written for the demo and is labelled SAMPLE in the app; it is not a real translation. No users, results or accuracy numbers are claimed.

## Demo video — recording steps & blockers (checked 30 Dec 2026)

Script timing verified: DEMO-SCRIPT.md timeline ends at 1:20; voiceover is 115 words ≈ 49s at 140 wpm (≈58s at 120 wpm), so with screen actions it lands 60–90s — well under the 3:00 cap.

Exact recording steps:
1. Pre-warm the live URL (Render free tier sleeps ~30s) and run the sample once end-to-end; check the mode pill reads correctly for the deploy being filmed.
2. If a Sign-Speak key is active: pre-test the exact signing-video link (Translate) and one clinic preset phrase (avatar) off-camera; only film live segments that just succeeded. Never edit in a fake result.
3. Record 1080p screen + voiceover (or captions) following the DEMO-SCRIPT.md table; live URL visible at start and end; no third-party copyrighted material.
4. Export, watch it fully, check audio/captions and that on-screen links are correct; upload public/unlisted to YouTube/Vimeo; paste the link as `https://youtu.be/qwC8gMBa9-s` here and in README.

Blockers:
- **Sign-Speak API key: BLOCKED on Aaryan's portal sign-in.** Until the key exists and live calls are tested on the deployed URL, the video must use the honest sample-mode path: film the labelled SAMPLE flow, say live mode calls the real API, and do not show or imply a live translation/avatar. DEMO-SCRIPT.md segments 0:20–0:55 then become sample-log narration (staff phrase tap shows text-only note).
- Realtime camera flow is UNVERIFIED (SDP/event shapes not readable in docs fetch): only claim/show live camera if it demonstrably works on camera that day; otherwise demo video-link translation only (or sample only, per above).
- `https://veyra-apuw.onrender.com` / `https://github.com/Aryan787913/veyra` / `https://youtu.be/qwC8gMBa9-s` / `[EMAIL]` still to fill at submit time; entry is final once submitted.

## Verification log — 30 Dec 2026 (local, no sign-in, no submit)

- `npm test`: **7 pass / 0 fail** (venues, plainEnglish, transcript sample labelling, extractText/MediaUrl/JobRef, server health/homepage/validation/no-key honesty).
- Node server locally: `GET /` 200, `/styles.css` 200, `/app.js` 200, `/logic.js` 200, `/api/health` 200 (`serverKey:false`, model `iris.5.glance`); no-key translate → 503 `no_api_key` with sample-mode guidance; bad video URL → 400. Friendly errors, no crash.
- Static (Pages-like) serve of `public/`: `/`, CSS, JS all 200; asset refs in index.html are relative (`styles.css`, `logic.js`, `app.js`) so a project subpath works; `/api/health` 404s on a static host — fixed by detecting `*.github.io`, skipping the health fetch, labelling the pill “Sample mode — static demo”, and making live buttons explain live needs the server deploy. Sample mode makes no API calls and every sample message carries a SAMPLE tag; avatar area states sample mode never fakes an avatar.
- Secrets scan: no secret-like strings in repo; key only via `SIGN_SPEAK_API_KEY` env or visitor localStorage; `.github/workflows/pages.yml` added to deploy `public/` to Pages (YAML validated) — parent to push + enable Pages (Source: GitHub Actions) once.
- UI check (headless Firefox screenshots, desktop 1280 + 390px): desktop clean; 390px topbar squeezed the logo/subtitle — fixed (flex-none logo/brand, nowrap subtitle, wrap + tighter padding ≤560px) and re-verified at 390px: logo square, subtitle one line, pill resolved to “Sample mode — add a key for live”. Hero appears faded in instant screenshots only because the 0.5s rise-in animation is mid-flight; settled state is full opacity. Reduced-motion, focus rings, 44px targets already in CSS.
- API-unverified parts remain honestly marked UNVERIFIED in server.js/app.js/README (generations/speech/realtime bodies + response/SDP shapes); translations shape is the verified one.

## Judging-criteria proof map

- **Impact on the Deaf community (30%)** — real counter problem, preset venue phrases, printable takeaway card, no customer account. Honest limit stated: not an interpreter substitute.
- **Technical implementation (25%)** — 4 Sign-Speak endpoints via server proxy, IRIS 5 Glance, 202 polling, 7 tests, zero deps, sample/live modes.
- **Innovation (20%)** — two-way counter framing (most entries will be one-way captioning); staff-side one-tap phrases + avatar reply + takeaway card.
- **Accessibility/UX (15%)** — big type, bigger-text toggle, focus rings, reduced-motion, mobile layout, plain-English helper, labelled sample.
- **Demonstration (10%)** — 30-second in-app sample + 60–90s video script (DEMO-SCRIPT.md).

## Pre-submit checklist

- [ ] API key activated; live translation + avatar generation tested end-to-end on the deployed URL
- [ ] Unverified endpoint shapes confirmed against live responses; README updated if they differ
- [ ] Repo public, README links filled (https://veyra-apuw.onrender.com/https://youtu.be/qwC8gMBa9-s), no secrets in history
- [ ] Demo video ≤3 min, public/unlisted, links on screen correct
- [ ] Live URL opens in a private window; sample runs; wake-up delay noted
- [ ] Submit 31 Dec evening IST (≥6h before deadline); screenshot the confirmation
- [ ] Keep the deploy + key funded/live through 5 Jan 2027
