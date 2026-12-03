import re
from app.core.ml_engine import analyze_url_with_explainability

URGENCY_KEYWORDS = [
    "urgent", "immediate action required", "account suspended", "unauthorized login",
    "security breach", "verify your account", "update billing", "tax refund",
    "password reset request", "limited time", "access restricted", "confirm details"
]

def analyze_email_content(sender: str, subject: str, body: str) -> dict:
    """
    Parses email headers, sender address, body text, extracts links, and assesses phishing likelihood.
    """
    full_text = f"{subject} {body}".lower()
    
    # 1. Detect Urgency & Psychological Manipulation Cues
    detected_urgency = [kw for kw in URGENCY_KEYWORDS if kw in full_text]
    urgency_score = min(100, len(detected_urgency) * 25)
    
    # 2. Extract Embedded URLs
    url_pattern = r'https?://[^\s<>"]+|www\.[^\s<>"]+'
    extracted_urls = re.findall(url_pattern, body)
    
    # Analyze each extracted link
    link_analyses = []
    highest_link_risk = 0
    for url in extracted_urls[:5]:  # limit to top 5 links
        link_eval = analyze_url_with_explainability(url)
        link_analyses.append(link_eval)
        if link_eval["risk_score"] > highest_link_risk:
            highest_link_risk = link_eval["risk_score"]

    # 3. Sender Domain Mismatch Check
    sender_domain = ""
    if "@" in sender:
        sender_domain = sender.split("@")[-1].strip(">").strip().lower()
        
    domain_mismatch = False
    if sender_domain and link_analyses:
        for link_res in link_analyses:
            link_domain = link_res.get("domain", "")
            if link_domain and sender_domain not in link_domain and link_domain not in sender_domain:
                domain_mismatch = True
                break

    # 4. Overall Email Phishing Risk Index Calculation
    base_risk = urgency_score * 0.3 + highest_link_risk * 0.5
    if domain_mismatch:
        base_risk += 20.0
        
    final_email_risk = min(99.0, max(5.0, round(base_risk, 1)))
    
    if final_email_risk >= 75:
        category = "HIGH_PHISHING_RISK"
        recommendation = "DO NOT click links or reply. This email exhibits strong phishing signals."
    elif final_email_risk >= 45:
        category = "SUSPICIOUS"
        recommendation = "Exercise caution. Verify the sender through official customer support channels."
    else:
        category = "LOW_RISK"
        recommendation = "Email appears safe, but always verify unfamiliar requests."

    return {
        "sender": sender,
        "subject": subject,
        "sender_domain": sender_domain,
        "email_risk_score": final_email_risk,
        "risk_category": category,
        "urgency_triggers": detected_urgency,
        "links_found_count": len(extracted_urls),
        "extracted_urls": extracted_urls,
        "domain_mismatch_detected": domain_mismatch,
        "analyzed_links": link_analyses,
        "recommendation": recommendation
    }
