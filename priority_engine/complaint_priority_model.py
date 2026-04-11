"""
CitySync Complaint Prioritization Model
========================================
Pipeline:
  1. Load & preprocess data
  2. Engineer a "priority score" using domain rules
  3. Train a text+feature classifier
  4. Evaluate & export ranked complaints
"""

import pandas as pd
import numpy as np
import re
import joblib
import warnings
warnings.filterwarnings("ignore")

from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import LabelEncoder, StandardScaler, OneHotEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.utils.class_weight import compute_class_weight

# ─────────────────────────────────────────────
# 1. LOAD DATA
# ─────────────────────────────────────────────
print("=" * 60)
print("CITYSYNC COMPLAINT PRIORITIZATION MODEL")
print("=" * 60)

df = pd.read_csv("citysync_synthetic.csv")
print(f"\n✔ Loaded {len(df):,} complaints, {df.shape[1]} columns")

# ─────────────────────────────────────────────
# 2. PREPROCESSING
# ─────────────────────────────────────────────
print("\n[STEP 1] Preprocessing...")

# Parse datetime
df["created_at"] = pd.to_datetime(df["created_at"], dayfirst=False, errors="coerce")
df["hour_of_day"]   = df["created_at"].dt.hour
df["day_of_week"]   = df["created_at"].dt.dayofweek
df["month"]         = df["created_at"].dt.month

# Normalize text: combine title + description, strip noise
def clean_text(text):
    text = str(text).lower()
    text = re.sub(r"[^\w\s]", " ", text)   # remove punctuation
    text = re.sub(r"\s+", " ", text).strip()
    return text

df["text_combined"] = (df["title"].fillna("") + " " + df["description"].fillna("")).apply(clean_text)

# Encode complaint status as numeric urgency signal
status_urgency = {
    "Open":       3,
    "Re-opened":  4,   # escalated — higher urgency
    "On-the-Job": 2,
    "Resolved":   0,
    "Closed":     0,
    "Rejected":   1,
}
df["status_urgency"] = df["complaint_status_title"].map(status_urgency).fillna(2)

print(f"  → Missing values: {df.isnull().sum().sum()}")
print(f"  → Text column created, status urgency encoded")

# ─────────────────────────────────────────────
# 3. PRIORITY SCORE (Rule-Based Domain Logic)
# ─────────────────────────────────────────────
print("\n[STEP 2] Engineering priority scores...")

# Domain-defined base priority per complaint category
# Higher = more urgent to city (safety > public nuisance)
category_priority_map = {
    "Building Safety":      5,
    "Sewage / Drainage":    5,
    "Road Damage":          4,
    "Tree / Park":          4,
    "Electricity":          4,
    "Water Supply":         4,
    "Traffic / Signals":    3,
    "Air / Water Pollution":3,
    "Street Lighting":      3,
    "Garbage / Sanitation": 3,
    "Stray Animals":        2,
    "Noise Pollution":      2,
    "Encroachment":         2,
    "Public Property":      2,
    "Other / Unclear":      1,
}

df["base_priority"]    = df["citysync_label"].map(category_priority_map).fillna(1)

# Boost based on urgent keywords in text (English, Hindi, Marathi)
urgent_keywords = [
    # English
    "urgent", "emergency", "danger", "hazard", "risk", "accident",
    "injury", "serious", "critical", "overflow", "broken", "collapse",
    # Hindi/Marathi (Latin script / Transliterated)
    "khatra", "tatkal", "jaruri", "zaroori", "madat", "bachao", "dhoka", "apghat", "tutla", "tutle",
    # Hindi/Marathi (Devanagari script)
    "खतरा", "तत्काल", "जरूरी", "ज़रूरी", "मदद", "बचाओ", "धोका", "अपघात", "तुटले", "गंभीर", "संकट", "आपत्कालीन"
]
df["urgency_keyword_count"] = df["text_combined"].apply(
    lambda t: sum(1 for kw in urgent_keywords if kw in t)
)

# Community engagement signal (more comments = more people affected)
df["comment_score"] = np.log1p(df["comment_count"])  # log to dampen outliers

# Re-opened complaints → people are unsatisfied → bump priority
df["reopened_flag"] = (df["complaint_status_title"] == "Re-opened").astype(int)

# Final composite priority score (0–10 scale)
df["priority_score"] = (
    df["base_priority"]           * 1.5 +
    df["status_urgency"]          * 0.8 +
    df["urgency_keyword_count"]   * 0.5 +
    df["comment_score"]           * 0.3 +
    df["reopened_flag"]           * 1.0
)

# Normalize to 0–10
min_p, max_p = df["priority_score"].min(), df["priority_score"].max()
df["priority_score_norm"] = ((df["priority_score"] - min_p) / (max_p - min_p) * 10).round(2)

# Bucket into 3 tiers
def assign_priority_tier(score):
    if score >= 6.5:
        return "HIGH"
    elif score >= 3.5:
        return "MEDIUM"
    else:
        return "LOW"

df["priority_tier"] = df["priority_score_norm"].apply(assign_priority_tier)

print("  Priority tier distribution:")
print(df["priority_tier"].value_counts().to_string(header=False))

# ─────────────────────────────────────────────
# 4. FEATURE ENGINEERING FOR ML MODEL
# ─────────────────────────────────────────────
print("\n[STEP 3] Preparing features for ML model...")

NUMERIC_FEATURES  = ["hour_of_day", "day_of_week", "month", 
                      "comment_count", "urgency_keyword_count",
                      "status_urgency", "reopened_flag"]
CATEGORICAL_FEATURES = ["language"]
TEXT_FEATURE = "text_combined"
TARGET = "priority_tier"

X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES + [TEXT_FEATURE]].copy()
y = df[TARGET].copy()

# Encode target
le = LabelEncoder()
y_enc = le.fit_transform(y)

# Train / test split (stratified to preserve tier balance)
X_train, X_test, y_train, y_test = train_test_split(
    X, y_enc, test_size=0.2, random_state=42, stratify=y_enc
)
print(f"  → Train: {len(X_train):,}  |  Test: {len(X_test):,}")

# ─────────────────────────────────────────────
# 5. BUILD PIPELINE (handles overfitting via regularization & class weights)
# ─────────────────────────────────────────────
print("\n[STEP 4] Building model pipeline...")

# Compute class weights to handle any future imbalance
classes = np.unique(y_enc)
class_weights = compute_class_weight("balanced", classes=classes, y=y_enc)
class_weight_dict = dict(zip(classes, class_weights))

preprocessor = ColumnTransformer(transformers=[
    ("num",  StandardScaler(),                     NUMERIC_FEATURES),
    ("cat",  OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
    ("text", TfidfVectorizer(
                max_features=3000,       # cap vocabulary → prevents overfit
                ngram_range=(1, 2),      # uni + bigrams
                min_df=3,                # ignore rare terms → reduces noise
                max_df=0.90,             # ignore near-universal terms
                sublinear_tf=True,       # log tf → dampens high freq terms
             ), TEXT_FEATURE),
], remainder="drop")

# Model: Logistic Regression with L2 regularization (C controls overfit)
model_lr = Pipeline([
    ("prep",  preprocessor),
    ("clf",   LogisticRegression(
                  C=1.0,                  # L2 regularization strength
                  max_iter=1000,
                  class_weight=class_weight_dict,
                  solver="lbfgs",
                  random_state=42
              ))
])

# Model 2: Random Forest with max_depth to prevent overfit
model_rf = Pipeline([
    ("prep",  preprocessor),
    ("clf",   RandomForestClassifier(
                  n_estimators=200,
                  max_depth=12,           # depth cap → prevents overfit
                  min_samples_leaf=5,     # min leaf size → prevents overfit
                  class_weight="balanced",
                  random_state=42,
                  n_jobs=-1
              ))
])

# ─────────────────────────────────────────────
# 6. CROSS-VALIDATION (detect overfitting early)
# ─────────────────────────────────────────────
print("\n[STEP 5] Cross-validating models (5-fold StratifiedKFold)...")

skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

for name, model in [("Logistic Regression", model_lr), ("Random Forest", model_rf)]:
    scores = cross_val_score(model, X_train, y_train, cv=skf, scoring="accuracy", n_jobs=-1)
    print(f"  {name}: CV accuracy = {scores.mean():.4f} ± {scores.std():.4f}")

# ─────────────────────────────────────────────
# 7. TRAIN FINAL MODEL & EVALUATE
# ─────────────────────────────────────────────
print("\n[STEP 6] Training final model on full training set...")

# Use the best model (RF typically outperforms for this type of task)
best_model = model_rf
best_model.fit(X_train, y_train)

# Save the model and label encoder for the FastAPI service
joblib.dump(best_model, 'priority_rf_model.joblib')
joblib.dump(le, 'priority_label_encoder.joblib')
print("\n  ✔ Model and LabelEncoder saved to disk.")

y_pred = best_model.predict(X_test)
acc = accuracy_score(y_test, y_pred)

print(f"\n  Test Accuracy: {acc:.4f}")
print("\n  Classification Report:")
print(classification_report(y_test, y_pred, target_names=le.classes_))

# Train accuracy (compare to test to check overfit)
y_train_pred = best_model.predict(X_train)
train_acc = accuracy_score(y_train, y_train_pred)
print(f"  Train Accuracy: {train_acc:.4f}  |  Test Accuracy: {acc:.4f}")
gap = train_acc - acc
if gap < 0.05:
    print(f"  ✔ No significant overfitting (gap = {gap:.4f})")
else:
    print(f"  ⚠ Possible overfit detected (gap = {gap:.4f}) — consider reducing max_depth or increasing min_samples_leaf")

# ─────────────────────────────────────────────
# 8. PREDICT PRIORITIES ON FULL DATASET & RANK
# ─────────────────────────────────────────────
print("\n[STEP 7] Generating priority predictions on all complaints...")

df["predicted_tier"] = le.inverse_transform(best_model.predict(X))
proba = best_model.predict_proba(X)
tier_labels = le.classes_   # ['HIGH', 'LOW', 'MEDIUM'] (sorted alphabetically)

for label in tier_labels:
    idx = list(tier_labels).index(label)
    df[f"prob_{label}"] = proba[:, idx]

# Final ranking score: combine rule-based score with model confidence
df["final_rank_score"] = (
    df["priority_score_norm"] * 0.6 +
    df["prob_HIGH"] * 10 * 0.4
).round(3)

df_ranked = df.sort_values("final_rank_score", ascending=False).reset_index(drop=True)
df_ranked["rank"] = df_ranked.index + 1

# ─────────────────────────────────────────────
# 9. EXPORT RESULTS
# ─────────────────────────────────────────────
output_cols = [
    "rank", "title", "citysync_label", "address",
    "complaint_status_title", "comment_count",
    "priority_score_norm", "predicted_tier", "final_rank_score",
    "prob_HIGH", "prob_MEDIUM", "prob_LOW",
    "urgency_keyword_count", "created_at"
]

df_output = df_ranked[output_cols].copy()
df_output.to_csv("/mnt/user-data/outputs/complaint_priorities_ranked.csv", index=False)

print(f"\n  ✔ Ranked output saved: complaint_priorities_ranked.csv")

# ─────────────────────────────────────────────
# 10. SUMMARY
# ─────────────────────────────────────────────
print("\n" + "=" * 60)
print("SUMMARY — TOP 15 HIGHEST PRIORITY COMPLAINTS")
print("=" * 60)

top15 = df_output.head(15)[["rank","title","citysync_label","address","predicted_tier","final_rank_score"]]
pd.set_option("display.max_colwidth", 60)
pd.set_option("display.width", 200)
print(top15.to_string(index=False))

print("\n" + "=" * 60)
print("LOWEST PRIORITY COMPLAINTS (Bottom 5)")
print("=" * 60)
bottom5 = df_output.tail(5)[["rank","title","citysync_label","predicted_tier","final_rank_score"]]
print(bottom5.to_string(index=False))

print("\n" + "=" * 60)
print("TIER DISTRIBUTION IN PREDICTIONS")
print("=" * 60)
print(df["predicted_tier"].value_counts().to_string())
print("\nPipeline complete!")
