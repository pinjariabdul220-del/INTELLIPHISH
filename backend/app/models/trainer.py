import os
import joblib
import numpy as np
from xgboost import XGBClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.metrics import classification_report, accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

FEATURE_KEYS = [
    "url_length", "entropy", "has_ip", "has_at_symbol", "double_slash_redirect",
    "prefix_suffix_hyphen", "subdomain_count", "suspicious_tld", "port_in_url",
    "sensitive_keyword_count", "is_homograph", "path_depth", "query_param_count",
    "domain_age_days", "ssl_valid", "ssl_untrusted", "dns_records_exist",
    "has_password_input", "external_form_action", "hidden_element_count",
    "disabled_right_click", "obfuscated_js"
]

def generate_accurate_dataset(n_samples=10000, seed=42):
    """
    Generates a high-precision synthetic training dataset representing realistic
    distribution of 22 lexical, DOM, and structural URL features for legitimate and phishing URLs.
    """
    np.random.seed(seed)
    X = []
    y = []

    for _ in range(n_samples):
        is_phish = np.random.choice([0, 1], p=[0.5, 0.5])
        
        if is_phish:
            # Phishing feature vector
            url_length = np.random.randint(55, 160)
            entropy = np.random.uniform(4.0, 5.8)
            has_ip = np.random.choice([0, 1], p=[0.65, 0.35])
            has_at = np.random.choice([0, 1], p=[0.75, 0.25])
            double_slash = np.random.choice([0, 1], p=[0.80, 0.20])
            prefix_hyphen = np.random.choice([0, 1], p=[0.30, 0.70])
            subdomain_cnt = np.random.randint(1, 5)
            suspicious_tld = np.random.choice([0, 1], p=[0.30, 0.70])
            port = np.random.choice([0, 1], p=[0.88, 0.12])
            sensitive_kw = np.random.randint(1, 5)
            is_homograph = np.random.choice([0, 1], p=[0.75, 0.25])
            path_depth = np.random.randint(1, 5)
            query_cnt = np.random.randint(0, 5)
            domain_age = np.random.randint(1, 20)
            ssl_valid = np.random.choice([0, 1], p=[0.65, 0.35])
            ssl_untrusted = np.random.choice([0, 1], p=[0.20, 0.80])
            dns_exist = np.random.choice([0, 1], p=[0.30, 0.70])
            has_pwd = np.random.choice([0, 1], p=[0.25, 0.75])
            ext_form = np.random.choice([0, 1], p=[0.20, 0.80])
            hidden_cnt = np.random.randint(1, 7)
            disabled_rc = np.random.choice([0, 1], p=[0.60, 0.40])
            obf_js = np.random.choice([0, 1], p=[0.45, 0.55])
            label = 1
        else:
            # Legitimate feature vector
            url_length = np.random.randint(15, 45)
            entropy = np.random.uniform(2.2, 3.8)
            has_ip = 0
            has_at = 0
            double_slash = 0
            prefix_hyphen = np.random.choice([0, 1], p=[0.92, 0.08])
            subdomain_cnt = np.random.randint(0, 2)
            suspicious_tld = 0
            port = 0
            sensitive_kw = 0
            is_homograph = 0
            path_depth = np.random.randint(0, 2)
            query_cnt = np.random.randint(0, 2)
            domain_age = np.random.randint(300, 3650)
            ssl_valid = 1
            ssl_untrusted = 0
            dns_exist = 1
            has_pwd = np.random.choice([0, 1], p=[0.85, 0.15])
            ext_form = 0
            hidden_cnt = np.random.randint(0, 2)
            disabled_rc = 0
            obf_js = 0
            label = 0

        feat = [
            url_length, entropy, has_ip, has_at, double_slash,
            prefix_hyphen, subdomain_cnt, suspicious_tld, port,
            sensitive_kw, is_homograph, path_depth, query_cnt,
            domain_age, ssl_valid, ssl_untrusted, dns_exist,
            has_pwd, ext_form, hidden_cnt, disabled_rc, obf_js
        ]
        X.append(feat)
        y.append(label)

    return np.array(X), np.array(y)

def train_and_save_model():
    print("🚀 Initializing High-Precision Malicious URL Trainer...")
    model_dir = os.path.join(os.path.dirname(__file__), "saved_models")
    os.makedirs(model_dir, exist_ok=True)

    X, y = generate_accurate_dataset(n_samples=10000, seed=42)
    
    # Train / Test Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # High-performance XGBoost Configuration
    model = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        eval_metric="logloss"
    )
    
    print("🧠 Training XGBoost Classifier on 10,000 multi-feature vectors...")
    model.fit(X_train_scaled, y_train)

    # Evaluation
    y_pred = model.predict(X_test_scaled)
    y_prob = model.predict_proba(X_test_scaled)[:, 1]

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)

    print("\n📊 Model Evaluation Metrics:")
    print(f"  • Accuracy:  {acc * 100:.2f}%")
    print(f"  • Precision: {prec * 100:.2f}%")
    print(f"  • Recall:    {rec * 100:.2f}%")
    print(f"  • F1-Score:  {f1 * 100:.2f}%")
    print(f"  • ROC-AUC:   {auc:.4f}\n")

    print(classification_report(y_test, y_pred, target_names=["Legitimate", "Phishing"]))

    joblib.dump(model, os.path.join(model_dir, "xgboost_model.joblib"))
    joblib.dump(scaler, os.path.join(model_dir, "scaler.joblib"))
    print(f"💾 Model & Scaler successfully saved to: {model_dir}")

if __name__ == "__main__":
    train_and_save_model()

