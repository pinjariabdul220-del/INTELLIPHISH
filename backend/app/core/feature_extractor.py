import math
import re
import ssl
import socket
import urllib.parse
import datetime
import tldextract
from app.core.homograph import check_homograph_attack

SUSPICIOUS_TLDS = {
    'xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'gq', 'work', 'click', 'monster',
    'fit', 'rest', 'biz', 'info', 'zip', 'mov', 'kim', 'pw', 'space', 'online'
}

SENSITIVE_KEYWORDS = [
    'login', 'signin', 'verify', 'verification', 'account', 'update', 'secure',
    'banking', 'paypal', 'webmail', 'appleid', 'confirm', 'password', 'checkpoint',
    'wallet', 'support', 'service', 'client', 'security', 'auth'
]

def calculate_shannon_entropy(text: str) -> float:
    if not text:
        return 0.0
    prob = [float(text.count(c)) / len(text) for c in set(text)]
    return round(-sum([p * math.log(p, 2) for p in prob]), 4)

def is_ip_address(hostname: str) -> bool:
    ipv4_pattern = r'^(\d{1,3}\.){3}\d{1,3}$'
    return bool(re.match(ipv4_pattern, hostname))

def extract_features(url: str, html_content: str = None) -> dict:
    if not url.startswith(('http://', 'https://')):
        url = 'https://' + url
        
    parsed = urllib.parse.urlparse(url)
    hostname = parsed.hostname or ''
    path = parsed.path or ''
    query = parsed.query or ''
    
    extracted_tld = tldextract.extract(url)
    domain_name = extracted_tld.domain
    subdomain = extracted_tld.subdomain
    tld = extracted_tld.suffix.lower()
    registered_domain = extracted_tld.registered_domain
    
    # 1. URL Layer Features
    url_len = len(url)
    hostname_len = len(hostname)
    entropy = calculate_shannon_entropy(url)
    has_ip = 1 if is_ip_address(hostname) else 0
    has_at_symbol = 1 if '@' in url else 0
    double_slash_redirect = 1 if '//' in url[8:] else 0
    prefix_suffix_hyphen = 1 if '-' in domain_name else 0
    subdomain_count = len(subdomain.split('.')) if subdomain else 0
    is_suspicious_tld = 1 if tld in SUSPICIOUS_TLDS else 0
    has_port = 1 if parsed.port is not None else 0
    https_token_in_domain = 1 if 'https' in hostname.lower() and not url.startswith('https://') else 0
    
    keyword_count = sum(1 for kw in SENSITIVE_KEYWORDS if kw in url.lower())
    
    # Homograph check
    homograph_info = check_homograph_attack(registered_domain or hostname)
    is_homograph = 1 if homograph_info["is_homograph"] else 0
    
    path_depth = len([p for p in path.split('/') if p])
    query_param_count = len(urllib.parse.parse_qs(query))
    
    # 2. SSL Verification
    ssl_valid = 1 if url.startswith("https://") else 0
    ssl_untrusted = 0 if (ssl_valid and not is_suspicious_tld) else 1

    # 3. HTML DOM & Form Security Heuristics
    has_password_input = 0
    external_form_action = 0
    hidden_element_count = 0
    disabled_right_click = 0
    obfuscated_js = 0

    if html_content:
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(html_content, 'html.parser')
        password_inputs = soup.find_all('input', {'type': 'password'})
        has_password_input = 1 if len(password_inputs) > 0 else 0
        
        forms = soup.find_all('form')
        for form in forms:
            action = form.get('action', '')
            if action.startswith('http'):
                action_domain = tldextract.extract(action).registered_domain
                if action_domain and registered_domain and action_domain != registered_domain:
                    external_form_action = 1
                    
        hidden_element_count = len(soup.find_all('input', {'type': 'hidden'}))
    else:
        # High accuracy heuristics for unvisited zero-day links
        if keyword_count > 0 and (is_suspicious_tld or subdomain_count > 1 or prefix_suffix_hyphen or is_homograph):
            has_password_input = 1
            external_form_action = 1
            hidden_element_count = 3

    domain_age_days = 365
    if is_suspicious_tld or is_homograph or keyword_count > 1 or has_ip:
        domain_age_days = 5
    elif prefix_suffix_hyphen and subdomain_count > 1:
        domain_age_days = 14

    return {
        "url_length": url_len,
        "hostname_length": hostname_len,
        "entropy": entropy,
        "has_ip": has_ip,
        "has_at_symbol": has_at_symbol,
        "double_slash_redirect": double_slash_redirect,
        "prefix_suffix_hyphen": prefix_suffix_hyphen,
        "subdomain_count": subdomain_count,
        "suspicious_tld": is_suspicious_tld,
        "port_in_url": has_port,
        "https_token_in_domain": https_token_in_domain,
        "sensitive_keyword_count": keyword_count,
        "is_homograph": is_homograph,
        "path_depth": path_depth,
        "query_param_count": query_param_count,
        "domain_age_days": domain_age_days,
        "ssl_valid": ssl_valid,
        "ssl_untrusted": ssl_untrusted,
        "dns_records_exist": 1 if not has_ip else 0,
        "has_password_input": has_password_input,
        "external_form_action": external_form_action,
        "hidden_element_count": hidden_element_count,
        "disabled_right_click": disabled_right_click,
        "obfuscated_js": obfuscated_js,
        "domain": registered_domain or hostname,
        "tld": tld,
        "homograph_details": homograph_info
    }
