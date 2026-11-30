/* Sarkari Sahayak — Cloudflare Worker entrypoint (Freebuff Sites).
   Serves the static app through env.ASSETS and proxies the free
   Google per-language voice at /api/tts. No key, no paid API. */

'use strict';

const GOOGLE_LANG = {
  hi: 'hi', en: 'en', gu: 'gu', mr: 'mr', pa: 'pa',
  bn: 'bn', ta: 'ta', te: 'te',
  raj: 'hi', bho: 'hi'
};

const GOOGLE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  'Accept': 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8'
};

const CACHE = new Map();
const CACHE_MAX = 160;
const HITS = new Map();
const WINDOW_MS = 60000;
const LIMIT = 120;

function sleep(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function json(code, obj) {
  return new Response(JSON.stringify(obj), {
    status: code,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

/* simple per-IP rate limit: 120 requests / minute */
function allowed(ip) {
  const now = Date.now();
  let hit = HITS.get(ip);
  if (!hit || now - hit.start > WINDOW_MS) {
    hit = { start: now, count: 0 };
    HITS.set(ip, hit);
  }
  hit.count += 1;
  if (HITS.size > 2000) {
    HITS.forEach(function (v, k) { if (now - v.start > WINDOW_MS) HITS.delete(k); });
  }
  return hit.count <= LIMIT;
}

function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  CACHE.delete(key);
  CACHE.set(key, hit);
  return hit;
}

function cacheSet(key, value) {
  CACHE.set(key, value);
  while (CACHE.size > CACHE_MAX) {
    const first = CACHE.keys().next().value;
    CACHE.delete(first);
  }
}

/* Google reads about 180 characters at a time: longer text is sent in pieces
   and the mp3 frames are joined, so a full sentence is never cut. */
function googleParts(text) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const parts = [];
  let buf = '';
  words.forEach(function (word) {
    if (buf && (buf + ' ' + word).length > 170) { parts.push(buf); buf = word; }
    else buf = buf ? buf + ' ' + word : word;
  });
  if (buf) parts.push(buf);
  return parts;
}

async function googleTTS(text, lang, voice) {
  const base = String(lang).toLowerCase().split('-')[0];
  /* voice may name a language: "hi-IN" reads in Hindi even when the screen
     is in another language */
  const voiceBase = String(voice || '').toLowerCase().split('-')[0];
  const key = GOOGLE_LANG[voiceBase] ? voiceBase : (GOOGLE_LANG[base] ? base : 'hi');
  const tl = GOOGLE_LANG[key] || 'hi';
  const parts = googleParts(text);
  if (!parts.length) throw new Error('empty text');
  const out = [];
  let total = 0;
  for (let i = 0; i < parts.length; i++) {
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob' +
      '&ttsspeed=0.9&tl=' + encodeURIComponent(tl) + '&q=' + encodeURIComponent(parts[i]);
    let res = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(url, { headers: GOOGLE_HEADERS });
      if (res.ok) break;
      if (res.status === 429 || res.status >= 500) {
        await sleep(400 * (attempt + 1));
        continue;
      }
      break;
    }
    if (!res || !res.ok) throw new Error('google tts ' + (res ? res.status : 'no response'));
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!buf.length) throw new Error('google tts empty');
    out.push(buf);
    total += buf.length;
    if (i < parts.length - 1) await sleep(120);
  }
  const merged = new Uint8Array(total);
  let off = 0;
  out.forEach(function (b) { merged.set(b, off); off += b.length; });
  return { buf: merged, type: 'audio/mpeg' };
}

function audioResponse(audio) {
  return new Response(audio.buf, {
    status: 200,
    headers: {
      'Content-Type': audio.type,
      'Content-Length': String(audio.buf.length),
      'Cache-Control': 'public, max-age=604800',
      'Access-Control-Allow-Origin': '*'
    }
  });
}

async function handleTTS(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  if (!allowed(ip)) return json(429, { error: 'too_many_requests' });

  let payload;
  try { payload = JSON.parse((await request.text()) || '{}'); }
  catch (e) { return json(400, { error: 'bad_json' }); }

  const text = String(payload.text || '').replace(/\s+/g, ' ').trim();
  const lang = String(payload.lang || 'hi-IN').toLowerCase();
  const voice = String(payload.voice || 'default');
  if (!text || text.length > 600) return json(400, { error: 'bad_text' });
  if (!/^[a-z]{2,3}(-[a-z]{2,4})?$/.test(lang)) return json(400, { error: 'bad_lang' });

  const key = lang + '|' + voice + '|' + text;
  const cached = cacheGet(key);
  if (cached) return audioResponse(cached);

  try {
    const audio = await googleTTS(text, lang, voice);
    cacheSet(key, audio);
    return audioResponse(audio);
  } catch (err) {
    return json(503, { error: 'tts_failed', message: String(err && err.message ? err.message : err) });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/health') {
      return json(200, { ok: true, engine: 'google', staticAudio: 0 });
    }
    if (path === '/api/tts/status') {
      return json(200, {
        engine: 'google',
        staticAudio: 0,
        free: true,
        languages: Object.keys(GOOGLE_LANG),
        ok: true,
        engineUrl: ''
      });
    }
    if (path === '/api/tts') {
      if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' });
      return handleTTS(request);
    }

    if (!env || !env.ASSETS) return json(500, { error: 'no_assets' });

    let res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.headers.get('Accept') || '').indexOf('text/html') !== -1) {
      const indexReq = new Request(new URL('/index.html', url).toString(), request);
      res = await env.ASSETS.fetch(indexReq);
    }
    return res;
  }
};
