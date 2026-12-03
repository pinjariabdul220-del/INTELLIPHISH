// IntelliPhish Credential Protection Content Script v2.0
// Features: Credential Guard, Warning Overlay, Link Highlighting, Keystroke Blocker
console.log("🛡️ IntelliPhish Credential Guard v2.0 Active");

let currentRiskData = null;
let warningInjected = false;
let linkWarningsShown = false;

// ─── Message Listener ───
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "INTELLIPHISH_WARNING") {
    currentRiskData = message.data;
    if (!warningInjected) {
      attachCredentialGuard();
      injectTopBanner();
    }
  }

  if (message.type === "INTELLIPHISH_LINK_WARNINGS") {
    highlightDangerousLinks(message.dangerousLinks);
  }
});

// ─── Top Warning Banner (non-blocking) ───
function injectTopBanner() {
  if (document.getElementById("intelliphish-top-banner")) return;

  const score = Math.round(currentRiskData?.risk_score || 0);
  const banner = document.createElement("div");
  banner.id = "intelliphish-top-banner";
  banner.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 9999998;
    background: linear-gradient(90deg, #dc2626 0%, #b91c1c 50%, #991b1b 100%);
    color: #ffffff;
    padding: 10px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
    font-size: 13px;
    font-weight: 700;
    box-shadow: 0 4px 20px rgba(220,38,38,0.4);
    animation: slideDown 0.4s ease-out;
  `;
  banner.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-size:18px;">⚠️</span>
      <span>IntelliPhish AI detected a <strong>high-risk phishing threat</strong> on this page (${score}% Risk Score)</span>
    </div>
    <div style="display:flex;align-items:center;gap:10px;">
      <button id="intelliphish-banner-details" style="
        background: rgba(255,255,255,0.15);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.3);
        padding: 5px 14px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      ">View Details</button>
      <button id="intelliphish-banner-close" style="
        background: none;
        border: none;
        color: rgba(255,255,255,0.6);
        font-size: 18px;
        cursor: pointer;
        padding: 0 4px;
      ">✕</button>
    </div>
  `;

  // Add animation keyframes
  const style = document.createElement("style");
  style.textContent = `
    @keyframes slideDown {
      from { transform: translateY(-100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { transform: scale(0.9); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(banner);

  // Push body content down
  document.body.style.marginTop = "44px";

  document.getElementById("intelliphish-banner-close").onclick = () => {
    banner.remove();
    document.body.style.marginTop = "";
  };

  document.getElementById("intelliphish-banner-details").onclick = () => {
    showFullWarningModal();
  };
}

// ─── Credential Guard: Monitor Password Fields ───
function attachCredentialGuard() {
  warningInjected = true;

  // Watch existing password inputs
  const passwordInputs = document.querySelectorAll('input[type="password"]');
  passwordInputs.forEach(input => {
    wrapPasswordInput(input);
  });

  // Watch for dynamically added password inputs
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === 1) {
          const pwdInputs = node.querySelectorAll ? node.querySelectorAll('input[type="password"]') : [];
          pwdInputs.forEach(input => wrapPasswordInput(input));
          if (node.tagName === "INPUT" && node.type === "password") {
            wrapPasswordInput(node);
          }
        }
      });
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function wrapPasswordInput(input) {
  if (input.dataset.intelliphishGuarded) return;
  input.dataset.intelliphishGuarded = "true";

  // Visual warning indicator on the input
  input.style.outline = "2px solid #dc2626";
  input.style.outlineOffset = "2px";
  input.style.boxShadow = "0 0 12px rgba(220,38,38,0.3)";

  input.addEventListener("focus", () => {
    if (!document.getElementById("intelliphish-modal-overlay")) {
      showFullWarningModal();
    }
  }, { once: true });

  input.addEventListener("keydown", (e) => {
    if (!document.getElementById("intelliphish-modal-overlay")) {
      showFullWarningModal();
    }
  }, { once: true });
}

// ─── Full Warning Modal ───
function showFullWarningModal() {
  if (document.getElementById("intelliphish-modal-overlay")) return;

  const score = currentRiskData?.risk_score || 94;
  const explanations = currentRiskData?.explanations || [
    "Form action submits credentials to an unverified external server."
  ];

  const modal = document.createElement("div");
  modal.id = "intelliphish-modal-overlay";
  modal.innerHTML = `
    <div style="
      position: fixed;
      inset: 0;
      z-index: 9999999;
      background: rgba(0, 0, 0, 0.85);
      backdrop-filter: blur(12px);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
      padding: 24px;
      animation: fadeIn 0.3s ease-out;
    ">
      <div style="
        background: linear-gradient(135deg, #111827 0%, #1e293b 100%);
        border: 2px solid #dc2626;
        border-radius: 24px;
        max-width: 480px;
        width: 100%;
        padding: 32px;
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.6), 0 0 80px rgba(220,38,38,0.15);
        text-align: center;
        animation: scaleIn 0.3s ease-out;
      ">
        <!-- Warning Icon -->
        <div style="
          width: 72px; height: 72px;
          background: linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.25));
          border: 2px solid rgba(239,68,68,0.4);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px auto;
          font-size: 36px;
        ">⚠️</div>

        <!-- Title -->
        <h2 style="
          font-size: 22px;
          font-weight: 900;
          color: #f1f5f9;
          margin-bottom: 8px;
          letter-spacing: -0.3px;
        ">CREDENTIAL THEFT WARNING</h2>

        <p style="
          font-size: 13px;
          color: #94a3b8;
          margin-bottom: 16px;
          line-height: 1.7;
        ">
          IntelliPhish AI detected that you are about to enter credentials on a
          <strong style="color:#ef4444;">${window.location.hostname}</strong>
        </p>

        <!-- Risk Score -->
        <div style="
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(239,68,68,0.12);
          border: 1px solid rgba(239,68,68,0.3);
          padding: 8px 20px;
          border-radius: 12px;
          margin-bottom: 20px;
        ">
          <span style="font-size: 28px; font-weight: 900; font-family: monospace; color: #ef4444;">${Math.round(score)}%</span>
          <span style="font-size: 11px; color: #f87171; font-weight: 700; text-transform: uppercase;">Risk Score</span>
        </div>

        <!-- Threat Reasons -->
        <div style="
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(100,116,139,0.15);
          border-radius: 14px;
          padding: 14px;
          text-align: left;
          margin-bottom: 24px;
        ">
          <div style="font-size: 10px; font-weight: 700; color: #06b6d4; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">
            🧠 AI Threat Analysis
          </div>
          ${explanations.slice(0, 3).map(e =>
            `<div style="font-size: 12px; color: #94a3b8; padding: 5px 0; display: flex; gap: 8px; line-height: 1.5;">
              <span style="color:#f59e0b;">▸</span> ${e}
            </div>`
          ).join("")}
        </div>

        <!-- Action Buttons -->
        <div style="display: flex; gap: 12px;">
          <button id="intelliphish-close-btn" style="
            flex: 2;
            padding: 14px;
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            color: #ffffff;
            border: none;
            border-radius: 14px;
            font-weight: 800;
            font-size: 13px;
            cursor: pointer;
            box-shadow: 0 4px 15px rgba(220,38,38,0.3);
            transition: all 0.2s;
          ">🛡️ Leave This Page</button>
          <button id="intelliphish-ignore-btn" style="
            flex: 1;
            padding: 14px;
            background: rgba(100,116,139,0.1);
            color: #64748b;
            border: 1px solid rgba(100,116,139,0.2);
            border-radius: 14px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
          ">Ignore Risk</button>
        </div>

        <p style="font-size: 9px; color: #475569; margin-top: 14px; letter-spacing: 0.5px;">
          Powered by IntelliPhish Enterprise AI Engine v2.0
        </p>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  document.getElementById("intelliphish-close-btn").onclick = () => {
    window.location.href = "about:blank";
  };

  document.getElementById("intelliphish-ignore-btn").onclick = () => {
    modal.remove();
    // Remove red outlines from password inputs
    document.querySelectorAll('input[data-intelliphish-guarded]').forEach(input => {
      input.style.outline = "";
      input.style.outlineOffset = "";
      input.style.boxShadow = "";
    });
  };
}

// ─── Dangerous Link Highlighter ───
function highlightDangerousLinks(dangerousLinks) {
  if (linkWarningsShown || !dangerousLinks || dangerousLinks.length === 0) return;
  linkWarningsShown = true;

  dangerousLinks.forEach(({ url, risk_score }) => {
    const links = document.querySelectorAll(`a[href="${url}"]`);
    links.forEach(link => {
      link.style.outline = "2px solid #f59e0b";
      link.style.outlineOffset = "2px";
      link.style.position = "relative";

      const badge = document.createElement("span");
      badge.style.cssText = `
        position: absolute;
        top: -8px;
        right: -8px;
        background: #dc2626;
        color: #fff;
        font-size: 9px;
        font-weight: 800;
        padding: 2px 6px;
        border-radius: 4px;
        font-family: monospace;
        z-index: 10000;
        pointer-events: none;
      `;
      badge.textContent = `${Math.round(risk_score)}%`;
      link.style.position = "relative";
      link.appendChild(badge);
    });
  });
}

// ─── Auto-Attach on Load ───
function autoAttachOnLoad() {
  // Check if there's existing risk data for this page
  chrome.storage.local.get([window.location.href], (res) => {
    const data = res[window.location.href];
    if (data && data.risk_score >= 65) {
      currentRiskData = data;
      attachCredentialGuard();
      injectTopBanner();
    }
  });
}

// Run after a brief delay to allow page to fully render
setTimeout(autoAttachOnLoad, 1500);
