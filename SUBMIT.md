# Submission notes

**Project:** Sarkari Sahayak — voice-first guide for government certificates
**One line:** बोलिए अपनी भाषा में, पूरी कागज की लिस्ट और सही सरकारी लिंक सुनिए.

## What it does
- Understands a spoken Hinglish / Hindi / Punjabi / Gujarati / Marathi / Bengali /
  Tamil / Telugu / Rajasthani / Bhojpuri sentence.
- Confirms what it heard before showing anything.
- Reads out the complete document list in a natural Indian voice (Google's free
  per-language voice, or an optional local IndicF5 engine).
- Merges several services into one checklist so no document is missed.
- Opens only the official government portal, after a spoken warning.

## Coverage
- 8 states: Madhya Pradesh, Uttar Pradesh, Bihar, Gujarat, Maharashtra, Rajasthan,
  Punjab, Delhi.
- 14 services per state: birth, death, marriage, OBC, SC, ST, EWS, income, domicile,
  ration card, voter ID, pension, scholarship, government job recruitment.
- 112 guides, each with its own portal, issuing office, documents, fee range, time,
  state-specific notes, rejection reasons and status steps.
- 10 languages, each with its own UI, documents and voice.

## Tech
- Static HTML/CSS/JS front end (no framework, no build step).
- `server.js` (Node, zero dependencies): serves the app and proxies text-to-speech.
- Voice is free: a local IndicF5 engine (MIT) or the device voice. No API key, no subscription, nothing in the browser but audio.
- Docker: `docker compose up --build` → `http://localhost:3000`.
- No database, no cookies, no analytics, no personal data, no audio stored.

## Honest limits
- Voice needs either a free local engine or a device voice; if neither exists for a language the app says so plainly instead of playing a wrong-language voice.
- Fee and time are shown as approximate ranges; the exact amount appears on the portal.
- The app never fills or submits a form — that happens only on the government site.
- Rajasthani and Bhojpuri use the Hindi voice model (no separate provider model exists).

## Links to attach
- Running app: `http://127.0.0.1:3000` (or Docker `http://localhost:3000`)
- Repository: this folder
- Demo video: see `DEMO.md` script
