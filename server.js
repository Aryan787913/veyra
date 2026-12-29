// Veyra — the two-way counter. Zero-dependency Node server.
// Serves the static app and proxies Sign-Speak API calls so the API key
// never reaches the browser. Key sources, in order:
//   1. SIGN_SPEAK_API_KEY environment variable (preferred, for deploys)
//   2. X-Veyra-Key header sent by the browser BYO-key field (fallback;
//      stored only in the visitor's localStorage, never logged here)
//
// Verified against Sign-Speak docs/homepage on 2026-12-29:
//   - Base: https://api.sign-speak.com/v1        (sign-speak.com homepage)
//   - Auth: Authorization: Bearer <key>          (sign-speak.com homepage)
//   - POST /sign/translations body {model, input:{url}, sign_language:"ase", language:"en"}
//   - Endpoints /sign/generations, /audio/transcriptions, /audio/speech,
//     /realtime/calls exist; translation/generation/transcription return
//     202 background jobs; speech is synchronous MP3 (docs.sign-speak.com)
// NOT verified (docs subpages were not readable in our fetch): exact request
// bodies for generations/speech/transcriptions/realtime and exact response
// schemas. Those calls below use the same documented envelope style and the
// client extracts results tolerantly. See README "Verified vs unverified".
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = process.env.PORT || 3000;
const API_BASE = (process.env.SIGN_SPEAK_API_BASE || 'https://api.sign-speak.com/v1').replace(/\/$/, '');
const MODEL = process.env.SIGN_SPEAK_MODEL || 'iris.5.glance';
const PUBLIC = path.join(__dirname, 'public');
const MAX_BODY = 2 * 1024 * 1024;

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.txt': 'text/plain' };

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(new Error('body too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function keyFor(req) {
  return process.env.SIGN_SPEAK_API_KEY || req.headers['x-veyra-key'] || null;
}

async function callSignSpeak(req, res, endpoint, payload, opts) {
  const key = keyFor(req);
  if (!key) return sendJson(res, 503, { error: 'no_api_key', message: 'No Sign-Speak API key on the server and none provided. Use Sample mode, or add your own key in Settings.' });
  let upstream;
  try {
    upstream = await fetch(API_BASE + endpoint, {
      method: (opts && opts.method) || 'POST',
      headers: {
        Authorization: 'Bearer ' + key,
        'Content-Type': (opts && opts.contentType) || 'application/json',
        Accept: 'application/json, audio/mpeg, text/plain',
      },
      body: payload == null ? undefined : (Buffer.isBuffer(payload) || typeof payload === 'string' ? payload : JSON.stringify(payload)),
    });
  } catch (e) {
    return sendJson(res, 502, { error: 'upstream_unreachable', message: 'Could not reach the Sign-Speak API. Check your connection and try again.' });
  }
  const ctype = upstream.headers.get('content-type') || '';
  const buf = Buffer.from(await upstream.arrayBuffer());
  // Pass through status + body. Never log bodies (may contain user text).
  res.writeHead(upstream.status, { 'Content-Type': ctype || 'application/json', 'Cache-Control': 'no-store' });
  res.end(buf);
}

const routes = {
  'GET /api/health': (req, res) => sendJson(res, 200, {
    ok: true, app: 'veyra', serverKey: Boolean(process.env.SIGN_SPEAK_API_KEY),
    model: MODEL, apiBase: API_BASE,
  }),

  // Verified shape (homepage example), model upgraded to IRIS 5 per docs.
  'POST /api/sign-translate': async (req, res) => {
    const b = JSON.parse((await readBody(req)).toString() || '{}');
    if (!b.videoUrl || !/^https?:\/\//.test(b.videoUrl)) return sendJson(res, 400, { error: 'videoUrl required (public https link to a signing video)' });
    return callSignSpeak(req, res, '/sign/translations', {
      model: b.model || MODEL, input: { url: b.videoUrl }, sign_language: 'ase', language: 'en',
    });
  },

  // UNVERIFIED body shape — same envelope style as translations.
  'POST /api/sign-generate': async (req, res) => {
    const b = JSON.parse((await readBody(req)).toString() || '{}');
    if (!b.text || !String(b.text).trim()) return sendJson(res, 400, { error: 'text required' });
    return callSignSpeak(req, res, '/sign/generations', {
      input: { text: String(b.text).slice(0, 1000) }, sign_language: 'ase', language: 'en',
    });
  },

  // UNVERIFIED body shape. Docs: synchronous, returns MP3.
  'POST /api/speech': async (req, res) => {
    const b = JSON.parse((await readBody(req)).toString() || '{}');
    if (!b.text || !String(b.text).trim()) return sendJson(res, 400, { error: 'text required' });
    return callSignSpeak(req, res, '/audio/speech', {
      input: { text: String(b.text).slice(0, 1000) }, language: 'en',
    });
  },

  // UNVERIFIED body shape — same envelope style as translations.
  'POST /api/transcribe': async (req, res) => {
    const b = JSON.parse((await readBody(req)).toString() || '{}');
    if (!b.audioUrl || !/^https?:\/\//.test(b.audioUrl)) return sendJson(res, 400, { error: 'audioUrl required (public https link)' });
    return callSignSpeak(req, res, '/audio/transcriptions', {
      input: { url: b.audioUrl }, language: 'en',
    });
  },

  // UNVERIFIED realtime flow: forwards the browser's WebRTC SDP offer to
  // POST /realtime/calls and returns whatever the API answers (SDP or JSON).
  'POST /api/realtime': async (req, res) => {
    const raw = await readBody(req);
    return callSignSpeak(req, res, '/realtime/calls', raw, { contentType: req.headers['content-type'] || 'application/sdp' });
  },

  // Poll a background job. Only same-host /v1 paths are allowed.
  'GET /api/job': async (req, res, url) => {
    const target = url.searchParams.get('url');
    const id = url.searchParams.get('id');
    const kind = url.searchParams.get('kind') || 'sign/translations';
    let endpoint;
    if (target) {
      let u; try { u = new URL(target); } catch { return sendJson(res, 400, { error: 'bad url' }); }
      const base = new URL(API_BASE);
      if (u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return sendJson(res, 400, { error: 'url must be on the Sign-Speak API host' });
      endpoint = u.pathname.slice(base.pathname.length) + u.search;
    } else if (id && /^[A-Za-z0-9._-]+$/.test(id) && /^[a-z/]+$/.test(kind)) {
      endpoint = '/' + kind + '/' + encodeURIComponent(id);
    } else return sendJson(res, 400, { error: 'provide url or id+kind' });
    return callSignSpeak(req, res, endpoint, null, { method: 'GET' });
  },
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = routes[req.method + ' ' + url.pathname];
  if (route) {
    try { await route(req, res, url); }
    catch (e) { if (!res.headersSent) sendJson(res, 400, { error: 'bad_request', message: String(e.message || e) }); }
    return;
  }
  if (url.pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'not found' });
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = path.normalize(path.join(PUBLIC, rel));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

if (require.main === module) server.listen(PORT, () => console.log('Veyra listening on http://localhost:' + PORT + ' (server key: ' + Boolean(process.env.SIGN_SPEAK_API_KEY) + ')'));
module.exports = server;
