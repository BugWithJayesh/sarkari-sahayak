#!/usr/bin/env python3
"""Free, no-API-key text-to-speech server for Sarkari Sahayak.

Engine: AI4Bharat IndicF5 (MIT licence) — one model, 11 Indian languages,
near-human quality. It is a zero-shot voice-cloning model, so you give it a
short clean reference recording (5-15 s) and it speaks everything in that voice.

    pip install -r tools/tts-requirements.txt
    python tools/indicf5_server.py

Environment:
    INDICF5_MODEL     default ai4bharat/IndicF5
    INDICF5_REF       path to your reference wav (5-15 s, one speaker, no music)
    INDICF5_REF_TEXT  exact words spoken in that wav (needed by the model)
    TTS_PORT          default 5055
    TTS_DEVICE        cuda | cpu (default: cuda when available)

Then start the site with TTS_URL=http://127.0.0.1:5055  (see .env.example).

Contract used by server.js:
    GET  /health -> {"ok": true, "engine": "indicf5", "languages": [...]}
    POST /tts    {"text": "...", "lang": "hi-IN"} -> audio/wav
"""
import io
import os
import time

import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel

MODEL_ID = os.environ.get("INDICF5_MODEL", "ai4bharat/IndicF5")
REF_AUDIO = os.environ.get("INDICF5_REF", "voice/ref.wav")
REF_TEXT = os.environ.get("INDICF5_REF_TEXT", "")
PORT = int(os.environ.get("TTS_PORT", "5055"))
DEVICE = os.environ.get("TTS_DEVICE") or ("cuda" if torch.cuda.is_available() else "cpu")

LANGUAGES = ["hi-IN", "bn-IN", "gu-IN", "mr-IN", "pa-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN", "or-IN", "as-IN"]

app = FastAPI(title="IndicF5 TTS for Sarkari Sahayak")
CACHE = {}
_model = None


def model():
    global _model
    if _model is None:
        from transformers import AutoModel

        _model = AutoModel.from_pretrained(MODEL_ID, trust_remote_code=True)
        if DEVICE == "cuda":
            _model = _model.to("cuda")
        _model.eval()
    return _model


class TTSRequest(BaseModel):
    text: str = ""
    lang: str = "hi-IN"
    voice: str = "default"
    speed: float = 1.0


@app.get("/health")
def health():
    return {
        "ok": True,
        "engine": "indicf5",
        "languages": LANGUAGES,
        "ref": os.path.basename(REF_AUDIO) if REF_AUDIO else "",
        "device": DEVICE,
    }


@app.post("/tts")
def tts(req: TTSRequest):
    text = " ".join(req.text.split())
    if not text:
        return JSONResponse({"error": "empty_text"}, status_code=400)
    if len(text) > 600:
        return JSONResponse({"error": "text_too_long"}, status_code=400)
    if not os.path.exists(REF_AUDIO):
        return JSONResponse(
            {"error": "ref_missing", "hint": "set INDICF5_REF to a 5-15 s wav of one speaker"},
            status_code=503,
        )

    key = (text, req.lang)
    if key in CACHE:
        return Response(CACHE[key], media_type="audio/wav")

    started = time.time()
    try:
        wav = model()(text, ref_audio_path=REF_AUDIO, ref_text=REF_TEXT)
    except Exception as exc:  # surface the real reason to the server log
        return JSONResponse({"error": "synth_failed", "detail": str(exc)[:300]}, status_code=500)

    audio = np.asarray(wav, dtype=np.float32).squeeze()
    peak = float(np.max(np.abs(audio))) or 1.0
    if peak > 1.0:
        audio = audio / peak * 0.98

    buf = io.BytesIO()
    sf.write(buf, audio, 24000, format="WAV", subtype="PCM_16")
    data = buf.getvalue()

    if len(CACHE) > 400:
        CACHE.pop(next(iter(CACHE)))
    CACHE[key] = data
    print(f"[indicf5] {req.lang} {len(text)} chars -> {len(data)//1024} KB in {time.time()-started:.1f}s", flush=True)
    return Response(data, media_type="audio/wav")


if __name__ == "__main__":
    import uvicorn

    print(f"IndicF5 on http://127.0.0.1:{PORT} (device: {DEVICE})")
    if not os.path.exists(REF_AUDIO):
        print(f"WARNING: reference audio not found at {REF_AUDIO} — set INDICF5_REF")
    uvicorn.run(app, host="127.0.0.1", port=PORT, log_level="warning")
