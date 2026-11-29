/* Sarkari Sahayak server
   - serves the static app
   - proxies text-to-speech to a FREE engine running on your own machine
     (IndicF5 / IndicTTS / Piper), so there is no paid API and no key anywhere
   - if no engine is running the app falls back to the device voice, or to
     pre-generated clips in audio/*, and still works
   Engine contract: POST <TTS_URL>/tts  {text, lang, voice}  ->  audio/wav | audio/mpeg
                    GET  <TTS_URL>/health                       ->  {engine: "indicf5"}
   Run: node server.js      (PORT, HOST, TTS_URL in .env or the environment) */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;

/* ------------------------------ env ------------------------------ */

function readEnvFile() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  fs.readFileSync(file, 'utf8').split(/\r?\n/).forEach((line) => {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) return;
    if (process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  });
}
readEnvFile();

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const TTS_URL = String(process.env.TTS_URL || '').replace(/\/+$/, '');

/* Free fallback voice that needs no key and no install: Google's own speech
   service, used per language (hi, en, gu, mr, pa, bn, ta, te ...), so every
   language is read by a voice of THAT language and not by an English voice.
   Turn it off with GOOGLE_TTS=off. */
const GOOGLE_TTS = String(process.env.GOOGLE_TTS || 'on').toLowerCase() !== 'off';
const GOOGLE_LANG = {
  hi: 'hi', en: 'en', gu: 'gu', mr: 'mr', pa: 'pa',
  bn: 'bn', ta: 'ta', te: 'te',
  /* Rajasthani and Bhojpuri have no own engine voice: Hindi is their script
     and their nearest voice, so they are read by the Hindi voice. */
  raj: 'hi', bho: 'hi'
};

/* how many pre-generated clips are bundled (audio/index.json) */
let STATIC_COUNT = 0;
(function countStatic() {
  try {
    const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'audio', 'index.json'), 'utf8'));
    Object.keys(index).forEach((lang) => { STATIC_COUNT += Object.keys(index[lang] || {}).length; });
  } catch (e) { STATIC_COUNT = 0; }
})();

/* --------------------------- tts cache --------------------------- */

const CACHE = new Map();
const CACHE_MAX = 160;

function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  CACHE.delete(key);
  CACHE.set(key, hit);
  return hit;
}

function cacheSet(key, value) {
  CACHE.set(key, value);
  while (CACHE.size > CACHE_MAX) CACHE.delete(CACHE.keys().next().value);
}

/* simple per-IP rate limit: 120 requests / minute (local engine is cheap) */
const HITS = new Map();
function allowed(ip) {
  const now = Date.now();
  const rec = HITS.get(ip) || { count: 0, reset: now + 60000 };
  if (now > rec.reset) { rec.count = 0; rec.reset = now + 60000; }
  rec.count += 1;
  HITS.set(ip, rec);
  return rec.count <= 120;
}

/* ------------------------------ engine ---------------------------- */

const GOOGLE_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  'Referer': 'https://translate.google.com/',
  'Accept': 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8'
};

/* Google reads about 180 characters at a time: longer text is sent in pieces
   and the mp3 frames are joined, so a full sentence is never cut. */
function googleParts(text) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const parts = [];
  let buf = '';
  words.forEach((word) => {
    if (buf && (buf + ' ' + word).length > 170) { parts.push(buf); buf = word; }
    else buf = buf ? buf + ' ' + word : word;
  });
  if (buf) parts.push(buf);
  return parts;
}

async function googleTTS(text, lang, voice) {
  const base = String(lang).toLowerCase().split('-')[0];
  /* voice may name a language: "hi-IN" reads in Hindi even when the screen is
     in another language */
  const voiceBase = String(voice || '').toLowerCase().split('-')[0];
  const key = GOOGLE_LANG[voiceBase] ? voiceBase : (GOOGLE_LANG[base] ? base : 'hi');
  const tl = GOOGLE_LANG[key] || 'hi';
  const parts = googleParts(text);
  if (!parts.length) throw new Error('empty text');
  const out = [];
  for (const part of parts) {
    const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob' +
      '&ttsspeed=0.9&tl=' + encodeURIComponent(tl) + '&q=' + encodeURIComponent(part);
    let res = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(url, { headers: GOOGLE_HEADERS, signal: AbortSignal.timeout(15000) });
      if (res.ok) break;
      /* busy or throttled: wait a moment and ask again */
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      break;
    }
    if (!res || !res.ok) throw new Error('google tts ' + (res ? res.status : 'no response'));
    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length) throw new Error('google tts empty');
    out.push(buf);
    if (out.length < parts.length) await new Promise((r) => setTimeout(r, 120));
  }
  return { buf: Buffer.concat(out), type: 'audio/mpeg' };
}

async function engineInfo() {
  const base = {
    staticAudio: STATIC_COUNT,
    free: true,
    languages: GOOGLE_TTS ? Object.keys(GOOGLE_LANG) : []
  };
  if (!TTS_URL) return Object.assign({ engine: GOOGLE_TTS ? 'google' : 'none' }, base);
  try {
    const res = await fetch(TTS_URL + '/health', { signal: AbortSignal.timeout(2000) });
    if (!res.ok) throw new Error('health ' + res.status);
    const data = await res.json().catch(() => ({}));
    if (!data || data.ok === false) throw new Error('unhealthy');
    return Object.assign({
      engine: data.engine || 'custom',
      languages: data.languages || base.languages,
      voices: data.voices || []
    }, base);
  } catch (e) {
    return Object.assign({ engine: GOOGLE_TTS ? 'google' : 'none' }, base);
  }
}

async function engineSynthesize(text, lang, voice) {
  const res = await fetch(TTS_URL + '/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: text, lang: lang, voice: voice || 'default', speed: 0.98 }),
    signal: AbortSignal.timeout(60000)
  });
  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    const err = new Error('engine ' + res.status + ' ' + raw.slice(0, 120));
    err.status = res.status;
    throw err;
  }
  const type = res.headers.get('content-type') || 'audio/wav';
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error('engine returned empty audio');
  return { buf: buf, type: type };
}

/* own engine first (offline, best), then the free per-language voice */
async function synthesize(text, lang, voice) {
  if (TTS_URL) {
    try {
      return await engineSynthesize(text, lang, voice);
    } catch (err) {
      if (!GOOGLE_TTS) throw err;
      console.error('[tts] local engine failed, using free language voice:', err.message);
    }
  }
  if (GOOGLE_TTS) return googleTTS(text, lang, voice);
  const err = new Error('no_engine');
  err.status = 503;
  throw err;
}

function sendJSON(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

async function handleStatus(req, res) {
  const info = await engineInfo();
  info.ok = true;
  info.engineUrl = TTS_URL ? 'local' : '';
  sendJSON(res, 200, info);
}

function handleTTS(req, res) {
  const ip = req.socket.remoteAddress || 'local';
  if (!TTS_URL && !GOOGLE_TTS) return sendJSON(res, 503, { error: 'no_engine' });
  if (!allowed(ip)) return sendJSON(res, 429, { error: 'too_many_requests' });

  let body = '';
  let tooBig = false;
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > 8000) { tooBig = true; req.destroy(); }
  });
  req.on('end', async () => {
    if (tooBig) return;
    let payload;
    try { payload = JSON.parse(body || '{}'); } catch (e) {
      return sendJSON(res, 400, { error: 'bad_json' });
    }
    const text = String(payload.text || '').replace(/\s+/g, ' ').trim();
    const lang = String(payload.lang || 'hi-IN').toLowerCase();
    const voice = String(payload.voice || 'default');
    if (!text || text.length > 600) return sendJSON(res, 400, { error: 'bad_text' });
    if (!/^[a-z]{2,3}(-[a-z]{2,4})?$/.test(lang)) return sendJSON(res, 400, { error: 'bad_lang' });

    const key = crypto.createHash('sha1').update(lang + '|' + voice + '|' + text).digest('hex');
    const cached = cacheGet(key);
    if (cached) {
      res.writeHead(200, {
        'Content-Type': cached.type,
        'Content-Length': cached.buf.length,
        'Cache-Control': 'public, max-age=604800'
      });
      return res.end(cached.buf);
    }

    try {
      const audio = await synthesize(text, lang, voice);
      cacheSet(key, audio);
      res.writeHead(200, {
        'Content-Type': audio.type,
        'Content-Length': audio.buf.length,
        'Cache-Control': 'public, max-age=604800'
      });
      res.end(audio.buf);
    } catch (err) {
      console.error('[tts]', err.message);
      sendJSON(res, 502, { error: 'voice_failed' });
    }
  });
}

/* ---------------------------- static ----------------------------- */

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.webmanifest': 'application/manifest+json'
};

function cacheHeader(ext) {
  /* code must never be served stale: a cached app.js hides fixes */
  if (ext === '.json' || ext === '.js' || ext === '.css' || ext === '.html') return 'no-cache';
  if (ext === '.mp3' || ext === '.wav' || ext === '.ogg') return 'public, max-age=2592000';
  return 'public, max-age=3600';
}

function serveStatic(req, res) {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch (e) { res.writeHead(400); return res.end('Bad request'); }

  if (pathname === '/') pathname = '/index.html';
  const filePath = path.join(ROOT, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''));
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      /* No pre-generated clips yet: answer "none", not a 404 error. */
      if (pathname === '/audio/index.json') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        return res.end('{}');
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': cacheHeader(ext)
    };
    const range = req.headers.range;
    if (range && (ext === '.mp3' || ext === '.wav' || ext === '.ogg')) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(String(range));
      if (m) {
        let start = m[1] ? Number(m[1]) : 0;
        let end = m[2] ? Number(m[2]) : stat.size - 1;
        if (start >= stat.size) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + stat.size });
          return res.end();
        }
        end = Math.min(end, stat.size - 1);
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
        headers['Accept-Ranges'] = 'bytes';
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        return fs.createReadStream(filePath, { start: start, end: end }).pipe(res);
      }
    }
    headers['Content-Length'] = stat.size;
    headers['Accept-Ranges'] = 'bytes';
    res.writeHead(200, headers);
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.url === '/api/health') {
    return sendJSON(res, 200, { ok: true, engine: TTS_URL ? 'configured' : 'none', staticAudio: STATIC_COUNT });
  }
  if (req.url === '/api/tts/status') return handleStatus(req, res);
  if (req.url === '/api/tts') {
    if (req.method !== 'POST') return sendJSON(res, 405, { error: 'method_not_allowed' });
    return handleTTS(req, res);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405); return res.end('Method not allowed');
  }
  serveStatic(req, res);
});

server.listen(PORT, HOST, () => {
  console.log('Sarkari Sahayak on http://' + HOST + ':' + PORT);
  console.log('voice engine:', TTS_URL ? TTS_URL : 'none installed');
  console.log('free language voice:', GOOGLE_TTS ? 'on (Google, one voice per language)' : 'off');
  console.log('pre-generated clips:', STATIC_COUNT);
});
