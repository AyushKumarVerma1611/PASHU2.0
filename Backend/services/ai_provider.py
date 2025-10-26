import os
import base64
from typing import Dict, Any

USE_PROVIDER = None
if os.getenv("OPENAI_API_KEY"):
    USE_PROVIDER = "openai"
elif os.getenv("GEMINI_API_KEY"):
    USE_PROVIDER = "gemini"

# Local mapping helpers to normalize breed names to frontend keys where possible
CANONICAL_BREED_MAP = {
    "murrah buffalo": "Murrah",
    "red sindhi": "Red_Sindhi",
    "holstein friesian": "Holstein_Friesian",
    "brown swiss": "Brown_Swiss",
    "red dane": "Red_Dane",
    "sahiwal": "Sahiwal",
    "gir": "Gir",
    "kankrej": "Kankrej",
    "rathi": "Rathi",
    "ongole": "Ongole",
    "hallikar": "Hallikar",
    "nagori": "Nagori",
    "nagpuri": "Nagpuri",
    "vechur": "Vechur",
    "ayrshire": "Ayrshire",
    "jersey": "Jersey",
    "deoni": "Deoni",
    "dangi": "Dangi",
    "tharparkar": "Tharparkar",
    "banni": "Banni",
}


def _normalize_name(name: str) -> str:
    return (name or "").strip().lower().replace("_", " ")


def _canonicalize_breed_name(name: str) -> str:
    key = CANONICAL_BREED_MAP.get(_normalize_name(name))
    return key or name


def _normalize(pred: Dict[str, Any]) -> Dict[str, Any]:
    pred.setdefault("confidence", 0.85)
    if pred.get("breed"):
        pred["breed"] = _canonicalize_breed_name(pred["breed"])
    return pred


# Fallback placeholder if provider not configured
BREED_KB = {
    "gir": {
        "breed": "Gir",
        "scientific_name": "Bos indicus",
        "other_names": ["Gyr"],
        "milk_yield": "10-12 liters/day",
        "regions": ["Gujarat", "Rajasthan"],
        "key_features": ["Red coat with white patches", "Curved horns"],
        "description": "Gir is a famous dairy breed from Gujarat known for high milk yield.",
    },
    "sahiwal": {
        "breed": "Sahiwal",
        "scientific_name": "Bos indicus",
        "other_names": ["Lambi Bar"],
        "milk_yield": "8-10 liters/day",
        "regions": ["Punjab", "Haryana"],
        "key_features": ["Reddish dun color", "Loose skin"],
        "description": "Sahiwal is a renowned dairy breed native to Punjab region.",
    },
    "murrah": {
        "breed": "Murrah",
        "scientific_name": "Bubalus bubalis",
        "other_names": [],
        "milk_yield": "10-15 liters/day",
        "regions": ["Haryana", "Punjab"],
        "key_features": ["Jet black", "Tightly curled horns"],
        "description": "Murrah is a high-yielding Indian buffalo breed.",
    },
    "red sindhi": {
        "breed": "Red_Sindhi",
        "scientific_name": "Bos indicus",
        "other_names": [],
        "milk_yield": "8-10 liters/day",
        "regions": ["Sindh", "Rajasthan"],
        "key_features": ["Deep red coat", "Medium size"],
        "description": "Red Sindhi is a hardy milch breed from the Sindh region.",
    },
}


def predict_breed_from_image(file_storage):
    if USE_PROVIDER == "gemini":
        import google.generativeai as genai
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
        model = genai.GenerativeModel(model_name)

        # Read image bytes and detect mime
        file_bytes = file_storage.read()
        file_storage.stream.seek(0)
        mime = file_storage.mimetype or "image/jpeg"

        prompt = (
            "Identify the cattle/buffalo breed in this image. Return a single JSON object with keys: "
            "breed (string, just the common breed name), confidence (0..1). If unsure, pick closest."
        )

        try:
            resp = model.generate_content([
                {"mime_type": mime, "data": file_bytes},
                prompt,
            ])
            text = resp.text or ""
            # Extract best-effort JSON
            import json, re
            m = re.search(r"\{[\s\S]*\}", text)
            data = json.loads(m.group(0)) if m else {}
            breed = data.get("breed") or ""
            confidence = float(data.get("confidence") or 0.85)
            pred = {
                "breed": _canonicalize_breed_name(breed),
                "confidence": max(0.0, min(1.0, confidence)),
                # Other fields will be filled by frontend via breedDefinitions
                "scientific_name": "",
                "other_names": [],
                "milk_yield": "",
                "regions": [],
                "key_features": [],
                "description": "",
            }
            return _normalize(pred)
        except Exception as e:
            # Fall through to placeholder
            pass

    # Fallback placeholder mapping based on filename
    filename = (file_storage.filename or "").lower()
    key = None
    for k in BREED_KB.keys():
        if k in filename:
            key = k
            break
    pred = BREED_KB.get(key) or BREED_KB["gir"]
    return _normalize(pred)


def chat_reply(message: str) -> str:
    if USE_PROVIDER == "gemini":
        try:
            import google.generativeai as genai
            genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
            model_name = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")
            model = genai.GenerativeModel(model_name)
            sys = (
                "You are an expert assistant on Indian cattle and buffalo breeds."
                " Answer concisely and clearly."
            )
            resp = model.generate_content([sys, message])
            return resp.text or ""
        except Exception:
            return "I'm having trouble reaching Gemini right now. Please try again later."

    return (
        "I'm your Pashu Pehchan assistant. Ask anything about Indian cattle and buffalo breeds. "
        "To enable live AI answers, set GEMINI_API_KEY in the backend .env."
    )
