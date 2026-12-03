import re
import idna

CONFUSABLES_MAP = {
    'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x',
    'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'ԛ': 'q', 'ԝ': 'w',
    '0': 'o', '1': 'l', '3': 'e', '5': 's', '8': 'b',
    'rn': 'm', 'vv': 'w', 'cl': 'd'
}

POPULAR_BRANDS = [
    "paypal", "google", "microsoft", "apple", "amazon", "facebook",
    "instagram", "netflix", "bankofamerica", "wellsfargo", "chase",
    "binance", "coinbase", "linkedin", "twitter", "sbi", "hdfc", "icici"
]

def check_homograph_attack(domain: str) -> dict:
    """
    Detects IDN homograph attacks, punycode spoofing, and visual confusables.
    """
    is_punycode = domain.startswith("xn--")
    
    # Try IDN decoding
    decoded_domain = domain
    try:
        decoded_domain = idna.decode(domain)
    except Exception:
        pass
        
    has_non_ascii = any(ord(char) > 127 for char in decoded_domain)
    
    # Standardize string for visual similarity check
    normalized = decoded_domain.lower()
    for conf, replacement in CONFUSABLES_MAP.items():
        normalized = normalized.replace(conf, replacement)
        
    spoofed_brand = None
    similarity_flag = False
    
    for brand in POPULAR_BRANDS:
        if brand in normalized and brand not in domain.lower():
            spoofed_brand = brand
            similarity_flag = True
            break
        elif brand in domain.lower() and (is_punycode or has_non_ascii):
            spoofed_brand = brand
            similarity_flag = True
            break

    risk = "HIGH" if (similarity_flag or (is_punycode and has_non_ascii)) else "SAFE"
    
    reasons = []
    if is_punycode:
        reasons.append(f"Domain uses Punycode encoding ({domain}) which can hide non-Latin characters.")
    if has_non_ascii:
        reasons.append("Domain contains non-ASCII or mixed-script characters (potential Internationalized Domain Name spoofing).")
    if spoofed_brand:
        reasons.append(f"Possible visual homograph spoofing targeting brand '{spoofed_brand.capitalize()}'.")

    return {
        "is_homograph": similarity_flag or is_punycode or has_non_ascii,
        "is_punycode": is_punycode,
        "has_non_ascii": has_non_ascii,
        "spoofed_brand": spoofed_brand,
        "risk_level": risk,
        "decoded_domain": decoded_domain,
        "reasons": reasons
    }
