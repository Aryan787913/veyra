# Veyra — IRIS 5 submission pack

Hackathon: https://www.sign-speak.com/hackathon · Submit by 31 Dec 2026, 11:59 PM ET (= 1 Jan 2027, 10:29 AM IST). Internal target: submit 31 Dec evening IST. Judging 1–5 Jan 2027; prototype must stay live/free for judges through 5 Jan 2027. Entry is final once submitted — check every field before sending.

Placeholders to fill at submit time: `[LIVE_URL]`, `[VIDEO_URL]`, `[REPO_URL]`, `[EMAIL]`. Character counts verified ≤1000 where the form limits.

## Form fields (drafted)

**Your name:** Aaryan Singh
**Email:** [EMAIL — the registered hackathon email]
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
> [LIVE_URL] — free, no account. Press “Run the 30-second sample” for the full flow with labelled sample text, or use live mode: paste a public signing-video link to translate, turn on the camera for live signing, and tap a staff phrase to generate the signing avatar. Available through 5 January 2027. Local run: `npm start` (Node 18+, no dependencies), see README.

**Demo video:** [VIDEO_URL] — YouTube/Vimeo, ≤3 minutes (script targets 60–90s, see DEMO-SCRIPT.md).

**How is Sign-Speak's technology integrated?** (≤1000 chars)
> A zero-dependency Node server proxies every call so the API key never reaches the browser (key from server env, or a visitor's own key kept in their localStorage). Sign-to-text: POST /v1/sign/translations with model iris.5.glance for video links, and POST /v1/realtime/calls (WebRTC) for live camera signing. Text-to-sign: POST /v1/sign/generations turns staff phrases and typed replies into the signing avatar video. POST /v1/audio/speech provides the optional spoken reply. Background jobs (202) are polled until text or media returns. Verified against docs.sign-speak.com and the homepage example on 29 Dec 2026; exact bodies for generations/speech/realtime were not readable in the docs fetch, so those use the documented envelope style with tolerant response parsing, marked UNVERIFIED in code and README.

**Technical verification:** (≤1000 chars)
> Public repository: [REPO_URL]. It contains the full app (server.js proxy + public/ front end), 7 passing tests (`npm test`, no dependencies), README with architecture and verified-vs-unverified API notes, and render.yaml for the live deploy. The live demo at [LIVE_URL] runs the same code; API usage on the hackathon key will show translations/generations calls from judge testing. Sample mode is clearly labelled and makes no API calls, so live usage is distinguishable from demo clicks.

**Code repository link:** [REPO_URL]

**Product feedback — How easy was the API to use?**
> The endpoint map on docs.sign-speak.com is clear: one table shows exactly which endpoint does what, and the model comparison (glimpse/glance/view/gaze with BLEURT and latency) made picking iris.5.glance for realtime easy.

**What worked well?**
> The homepage curl example for POST /v1/sign/translations (Bearer auth, model + input.url + sign_language/language) was enough to build a working proxy immediately. The 202 background-job pattern is sensible for video.

**What should we improve?**
> We could not read the docs subpages for generations/speech/realtime request and response shapes in our fetch, so we had to code defensively and mark those paths unverified. A single-page OpenAPI/llms.txt reference with example responses for every endpoint would remove that guesswork. A sandbox key with canned responses would also help hackathon teams test before credit activation.

## Judging-criteria proof map

- **Impact on the Deaf community (30%)** — real counter problem, preset venue phrases, printable takeaway card, no customer account. Honest limit stated: not an interpreter substitute.
- **Technical implementation (25%)** — 4 Sign-Speak endpoints via server proxy, IRIS 5 Glance, 202 polling, 7 tests, zero deps, sample/live modes.
- **Innovation (20%)** — two-way counter framing (most entries will be one-way captioning); staff-side one-tap phrases + avatar reply + takeaway card.
- **Accessibility/UX (15%)** — big type, bigger-text toggle, focus rings, reduced-motion, mobile layout, plain-English helper, labelled sample.
- **Demonstration (10%)** — 30-second in-app sample + 60–90s video script (DEMO-SCRIPT.md).

## Pre-submit checklist

- [ ] API key activated; live translation + avatar generation tested end-to-end on the deployed URL
- [ ] Unverified endpoint shapes confirmed against live responses; README updated if they differ
- [ ] Repo public, README links filled ([LIVE_URL]/[VIDEO_URL]), no secrets in history
- [ ] Demo video ≤3 min, public/unlisted, links on screen correct
- [ ] Live URL opens in a private window; sample runs; wake-up delay noted
- [ ] Submit 31 Dec evening IST (≥6h before deadline); screenshot the confirmation
- [ ] Keep the deploy + key funded/live through 5 Jan 2027
