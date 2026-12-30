'use strict';
const L = window.VeyraLogic;
const $ = (id) => document.getElementById(id);
const state = { entries: [], venue: 'clinic', serverKey: false, stream: null, pc: null, sampleRunning: false };
const KEY_STORE = 'veyra.signSpeakKey';

function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(t._h); t._h = setTimeout(() => { t.hidden = true; }, 4200); }
function now() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function byoKey() { try { return localStorage.getItem(KEY_STORE) || ''; } catch { return ''; } }
// Static hosts (GitHub Pages) have no /api proxy, so live mode cannot run
// there. Sample mode is the honest demo on a static host; live mode needs
// the Node server deploy (Render, see README).
const STATIC_HOST = /\.github\.io$/.test(location.hostname);
const NO_LIVE_MSG = 'This static demo runs Sample mode only. Live mode needs the server deploy (see README).';
function liveAvailable() { return !STATIC_HOST && (state.serverKey || Boolean(byoKey())); }

async function api(path, opts) {
  const headers = Object.assign({}, (opts && opts.headers) || {});
  const k = byoKey(); if (k) headers['X-Veyra-Key'] = k;
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  return res;
}

function addMessage(role, text, opts) {
  const o = opts || {};
  $('logEmpty')?.remove();
  const entry = { role, text, time: now(), sample: Boolean(o.sample) };
  state.entries.push(entry);
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  const who = role === 'customer' ? 'Customer · signed' : 'Staff';
  div.innerHTML = '<div class="who"></div><div class="text"></div><div class="meta"></div>';
  div.querySelector('.who').textContent = who;
  if (o.sample) { const s = document.createElement('span'); s.className = 'sample-tag'; s.textContent = 'SAMPLE'; div.querySelector('.who').appendChild(s); }
  div.querySelector('.text').textContent = text;
  div.querySelector('.meta').textContent = entry.time + (o.note ? ' · ' + o.note : '');
  $('log').appendChild(div);
  div.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  return entry;
}

// Poll a 202 background job until text/media appears or we give up (~90s).
async function pollJob(payload, kind) {
  let current = payload;
  for (let i = 0; i < 30; i++) {
    if (L.extractText(current) || L.extractMediaUrl(current) || L.extractMediaUrl(current, 'audio')) return current;
    if (L.isTerminalStatus(current)) return current;
    const ref = L.extractJobRef(current);
    if (!ref) return current;
    await new Promise((r) => setTimeout(r, 3000));
    const q = ref.url ? 'url=' + encodeURIComponent(ref.url) : 'id=' + encodeURIComponent(ref.id) + '&kind=' + encodeURIComponent(kind);
    const res = await api('/api/job?' + q);
    if (!res.ok) throw new Error('Job check failed (' + res.status + ')');
    current = await res.json().catch(() => ({}));
  }
  return current;
}

async function postJson(path, body) {
  const res = await api(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const ctype = res.headers.get('content-type') || '';
  if (ctype.includes('audio')) return { audioBlob: await res.blob(), status: res.status };
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 202) {
    const msg = data.message || data.error || ('Request failed (' + res.status + ')');
    throw new Error(msg);
  }
  return { data, status: res.status };
}

// ---------- Sample mode (labelled, no camera/key needed) ----------
const SAMPLE_SCRIPT = [
  { role: 'customer', text: 'Hello. I have a visit today. My name is on this card.', note: 'sample sign → text', delay: 400 },
  { role: 'staff', text: 'Please show your appointment card.', note: 'staff one-tap phrase', delay: 2600 },
  { role: 'customer', text: 'Here it is. I also need my medicine refilled, please.', note: 'sample sign → text', delay: 5200 },
  { role: 'staff', text: 'The doctor will see you in about 20 minutes. Your medicine will be ready after that.', note: 'avatar signs this back in live mode', delay: 7800 },
  { role: 'customer', text: 'Thank you. I will wait here where I can see the screen.', note: 'sample sign → text', delay: 10400 },
];
$('sampleBtn').addEventListener('click', () => {
  if (state.sampleRunning) return;
  state.sampleRunning = true;
  $('sampleBtn').disabled = true; $('sampleBtn').textContent = 'Sample running…';
  document.getElementById('counter').scrollIntoView({ behavior: 'smooth' });
  $('avatarEmptyText').textContent = 'SAMPLE: in live mode the signing avatar video plays here. Sample mode shows text only — it never fakes an avatar.';
  for (const step of SAMPLE_SCRIPT) setTimeout(() => addMessage(step.role, step.text, { sample: true, note: step.note }), step.delay);
  setTimeout(() => {
    state.sampleRunning = false; $('sampleBtn').disabled = false; $('sampleBtn').textContent = '▶ Run the 30-second sample again';
    toast('Sample done. Download or print the conversation card, or go live with a key.');
  }, 12500);
});

// ---------- Venue phrases ----------
function renderVenues() {
  const tabs = $('venueTabs'); tabs.innerHTML = '';
  for (const [key, v] of Object.entries(L.VENUES)) {
    const b = document.createElement('button');
    b.className = 'tab'; b.type = 'button'; b.textContent = v.label; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(key === state.venue));
    b.addEventListener('click', () => { state.venue = key; renderVenues(); });
    tabs.appendChild(b);
  }
  const box = $('phrases'); box.innerHTML = '';
  for (const phrase of L.VENUES[state.venue].phrases) {
    const b = document.createElement('button');
    b.className = 'phrase'; b.type = 'button'; b.textContent = phrase;
    b.addEventListener('click', () => { $('staffText').value = phrase; updatePlainPreview(); signBack(); });
    box.appendChild(b);
  }
}

// ---------- Staff reply ----------
function staffReplyText() {
  const raw = $('staffText').value.trim();
  return $('plainToggle').checked ? L.plainEnglish(raw) : raw;
}
function updatePlainPreview() {
  const show = $('plainToggle').checked && $('staffText').value.trim();
  $('plainPreview').hidden = !show;
  if (show) $('plainPreview').textContent = 'Plain English: ' + L.plainEnglish($('staffText').value);
}
$('staffText').addEventListener('input', updatePlainPreview);
$('plainToggle').addEventListener('change', updatePlainPreview);

async function signBack() {
  const text = staffReplyText();
  if (!text) { toast('Type or tap a staff reply first.'); return; }
  addMessage('staff', text, { note: liveAvailable() ? 'signing avatar requested' : 'text only — no API key yet' });
  if (!liveAvailable()) { toast(STATIC_HOST ? NO_LIVE_MSG : 'Shown as big text. Add a Sign-Speak key in Settings for the signing avatar.'); return; }
  const btn = $('signBackBtn'); btn.disabled = true; btn.textContent = 'Generating avatar…';
  try {
    const { data } = await postJson('/api/sign-generate', { text });
    const final = await pollJob(data, 'sign/generations');
    const url = L.extractMediaUrl(final);
    if (url) {
      const v = $('avatar'); v.src = url; $('avatarEmpty').style.display = 'none';
      v.play().catch(() => {});
      toast('Avatar signing your reply.');
    } else toast('Avatar job accepted but no video URL came back yet. The reply is on screen as text.');
  } catch (e) { toast('Avatar failed: ' + e.message + ' The reply is still on screen as text.'); }
  btn.disabled = false; btn.textContent = 'Sign it back';
}
$('signBackBtn').addEventListener('click', signBack);
$('addOnlyBtn').addEventListener('click', () => {
  const text = staffReplyText();
  if (!text) { toast('Type or tap a staff reply first.'); return; }
  addMessage('staff', text, { note: 'text only' });
});
$('speakBtn').addEventListener('click', async () => {
  const text = staffReplyText();
  if (!text) { toast('Type or tap a staff reply first.'); return; }
  if (!liveAvailable()) { toast(STATIC_HOST ? NO_LIVE_MSG : 'Speech needs a Sign-Speak key (Settings). Text is already on screen.'); return; }
  const btn = $('speakBtn'); btn.disabled = true; btn.textContent = 'Speaking…';
  try {
    const r = await postJson('/api/speech', { text });
    if (r.audioBlob) {
      const a = $('speechAudio'); a.src = URL.createObjectURL(r.audioBlob); a.hidden = false; a.play().catch(() => {});
    } else {
      const url = L.extractMediaUrl(r.data, 'audio');
      if (url) { const a = $('speechAudio'); a.src = url; a.hidden = false; a.play().catch(() => {}); }
      else toast('Speech request accepted but no audio came back.');
    }
  } catch (e) { toast('Speech failed: ' + e.message); }
  btn.disabled = false; btn.textContent = 'Speak it';
});

// ---------- Customer: video link translation (verified endpoint shape) ----------
$('translateBtn').addEventListener('click', async () => {
  const videoUrl = $('videoUrl').value.trim();
  if (!/^https?:\/\//.test(videoUrl)) { toast('Paste a public https link to a signing video.'); return; }
  if (!liveAvailable()) { toast(STATIC_HOST ? NO_LIVE_MSG : 'Live translation needs a Sign-Speak key (Settings). Sample mode works without one.'); return; }
  const btn = $('translateBtn'); btn.disabled = true; btn.textContent = 'Translating…';
  try {
    const { data } = await postJson('/api/sign-translate', { videoUrl });
    const final = await pollJob(data, 'sign/translations');
    const text = L.extractText(final);
    if (text) addMessage('customer', text, { note: 'IRIS 5 sign → text' });
    else toast('Translation job accepted but no text came back yet. Try again in a moment.');
  } catch (e) { toast('Translation failed: ' + e.message); }
  btn.disabled = false; btn.textContent = 'Translate';
});

// ---------- Customer: camera + realtime (WebRTC, flow unverified) ----------
$('cameraBtn').addEventListener('click', async () => {
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop()); state.stream = null;
    $('camera').srcObject = null; $('cameraEmpty').style.display = '';
    $('cameraBtn').textContent = 'Turn camera on'; $('realtimeBtn').disabled = true; $('liveTag').hidden = true;
    return;
  }
  try {
    state.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    $('camera').srcObject = state.stream; $('cameraEmpty').style.display = 'none';
    $('cameraBtn').textContent = 'Turn camera off'; $('realtimeBtn').disabled = false;
  } catch { toast('Camera permission was not given. You can still use a video link or the sample.'); }
});

$('realtimeBtn').addEventListener('click', async () => {
  if (!state.stream) { toast('Turn the camera on first.'); return; }
  if (!liveAvailable()) { toast(STATIC_HOST ? NO_LIVE_MSG : 'Live signing needs a Sign-Speak key (Settings).'); return; }
  const btn = $('realtimeBtn'); btn.disabled = true; btn.textContent = 'Connecting…';
  try {
    // UNVERIFIED flow: docs confirm POST /realtime/calls streams a browser
    // camera over WebRTC and sends results as events, but the exact SDP /
    // event shapes were not readable in our docs fetch. We send a standard
    // SDP offer and listen on a data channel for JSON text events.
    const pc = new RTCPeerConnection(); state.pc = pc;
    state.stream.getTracks().forEach((t) => pc.addTrack(t, state.stream));
    const dc = pc.createDataChannel('events');
    dc.onmessage = (ev) => {
      try {
        const payload = JSON.parse(ev.data);
        const text = L.extractText(payload);
        if (text) addMessage('customer', text, { note: 'live IRIS 5' });
      } catch { /* non-JSON event ignored */ }
    };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    const res = await api('/api/realtime', { method: 'POST', headers: { 'Content-Type': 'application/sdp' }, body: offer.sdp });
    const answer = await res.text();
    if (!res.ok) throw new Error('Realtime rejected (' + res.status + '). Use video-link translation instead.');
    if (answer.includes('v=0')) await pc.setRemoteDescription({ type: 'answer', sdp: answer });
    $('liveTag').hidden = false; btn.textContent = 'Live — sign now';
    toast('Live. Sign to the camera; text appears in the conversation.');
  } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = 'Start live signing'; }
});

// ---------- Export / print / clear ----------
function transcriptText() {
  return L.formatTranscript(state.entries, {
    venue: L.VENUES[state.venue].label, date: new Date().toLocaleString(),
    sample: state.entries.some((e) => e.sample),
  });
}
$('exportBtn').addEventListener('click', () => {
  if (!state.entries.length) { toast('Nothing to export yet — run the sample first.'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([transcriptText()], { type: 'text/plain' }));
  a.download = 'veyra-conversation-card.txt'; a.click(); URL.revokeObjectURL(a.href);
});
$('printBtn').addEventListener('click', () => {
  if (!state.entries.length) { toast('Nothing to print yet — run the sample first.'); return; }
  $('printCard').textContent = transcriptText(); window.print();
});
$('clearBtn').addEventListener('click', () => location.reload());

// ---------- Settings / mode ----------
$('settingsBtn').addEventListener('click', () => { $('byoKey').value = byoKey(); $('settings').showModal(); });
$('saveKeyBtn').addEventListener('click', () => {
  const v = $('byoKey').value.trim();
  try { v ? localStorage.setItem(KEY_STORE, v) : localStorage.removeItem(KEY_STORE); } catch {}
  refreshMode(); toast(v ? 'Key saved in this browser only.' : 'Key removed.');
});
$('removeKeyBtn').addEventListener('click', () => { $('byoKey').value = ''; try { localStorage.removeItem(KEY_STORE); } catch {} refreshMode(); toast('Key removed.'); });
$('textSizeBtn').addEventListener('click', (e) => {
  const on = document.body.classList.toggle('big-text');
  e.currentTarget.setAttribute('aria-pressed', String(on));
});

function refreshMode() {
  const pill = $('modePill');
  if (STATIC_HOST) { pill.textContent = 'Sample mode — static demo'; pill.classList.remove('live'); }
  else if (state.serverKey) { pill.textContent = '● Live mode (server key)'; pill.classList.add('live'); }
  else if (byoKey()) { pill.textContent = '● Live mode (your key)'; pill.classList.add('live'); }
  else { pill.textContent = 'Sample mode — add a key for live'; pill.classList.remove('live'); }
  $('serverKeyState').textContent = STATIC_HOST
    ? 'This is the static demo (no server), so live mode and keys do not apply here. Run the sample, or use the server deploy for live mode.'
    : state.serverKey
      ? 'The server already has a Sign-Speak key. You do not need to add one.'
      : 'The server has no key yet. Add your own below, or use Sample mode.';
}

if (STATIC_HOST) refreshMode();
else fetch('/api/health').then((r) => { if (!r.ok) throw new Error('no health'); return r.json(); }).then((h) => { state.serverKey = Boolean(h.serverKey); refreshMode(); }).catch(refreshMode);
renderVenues();
