"""Optional Groq rewording. Returns None on ANY problem so the rule-based reply is used."""
import os

import httpx

URL = "https://api.groq.com/openai/v1/chat/completions"
SYSTEM = (
    "You rewrite hospital assistant replies in simple, warm, short language for elderly patients. "
    "Keep EVERY fact, name, block, floor and number exactly as given. Do not add facts, medical advice or new places. "
    "Reply only with the rewritten text, in the same language as the input."
)


def rephrase(reply: str, language: str):
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        return None
    try:
        r = httpx.post(
            URL,
            headers={"Authorization": f"Bearer {key}"},
            json={
                "model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
                "temperature": 0.2,
                "max_tokens": 300,
                "messages": [{"role": "system", "content": SYSTEM}, {"role": "user", "content": reply}],
            },
            timeout=4.0,
        )
        r.raise_for_status()
        out = r.json()["choices"][0]["message"]["content"].strip()
        return out or None
    except Exception:
        return None
