# Sarkari Sahayak — deck outline (7 slides)

## 1. The person we built for
Ramesh, 52, Madhya Pradesh. Needs an OBC certificate for his daughter's scholarship.
He can speak, he cannot read a government portal. He travels 40 km, pays a cyber café,
and still misses one document.
> 1 in 3 applicants lose weeks to a missing paper or a wrong portal.

## 2. What we do
Speak in your language → we confirm what we heard → you hear the full document list →
we merge services into one checklist → we open the official site.
**Voice in, clarity out. Nothing else.**

## 3. Live flow (demo)
Hindi query → confirm card → guide read aloud → merged checklist → official link.
Then switch to ਪੰਜਾਬੀ and ગુજરાતી to show the same data in another language.

## 4. Depth, not a directory
- 8 states × 14 services = 112 guides.
- Each with: documents, online steps, official portal, office, fee range, time,
  state-specific rule, rejection reasons, status steps, form-filling tips.
- Example differences: Samagra ID in MP, Jan Aadhaar in Rajasthan, school leaving
  certificate in Gujarat and Maharashtra, eSewa biometric in Punjab, CO/SDO in Bihar.

## 5. Voice quality is the product
- Voice is free: Google's per-language voice (no key) or an optional local IndicF5
  engine (MIT). 10 Indian languages, each in its own voice.
- Devanagari/mother-tongue text is written for speech, not for reading.
- Sentence-level chunking, parallel synthesis, on-server caching, browser fallback.
- No API key anywhere: the app runs with zero secrets.

## 6. Trust
- 64/64 links are `gov.in` / `nic.in`, domain-checked before display and before opening.
- Disclaimer on every screen and every copied checklist.
- No login, no storage of audio or personal data, no fee, no form filling.

## 7. What is next
More states, more services (ration, pension, land records), offline audio pack,
WhatsApp share, and a district-level "where to go" map.

**Ask:** pilot with one block office / CSC cluster to measure failed applications.
