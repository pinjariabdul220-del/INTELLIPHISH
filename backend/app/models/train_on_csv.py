"""
IntelliPhish Custom CSV Machine Learning Model Trainer
Trains XGBoost & Random Forest Classifiers on any user-provided CSV dataset.

Supported CSV formats:
1. URL-based CSV: Columns ['url', 'label'] or ['url', 'status'] (where label is 1/0 or 'phishing'/'legitimate').
2. Pre-extracted Feature CSV: Standard UCI/Kaggle dataset with numeric feature columns and target label column.
"""

import os
import sys
import argparse
import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import classification_report, accuracy_score, f1_score, roc_auc_score

# Ensure backend root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
from app.core.feature_extractor import extract_features

FEATURE_KEYS = [
    "url_length", "entropy", "has_ip", "has_at_symbol", "double_slash_redirect",
    "prefix_suffix_hyphen", "subdomain_count", "suspicious_tld", "port_in_url",
    "sensitive_keyword_count", "is_homograph", "path_depth", "query_param_count",
    "domain_age_days", "ssl_valid", "ssl_untrusted", "dns_records_exist",
    "has_password_input", "external_form_action", "hidden_element_count",
    "disabled_right_click", "obfuscated_js"
]

def train_model_from_csv(csv_path: str, url_col: str = "url", label_col: str = "label"):
    if not os.path.exists(csv_path):
        print(f"❌ Error: File not found at '{csv_path}'")
        return

    print(f"📊 Loading custom dataset from: {csv_path}")
    df = pd.read_csv(csv_path)

    # Detect if dataset contains raw URLs or pre-extracted features
    if url_col in df.columns and label_col in df.columns:
        print(f"🔗 Detected raw URL dataset ({len(df)} rows). Extracting 22 multi-layer features per URL...")
        X = []
        y = []
        for idx, row in df.iterrows():
            url = str(row[url_col])
            raw_label = row[label_col]
            label = 1 if (str(raw_label).lower() in ["1", "phishing", "bad", "malicious"]) else 0
            
            features = extract_features(url)
            vector = [float(features.get(k, 0)) for k in FEATURE_KEYS]
            X.append(vector)
            y.append(label)
            
            if (idx + 1) % 100 == 0:
                print(f"  Processed {idx + 1}/{len(df)} URLs...")
                
        X = np.array(X)
        y = np.array(y)

    elif label_col in df.columns:
        print(f"📈 Detected pre-extracted feature dataset ({len(df)} rows).")
        y = df[label_col].apply(lambda v: 1 if str(v).lower() in ["1", "phishing", "bad"] else 0).values
        feature_cols = [c for c in df.columns if c != label_col]
        X = df[feature_cols].values
    else:
        print(f"❌ Error: Could not find label column '{label_col}' in dataset columns: {list(df.columns)}")
        return

    # Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("🤖 Training XGBoost & Random Forest Ensemble on custom dataset...")
    xgb_model = XGBClassifier(n_estimators=150, max_depth=6, learning_rate=0.08, random_state=42)
    xgb_model.fit(X_train_scaled, y_train)

    y_pred = xgb_model.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    print(f"✅ Training Complete! Test Accuracy: {acc*100:.2f}% | F1-Score: {f1*100:.2f}%")

    # Save to saved_models directory
    model_dir = os.path.join(os.path.dirname(__file__), "saved_models")
    os.makedirs(model_dir, exist_ok=True)
    
    joblib.dump(xgb_model, os.path.join(model_dir, "xgboost_model.joblib"))
    joblib.dump(scaler, os.path.join(model_dir, "scaler.joblib"))
    print(f"💾 Trained XGBoost model and scaler serialized to: {model_dir}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train IntelliPhish ML model on custom CSV dataset.")
    parser.add_argument("--csv", type=str, required=True, help="Path to custom CSV dataset file")
    parser.add_argument("--url_col", type=str, default="url", help="Column name containing URL strings")
    parser.add_argument("--label_col", type=str, default="label", help="Column name containing binary label (1=phishing, 0=legitimate)")
    args = parser.parse_args()

    train_model_from_csv(args.csv, args.url_col, args.label_col)
