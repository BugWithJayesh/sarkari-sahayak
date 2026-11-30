# Sarkari Sahayak — बोलिए, कागज की पूरी लिस्ट पाइए

Voice-first guide for Indian government certificates. A person speaks (or types) in
their own language, confirms what was heard, hears the full document list in a natural
Indian voice, and can merge several services into one checklist before going to the
official government website.

**No form is filled here, no fee is taken, no personal data is stored.**
**No paid API and no key anywhere — the voice is free and runs on your own machine.**

**Live demo:** https://sarkari-sahayak-pzytae.freebuff.site

## What is inside

| | |
|---|---|
| States | 8 — Madhya Pradesh, Uttar Pradesh, Bihar, Gujarat, Maharashtra, Rajasthan, Punjab, Delhi |
| Services per state | 14 — birth, death, marriage, OBC, SC, ST, EWS, income, domicile, ration card, voter ID, pension, scholarship, job recruitment |
| Guides | 112 (every state has its own portal, office, fee range and rules) |
| Languages | 10 — हिन्दी, English, ગુજરાતી, मराठी, ਪੰਜਾਬੀ, राजस्थानी, भोजपुरी, বাংলা, தமிழ், తెలుగు |
| Voice | free local IndicF5 (MIT) or Google's free per-language voice — never a paid API |
| Voice on/off | 🔊 / 🔇 in the top bar: one tap mutes every sound, one tap brings it back |
| Links | 112/112 official `gov.in` / `nic.in`, checked before they are shown or opened |

Each guide has: what it is, who can apply, complete document list, step-by-step online
process, direct official link, offline process, fee and time, what is special in that
state, common rejection reasons, how to check status, what to do if the site does not
open, form-filling tips, and the disclaimer.

## Run it

```bash
node server.js          # or: npm start
# open http://127.0.0.1:3000
```

The app needs this small server: it serves the files, and (optionally) proxies a local
text-to-speech engine. Opening `index.html` from disk (`file://`) will not work because
the JSON data needs HTTP.

Docker (no `.env`, no keys, no npm install needed):

```bash
docker compose up --build
# open http://localhost:3000
```

The app starts with zero configuration; `.env.example` lists the optional settings.

## Devices and browsers

| Device | What works |
|---|---|
| Android 6+ (Chrome, Samsung Internet, Edge) | speaking, listening, reading |
| iPhone / iPad (iOS 14.5+ Safari) | speaking, listening, reading |
| Older iPhone / Android WebView | typing and reading; mic is explained and replaced by the tap-to-choose list |
| Windows / macOS / Linux (Chrome, Edge) | speaking, listening, reading |
| Firefox | typing and reading; no speech recognition (the mic card says so) |

- A short guide opens over the home screen once per visit (reopen with ❓). It
  includes a live check of that device: mic, voice, typing.
- The microphone needs `localhost` or `https://`. On a plain `http://192.168.x.x`
  address the app says so and typing is used instead.
- Old engines: no lookbehind regex or Unicode property escapes in the source
  (they break the whole file on Safari < 16.4), ES5 syntax throughout, `fetch`
  falls back to XHR, `closest`/`classList.toggle` have fallbacks, and a small
  built-in Promise fallback keeps Android 4 / iOS 7 WebViews usable. A browser
  without `JSON`/`classList` gets a plain "update your browser" card.
- iPhone safe areas, 100vh, flex gap, tap highlight and touch delays are handled
  in CSS; sound is unlocked on the first tap, including iOS 12 where pointer
  events do not exist.

## Voice — three free layers, no API key

The app tries them in this order and uses the first that works:

**1. Pre-generated clips (`audio/`)** — if you bake clips once, playback costs nothing
forever and works offline. Lookup is `audio/<lang>/<sha1(lang|text)>.<ext>`, listed in
`audio/index.json`.

**2. Local engine through `/api/tts`** — free open-source software on your own machine:

```bash
pip install -r tools/tts-requirements.txt
# 5-15 s clean recording of one speaker, no music:
set INDICF5_REF=voice\ref.wav          # PowerShell: $env:INDICF5_REF="voice\ref.wav"
set INDICF5_REF_TEXT=<exact words in that clip>
python tools/indicf5_server.py          # http://127.0.0.1:5055
```

Then put `TTS_URL=http://127.0.0.1:5055` in `.env` and restart `node server.js`.
The app then shows "स्टूडियो आवाज़" in the voice menu and speaks with IndicF5's
near-human voice in all 8 Indian languages (Hindi, Bengali, Gujarati, Marathi, Punjabi,
Tamil, Telugu + Kannada/Malayalam/Odia/Assamese).

- **IndicF5** (`ai4bharat/IndicF5`, MIT): one model, 11 languages, zero-shot — you supply
  the reference voice. Best quality. Needs a GPU (6 GB+) for comfortable speed; on CPU it
  is slow but still free.
- **IndicTTS / Coqui FastPitch** works with the same contract if you put a small HTTP
  wrapper in front of it: `POST /tts {text, lang} -> audio/wav`, `GET /health -> {ok}`.
- **Piper** is the lightest CPU option for Hindi (`hi_IN-rohan-medium` from
  `rhasspy/piper-voices`). Note its Hindi voices are non-commercial (CC BY-NC-SA /
  IndicTTS terms) and the engine is GPL-3.0 — fine for a free public guide, check before
  commercial use.

**3. Device voice (always available, free, offline)** — the app picks the best voice that
actually matches the language: Edge/Windows natural voices (`Swara`, `Madhur`), Google's
on-device voices on Android, Apple voices on iOS. It never lets an English voice read
Devanagari — that mismatch is what made browser speech sound robotic before. The voice menu
lists every matching voice on the device, plus "आवाज़ बंद".

If a device has no voice for a language and no engine is running, the app says so in plain
words instead of playing wrong-language gibberish.

### Why no paid voice
Sarvam/ElevenLabs style APIs charge per character and need a secret on a server forever.
Everything above is free software you can keep running (or bake into files) with no
subscription, no key and no vendor lock-in.

## Voice flow

1. Big mic → speak or type. Interim text appears while speaking.
2. Confirm: "आपने कहा — मध्य प्रदेश, जाति प्रमाण पत्र ओबीसी. सही है?" with हां / बदलें.
3. Guide opens; the document list is read aloud.
4. "चेकलिस्ट बनाओ" → pick several services → one merged, de-duplicated list.
5. "सरकारी लिंक खोलें" → warning first, then the official site in a new tab.
6. Every screen has 🔊 सुनिए and ↺ शुरू से.

## Noise and mistakes

- No speech → "आवाज नहीं आई"; two failures → typed search is highlighted.
- Mic denied or unsupported → typed search plus language switch, nothing breaks.
- Unclear service → three numbered guesses, pick by tap or say "एक / दो / तीन".
- Matching is mark-insensitive, so "ગુજરાતમાં", "மத்திய பிரதேசத்தில்" or a different
  matra spelling still finds the right state; place suffixes are handled.
- The state dropdown always overrides a guess; saying a state name switches the state.

## Files

```
index.html              screens: home, confirm, service, checklist select, checklist
app.js                  state machine, voice, parsing, rendering
styles.css              mobile-first UI
server.js               static server + /api/tts proxy to the local engine (no key)
data/services.json      64 guides (Hindi, Devanagari so the voice sounds natural)
data/lang/<code>.json   10 language files: UI, documents, per-service text, states
audio/index.json        optional pre-generated clips index
tools/indicf5_server.py free IndicF5 TTS server (POST /tts, GET /health)
tools/tts-requirements.txt
tools/gen-services.js   regenerates services.json
tools/patch-lang.js     keeps every language file in sync
Dockerfile, docker-compose.yml
```

## Truthfulness rules

- Only `.gov.in` / `.nic.in` links are displayed or opened.
- Fee is shown as a range with "approximate"; the exact amount is always on the portal.
- The disclaimer is on every screen and in every copied checklist.
- Nothing is stored: no audio, no transcript, no personal detail, no analytics.
