#!/usr/bin/env python3
"""
Self-healing Gemini JSON helper for FinValio Oracle VM automations.
- Tries preferred fast models first.
- If preferred models fail (404 deprecated, 503 overloaded, 429 rate-limited),
  automatically queries /v1beta/models to discover live working generateContent models
  and retries with backoff so scheduled jobs never permanently break on model retirements.
"""
from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.request

PREFERRED_MODELS = [
    "gemini-3-flash-preview",
    "gemini-flash-lite-latest",
    "gemini-3.8-flash",
    "gemini-2.5-flash",
]


def _discover_live_text_models(api_key: str) -> list[str]:
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models?key={api_key}"
        with urllib.request.urlopen(url, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        out = []
        for m in data.get("models", []):
            if "generateContent" not in (m.get("supportedGenerationMethods") or []):
                continue
            name = (m.get("name") or "").replace("models/", "")
            low = name.lower()
            if not name or any(bad in low for bad in ("tts", "image", "embed", "lyria", "veo", "vision", "aqa")):
                continue
            if "flash" in low or "pro" in low:
                out.append(name)
        # Prefer flash models first (faster & higher quota)
        out.sort(key=lambda n: (0 if "flash" in n.lower() else 1, 0 if "lite" in n.lower() else 1, n))
        return out
    except Exception as e:
        print(f"[gemini_helper] live model discovery failed: {e}", file=sys.stderr, flush=True)
        return []


def call_gemini_json(
    api_key: str,
    prompt: str,
    temperature: float = 0.4,
    timeout: int = 90,
) -> dict:
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
        },
    }).encode("utf-8")

    tried = set()
    candidates = list(PREFERRED_MODELS)
    discovered = False
    errors = []

    idx = 0
    while idx < len(candidates):
        model = candidates[idx]
        idx += 1
        if model in tried:
            continue
        tried.add(model)

        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        for attempt in range(2):
            try:
                req = urllib.request.Request(
                    url,
                    data=payload,
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                txt = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(txt)
            except urllib.error.HTTPError as e:
                errors.append(f"{model}:HTTP{e.code}")
                if e.code == 404:
                    break  # Deprecated/unavailable model -> move to next immediately
                if e.code in (429, 500, 503):
                    time.sleep(3 * (attempt + 1))
                    continue
                break
            except Exception as e:
                errors.append(f"{model}:{type(e).__name__}")
                time.sleep(2 * (attempt + 1))

        # If preferred list exhausted without success, dynamically discover live models
        if idx >= len(candidates) and not discovered:
            discovered = True
            for m in _discover_live_text_models(api_key):
                if m not in tried:
                    candidates.append(m)

    raise RuntimeError(f"All Gemini models failed ({', '.join(errors[-8:])})")
