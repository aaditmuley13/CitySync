import sys
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
if hasattr(sys.stderr, 'reconfigure'):
    try:
        sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass

from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import re
import os
from datetime import datetime

# Folder containing this file (works even if you run uvicorn from another cwd)
_BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _resolve_hf_model_dir(path: str) -> str:
    """
    Hugging Face save dir must contain config.json.
    Zips often unpack as classification_model/MyTrainedModel/ — pick that inner folder.
    """
    path = os.path.abspath(path)
    cfg = os.path.join(path, "config.json")
    if os.path.isfile(cfg):
        return path
    if not os.path.isdir(path):
        return path
    for name in os.listdir(path):
        inner = os.path.join(path, name)
        if os.path.isdir(inner) and os.path.isfile(os.path.join(inner, "config.json")):
            return inner
    return path


def _discover_classification_model_dir() -> str:
    """
    CLASSIFICATION_MODEL_PATH overrides. Otherwise try:
    priority_engine/classification_model, then repo-bundled IndicBERT export.
    """
    raw = os.environ.get("CLASSIFICATION_MODEL_PATH")
    if raw:
        p = raw if os.path.isabs(raw) else os.path.join(_BASE_DIR, raw)
        return _resolve_hf_model_dir(os.path.abspath(p))
    candidates = [
        os.path.join(_BASE_DIR, "classification_model"),
        os.path.join(_BASE_DIR, "..", "indicbert-citysync", "content", "indicbert-citysync"),
    ]
    for c in candidates:
        resolved = _resolve_hf_model_dir(os.path.abspath(c))
        if os.path.isfile(os.path.join(resolved, "config.json")):
            return resolved
    return _resolve_hf_model_dir(os.path.abspath(candidates[-1]))


# Initialize FastAPI App
app = FastAPI(title="CitySync AI Intelligence Engine")

# --- 🧠 MODEL 1: PRIORITY (Random Forest) ---
try:
    best_model = joblib.load(os.path.join(_BASE_DIR, 'priority_rf_model.joblib'))
    le = joblib.load(os.path.join(_BASE_DIR, 'priority_label_encoder.joblib'))
    print("✔ Priority Model loaded successfully.")
except Exception as e:
    print("⚠ Priority Model not found. Run training script first.")
    best_model, le = None, None

# --- 🧠 MODEL 2: CLASSIFICATION (IndicBERT / HF — optional; needs requirements-full.txt + GPU/CPU RAM) ---
MODEL_PATH = _discover_classification_model_dir()
classifier = None

if os.path.isfile(os.path.join(MODEL_PATH, "config.json")):
    try:
        from transformers import pipeline

        print(f"🔄 Loading Classification Model from {MODEL_PATH}...")
        classifier = pipeline("text-classification", model=MODEL_PATH, tokenizer=MODEL_PATH)
        print("✔ Classification Model loaded successfully.")
    except ImportError:
        print(
            "ℹ transformers/torch not installed — skipping HF classifier. "
            "Install with: pip install transformers torch sentencepiece"
        )
    except Exception as e:
        print(f"⚠ Error loading Classification Model: {e}")
else:
    print(
        "ℹ Classification model not found. Using Fallback (no Transformer).\n"
        "   Install: pip install -r requirements-full.txt\n"
        f"   Or set CLASSIFICATION_MODEL_PATH to a folder with config.json (tried: {MODEL_PATH})."
    )

# --- 🛠 HELPERS ---
class ComplaintContext(BaseModel):
    title: str = ""
    description: str = ""
    status: str = "Open"
    comment_count: int = 0
    language: str = "en"
    ward_context_count: int = 0

def clean_text(text):
    text = str(text).lower()
    text = re.sub(r"[^\w\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()

urgent_keywords = [
    "urgent", "emergency", "danger", "hazard", "risk", "accident", "injury", "serious", "critical", 
    "overflow", "broken", "collapse", "khatra", "tatkal", "jaruri", "zaroori", "madat", "bachao", 
    "dhoka", "apghat", "tutla", "tutle", "खतरा", "तत्काल", "जरूरी", "ज़रूरी", "मदद", "बचाओ", "धोका", 
    "अपघात", "तुटले", "गंभीर", "संकट", "आपत्कालीन"
]

@app.post("/analyze-complaint")
def analyze_complaint(complaint: ComplaintContext):
    text_combined = clean_text(complaint.title + " " + complaint.description)
    
    # 1. CLASSIFICATION (Department Detection)
    detected_category = "No Department Recognised"
    conf_score = 0.0
    
    if classifier:
        try:
            prediction = classifier(text_combined[:512])[0]
            detected_category = prediction['label']
            conf_score = float(prediction['score'])
        except Exception as e:
            print(f"Model Error: {e}")
            
    # Fallback Rules if NLP Model isn't loaded or fails to classify confidently
    if not classifier or conf_score < 0.4:
        # Dictionary of robust municipal keywords
        category_rules = {
            "Water": ["water", "pipe", "leak", "pipeline", "leakage", "supply", "pump", "drinking", "flooding", "tap", "drainage", "gutter", "nal", "pani", "motor", "borewell"],
            "Sanitation": ["garbage", "trash", "waste", "cleaning", "dump", "dumper", "dirty", "smell", "stinking", "odor", "litter", "bin", "dustbin", "drain", "sewage", "kachra", "safai"],
            "Infrastructure": ["road", "pothole", "potholes", "bridge", "flyover", "building", "crack", "collapse", "construction", "street", "footpath", "pavement", "asphalt", "manhole", "tar", "rasta", "khadde"],
            "Power": ["electricity", "power", "light", "lights", "streetlight", "streetlights", "wire", "wires", "cable", "pole", "outage", "blackout", "shock", "bijli", "transformer", "current"],
            "Traffic": ["traffic", "signal", "signals", "jam", "jams", "parking", "vehicle", "vehicles", "congestion", "roadblock", "speedbreaker", "divider"],
            "Safety": ["police", "crime", "theft", "harassment", "unsafe", "dark", "robbery", "emergency", "violence", "fight", "cctv", "security"],
            "Pollution": ["air", "smoke", "noise", "loud", "loudspeaker", "dust", "pollution", "chemical", "smog", "burning"]
        }
        
        scores = {cat: 0 for cat in category_rules.keys()}
        words = text_combined.split()
        for word in words:
            for cat, keywords in category_rules.items():
                if any(kw in word for kw in keywords):
                    scores[cat] += 1
                    
        best_cat = max(scores, key=scores.get)
        if scores[best_cat] > 0:
            detected_category = best_cat
            conf_score = min(0.96, 0.75 + (scores[best_cat] * 0.05))
        else:
            detected_category = "No Department Recognised"
            conf_score = 0.0
            
    
    # 2. PRIORITY PREDICTION
    final_tier = "UNKNOWN"
    base_tier = "UNKNOWN"
    reason = None

    if best_model and le:
        kw_count = sum(1 for kw in urgent_keywords if kw in text_combined)
        status_urgency_map = {"Open": 3, "Re-opened": 4, "On-the-Job": 2, "Resolved": 0, "Closed": 0, "Rejected": 1}
        status_urgency = status_urgency_map.get(complaint.status, 2)
        
        df_input = pd.DataFrame([{
            "hour_of_day": datetime.now().hour,
            "day_of_week": datetime.now().weekday(),
            "month": datetime.now().month,
            "comment_count": complaint.comment_count,
            "urgency_keyword_count": kw_count,
            "status_urgency": status_urgency,
            "reopened_flag": 1 if complaint.status == "Re-opened" else 0,
            "language": complaint.language,
            "text_combined": text_combined
        }])

        pred_idx = best_model.predict(df_input)[0]
        base_tier = le.inverse_transform([pred_idx])[0]
        
        # Rule-Based Context Escalation
        tier_numeric = {"LOW": 1, "MEDIUM": 2, "HIGH": 3}
        current_tier_num = tier_numeric.get(base_tier, 1)

        if complaint.ward_context_count >= 3 and current_tier_num < 3:
            current_tier_num += 1
            reason = f"Escalated due to high complaint density ({complaint.ward_context_count}) in this ward."
        
        for k, v in tier_numeric.items():
            if v == current_tier_num:
                final_tier = k
                break

    return {
        "classification": {
            "department": detected_category,
            "confidence": round(float(conf_score), 4),
            "model_used": "Transformer" if classifier else "Fallback"
        },
        "prioritization": {
            "base_tier": base_tier,
            "final_tier": final_tier,
            "escalation_applied": reason is not None,
            "reason": reason
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
