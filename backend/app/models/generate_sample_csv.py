"""
Generates a benchmark CSV dataset of legitimate and malicious URLs
for testing and training the IntelliPhish ML Classifier using train_on_csv.py.
"""

import os
import csv
import random

LEGITIMATE_DOMAINS = [
    "https://google.com", "https://github.com", "https://microsoft.com",
    "https://amazon.com", "https://wikipedia.org", "https://apple.com",
    "https://stackoverflow.com", "https://linkedin.com", "https://twitter.com",
    "https://youtube.com", "https://reddit.com", "https://netflix.com",
    "https://cloudflare.com", "https://github.com/trending", "https://docs.python.org/3/",
    "https://aws.amazon.com/console", "https://developer.mozilla.org", "https://store.steampowered.com",
    "https://medium.com", "https://nytimes.com", "https://bbc.com", "https://paypal.com",
    "https://dropbox.com", "https://spotify.com", "https://salesforce.com", "https://slack.com",
    "https://zoom.us", "https://notion.so", "https://figma.com", "https://trello.com"
]

PHISHING_PATTERNS = [
    "http://secure-login-update-account-verification-paypal.com.xyz/login.php?id=9283",
    "http://192.168.1.105/paypal/signin/index.html",
    "http://bank-account-confirm-security-alert-chase-update.top/auth/verify",
    "http://paypa1-account-security-center-update.com/signin",
    "http://goog1e-account-security-alert-login.tk/auth",
    "http://micros0ft-office365-verify-login-portal.info/login",
    "http://app1e-id-verify-locked-account-support.online/apple",
    "http://netf1ix-billing-update-required-payment.site/renew",
    "http://amazon-prime-membership-verification-alert.tech/verify",
    "http://faceb00k-security-checkpoint-login-verify.club/checkpoint",
    "http://192.168.0.1/admin/login.php?auth=user&redirect=external.com",
    "http://wellsfargo-online-banking-security-update.work/auth",
    "http://instagram-copyright-infringement-appeal.website/appeal",
    "http://blockchain-wallet-verification-restore-key.space/wallet",
    "http://binance-account-security-unfreeze-alert.store/login",
    "http://dhl-package-delivery-tracking-update-fee.icu/track",
    "http://fedex-express-delivery-address-confirm.xyz/delivery",
    "http://coinbase-auth-verify-security-center.vip/login",
    "http://metamask-wallet-seed-phrase-verify.top/restore",
    "http://usps-redelivery-address-confirm-payment.site/usps"
]

def generate_csv_dataset(filename="malicious_urls_dataset.csv", num_samples=1000):
    output_path = os.path.join(os.path.dirname(__file__), filename)
    
    rows = []
    
    # Add Legitimate URLs
    for _ in range(num_samples // 2):
        base = random.choice(LEGITIMATE_DOMAINS)
        path = random.choice(["", "/about", "/help", "/docs", "/features", "/api/v1/status", "/search?q=test"])
        url = base + path
        rows.append((url, "legitimate"))
        
    # Add Phishing URLs
    for _ in range(num_samples // 2):
        pattern = random.choice(PHISHING_PATTERNS)
        rand_id = random.randint(1000, 99999)
        url = f"{pattern}&session_token={rand_id}"
        rows.append((url, "phishing"))

    random.shuffle(rows)

    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["url", "label"])
        writer.writerows(rows)

    print(f"✅ Generated dataset with {len(rows)} URLs at: {output_path}")
    return output_path

if __name__ == "__main__":
    generate_csv_dataset()
