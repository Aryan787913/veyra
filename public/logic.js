// Veyra shared logic — runs in browser (window.VeyraLogic) and Node tests.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.VeyraLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const VENUES = {
    clinic: {
      label: 'Clinic',
      phrases: [
        'Please show your appointment card.',
        'The doctor will see you in about 20 minutes.',
        'Please take this medicine twice a day, after food.',
        'Do you have pain right now? Point to where it hurts.',
        'Your next visit is on the date written on this card.',
      ],
    },
    pharmacy: {
      label: 'Pharmacy',
      phrases: [
        'This medicine is ready for you now.',
        'Take one tablet in the morning and one at night.',
        'Please wait 10 minutes. We are preparing it.',
        'This one needs a prescription from your doctor.',
        'The total is shown on the screen. Card or cash?',
      ],
    },
    transit: {
      label: 'Transit',
      phrases: [
        'Your train leaves from platform 4.',
        'There is a delay of about 15 minutes.',
        'Please show your ticket or travel card.',
        'The next bus to the city centre is at the time on screen.',
        'This gate is closed. Please use the next gate.',
      ],
    },
    government: {
      label: 'Government desk',
      phrases: [
        'Please take a number and wait for it on the screen.',
        'We need one photo ID with your name on it.',
        'Your form is complete. Keep this receipt.',
        'Come back on the date written on this paper.',
        'Please sign at the bottom of this page.',
      ],
    },
  };

  // Honest, local plain-English helper: swaps common formal words and
  // splits long sentences. It is NOT a translation service.
  const PLAIN_SWAPS = [
    [/\bapproximately\b/gi, 'about'],
    [/\bplease be advised that\b/gi, ''],
    [/\bin order to\b/gi, 'to'],
    [/\butilise\b/gi, 'use'],
    [/\butilize\b/gi, 'use'],
    [/\bcommence\b/gi, 'start'],
    [/\bprior to\b/gi, 'before'],
    [/\bsubsequent to\b/gi, 'after'],
    [/\bdocumentation\b/gi, 'papers'],
    [/\bidentification\b/gi, 'ID'],
    [/\bprescription\b/gi, 'doctor\u2019s note for medicine'],
    [/\bappointment\b/gi, 'visit'],
    [/\bimmediately\b/gi, 'now'],
    [/\badditional\b/gi, 'more'],
    [/\brequire\b/gi, 'need'],
    [/\bassist\b/gi, 'help'],
  ];

  function plainEnglish(text) {
    let out = String(text || '').trim();
    for (const [re, rep] of PLAIN_SWAPS) out = out.replace(re, rep);
    out = out.replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
    if (out) out = out.charAt(0).toUpperCase() + out.slice(1);
    return out;
  }

  function formatTranscript(entries, meta) {
    const m = meta || {};
    const lines = [
      'VEYRA — COUNTER CONVERSATION CARD',
      'Venue: ' + (m.venue || 'Counter'),
      'Date: ' + (m.date || new Date().toISOString()),
      m.sample ? 'NOTE: This card contains SAMPLE demo text, not a real conversation.' : 'Live conversation transcript.',
      '',
    ];
    for (const e of entries || []) {
      const who = e.role === 'customer' ? 'Customer (signed)' : 'Staff';
      lines.push('[' + (e.time || '') + '] ' + who + ': ' + e.text + (e.sample ? '  (sample)' : ''));
    }
    lines.push('', 'Made with Veyra. Sign recognition and signing avatar by the Sign-Speak API.');
    return lines.join('\n');
  }

  // Tolerant extraction: Sign-Speak response shapes beyond the documented
  // endpoints are not fully verified, so we search common fields deeply
  // instead of assuming one exact schema.
  function deepFind(obj, keys, depth) {
    if (!obj || typeof obj !== 'object' || (depth || 0) > 6) return null;
    for (const k of keys) {
      if (typeof obj[k] === 'string' && obj[k].trim()) return obj[k].trim();
    }
    for (const v of Object.values(obj)) {
      if (v && typeof v === 'object') {
        const hit = deepFind(v, keys, (depth || 0) + 1);
        if (hit) return hit;
      }
    }
    return null;
  }

  function extractText(payload) {
    if (!payload) return null;
    if (typeof payload === 'string') return payload.trim() || null;
    const segs = payload.segments || payload.captions || payload.results;
    if (Array.isArray(segs) && segs.length > 1) {
      const joined = segs.map((s) => (typeof s === 'string' ? s : s && (s.text || s.caption))).filter(Boolean).join(' ');
      if (joined.trim()) return joined.trim();
    }
    const direct = deepFind(payload, ['text', 'transcript', 'translation', 'caption', 'result_text']);
    if (direct) return direct;
    if (Array.isArray(segs)) {
      const joined = segs.map((s) => (typeof s === 'string' ? s : s && (s.text || s.caption))).filter(Boolean).join(' ');
      if (joined.trim()) return joined.trim();
    }
    return null;
  }

  function extractMediaUrl(payload, kind) {
    if (!payload || typeof payload !== 'object') return null;
    const keys = kind === 'audio'
      ? ['audio_url', 'audioUrl', 'mp3_url', 'url']
      : ['video_url', 'videoUrl', 'avatar_url', 'output_url', 'url'];
    const hit = deepFind(payload, keys);
    if (hit && /^https?:\/\//.test(hit)) return hit;
    return null;
  }

  function extractJobRef(payload) {
    if (!payload || typeof payload !== 'object') return null;
    const url = deepFind(payload, ['status_url', 'result_url', 'poll_url', 'self']);
    if (url) return { url };
    const id = deepFind(payload, ['id', 'job_id', 'request_id']);
    if (id) return { id };
    return null;
  }

  function isTerminalStatus(payload) {
    const s = payload && typeof payload === 'object' ? deepFind(payload, ['status', 'state']) : null;
    if (!s) return false;
    return /^(complete|completed|succeeded|success|done|failed|error|cancelled|canceled)$/i.test(s);
  }

  return { VENUES, plainEnglish, formatTranscript, extractText, extractMediaUrl, extractJobRef, isTerminalStatus, deepFind };
});
