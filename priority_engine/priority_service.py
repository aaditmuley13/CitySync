from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import re
import os
from datetime import datetime
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification

# Initialize FastAPI App
app = FastAPI(title="CitySync AI Intelligence Engine")

# --- 🧠 MODEL 1: PRIORITY (Random Forest) ---
try:
    best_model = joblib.load('priority_rf_model.joblib')
    le = joblib.load('priority_label_encoder.joblib')
    print("✔ Priority Model loaded successfully.")
except Exception as e:
    print("⚠ Priority Model not found. Run training script first.")
    best_model, le = None, None

# --- 🧠 MODEL 2: CLASSIFICATION (Transformers/HuggingFace) ---
# We look for a folder named 'classification_model' in the same directory
MODEL_PATH = "./classification_model"
classifier = None

try:
    if os.path.exists(MODEL_PATH):
        print(f"🔄 Loading Classification Model from {MODEL_PATH}...")
        classifier = pipeline("text-classification", model=MODEL_PATH, tokenizer=MODEL_PATH)
        print("✔ Classification Model loaded successfully.")
    else:
        print("ℹ Classification Model folder not found. Using keyword-based fallback for now.")
except Exception as e:
    print(f"⚠ Error loading Classification Model: {e}")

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
    detected_category = "General"
    conf_score = 0.0
    
    if classifier:
        try:
            prediction = classifier(text_combined[:512])[0] # Max length for most transformers
            detected_category = prediction['label']
            conf_score = prediction['score']
        except Exception as e:
            print(f"Model Error: {e}")
    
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
