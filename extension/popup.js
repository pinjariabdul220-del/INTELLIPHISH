// IntelliPhish Popup Controller v2.0
// Manages tabs, scan display, history, and settings

document.addEventListener("DOMContentLoaded", async () => {
  // ─── Tab Navigation ───
  const tabs = document.querySelectorAll(".tab");
  const contents = document.querySelectorAll(".tab-content");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      contents.forEach(c => c.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add("active");

      if (tab.dataset.tab === "history") loadHistory();
      if (tab.dataset.tab === "settings") loadSettings();
    });
  });

  // ─── DOM Elements ───
  const scoreEl = document.getElementById("risk-score");
  const verdictEl = document.getElementById("risk-verdict");
  const reasonsList = document.getElementById("reasons-list");
  const urlDisplay = document.getElementById("url-display");
  const cardEl = document.getElementById("risk-card");
  const featureChips = document.getElementById("feature-chips");
  const scanLoading = document.getElementById("scan-loading");
  const scanResults = document.getElementById("scan-results");

  // ─── Load Current Tab Scan ───
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0] || !tabs[0].url) return;
    const url = tabs[0].url;

    // Display URL with highlighted domain
    try {
      const urlObj = new URL(url);
      urlDisplay.innerHTML = url.replace(urlObj.hostname, `<span class="domain">${urlObj.hostname}</span>`);
    } catch {
      urlDisplay.textContent = url;
    }

    chrome.storage.local.get([url], (res) => {
      const data = res[url];
      if (data) {
        renderScanResult(data);
      } else {
        // Trigger a scan
        scanLoading.style.display = "block";
        scanResults.style.display = "none";
        chrome.runtime.sendMessage({ type: "SCAN_URL", url }, (response) => {
          scanLoading.style.display = "none";
          scanResults.style.display = "block";
          if (response) renderScanResult(response);
        });
      }
    });
  });

  function renderScanResult(data) {
    const score = Math.round(data.risk_score);
    scoreEl.textContent = `${score}%`;

    // Score color class
    scoreEl.className = "risk-score";
    if (score >= 70) scoreEl.classList.add("danger");
    else if (score >= 40) scoreEl.classList.add("warning");

    // Verdict badge
    let verdictClass = "verdict-safe";
    let verdictIcon = "✅";
    if (score >= 70) { verdictClass = "verdict-danger"; verdictIcon = "🚨"; }
    else if (score >= 40) { verdictClass = "verdict-warning"; verdictIcon = "⚠️"; }
    verdictEl.innerHTML = `<span class="verdict-badge ${verdictClass}">${verdictIcon} ${data.verdict}</span>`;

    // Risk card border
    if (score >= 70) cardEl.style.borderColor = "rgba(239,68,68,0.4)";
    else if (score >= 40) cardEl.style.borderColor = "rgba(245,158,11,0.4)";
    else cardEl.style.borderColor = "rgba(16,185,129,0.4)";

    // Feature chips from SHAP contributions
    featureChips.innerHTML = "";
    if (data.shap_contributions && data.shap_contributions.length > 0) {
      data.shap_contributions.slice(0, 4).forEach(c => {
        const chip = document.createElement("div");
        chip.className = "chip";
        const impactColor = c.impact >= 15 ? "#ef4444" : c.impact >= 8 ? "#f59e0b" : "#10b981";
        chip.innerHTML = `<span style="color:${impactColor}">●</span> ${c.feature}`;
        featureChips.appendChild(chip);
      });
    }

    // Reasons list
    reasonsList.innerHTML = "";
    if (data.explanations && data.explanations.length > 0) {
      data.explanations.forEach(r => {
        const item = document.createElement("div");
        item.className = "reason-item";
        item.innerHTML = `<div class="reason-bullet"></div><span>${r}</span>`;
        reasonsList.appendChild(item);
      });
    } else {
      reasonsList.innerHTML = `<div class="reason-item"><div class="reason-bullet"></div><span>Verified safe domain with valid SSL certificate.</span></div>`;
    }

    // Response time chip
    if (data.response_time_ms) {
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.innerHTML = `⚡ ${data.response_time_ms}ms`;
      featureChips.appendChild(chip);
    }
    if (data.cached) {
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.innerHTML = `💾 Cached`;
      featureChips.appendChild(chip);
    }
  }

  // ─── Re-Scan Button ───
  document.getElementById("rescan-btn").addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.url) return;
      scanLoading.style.display = "block";
      scanResults.style.display = "none";
      chrome.runtime.sendMessage({ type: "SCAN_URL", url: tabs[0].url }, (response) => {
        scanLoading.style.display = "none";
        scanResults.style.display = "block";
        if (response) renderScanResult(response);
      });
    });
  });

  // ─── Scan Page Links Button ───
  document.getElementById("scan-links-btn").addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.id) return;
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        func: () => {
          const links = [...document.querySelectorAll("a[href]")]
            .map(a => a.href)
            .filter(h => h.startsWith("http"))
            .filter((v, i, a) => a.indexOf(v) === i);
          chrome.runtime.sendMessage({ type: "SCAN_PAGE_LINKS", links: links.slice(0, 10) });
        }
      });
    });
  });

  // ─── Load History Tab ───
  async function loadHistory() {
    chrome.runtime.sendMessage({ type: "GET_SCAN_STATS" }, (stats) => {
      if (stats) {
        document.getElementById("stat-total").textContent = stats.total_scans;
        document.getElementById("stat-threats").textContent = stats.phishing_detected;
        document.getElementById("stat-safe").textContent = stats.safe_detected;
        document.getElementById("stat-avg").textContent = `${stats.average_risk_score}%`;
      }
    });

    chrome.runtime.sendMessage({ type: "GET_SCAN_HISTORY" }, (history) => {
      const container = document.getElementById("history-list");
      if (!history || history.length === 0) {
        container.innerHTML = `<div class="empty-state"><div class="icon">📋</div><div>No scan history yet.</div></div>`;
        return;
      }
      container.innerHTML = history.slice(0, 20).map(entry => {
        const score = Math.round(entry.risk_score);
        let scoreClass = "score-safe";
        if (score >= 70) scoreClass = "score-danger";
        else if (score >= 40) scoreClass = "score-warn";

        const timeAgo = getTimeAgo(entry.scanned_at);
        return `
          <div class="history-item">
            <div>
              <div class="history-domain">${entry.domain}</div>
              <div class="history-time">${timeAgo}</div>
            </div>
            <div class="history-score ${scoreClass}">${score}%</div>
          </div>
        `;
      }).join("");
    });
  }

  // ─── Clear History ───
  document.getElementById("clear-history-btn").addEventListener("click", () => {
    chrome.runtime.sendMessage({ type: "CLEAR_HISTORY" }, () => loadHistory());
  });

  // ─── Load Settings ───
  function loadSettings() {
    chrome.runtime.sendMessage({ type: "GET_SETTINGS" }, (settings) => {
      if (!settings) return;
      setToggle("toggle-autoscan", settings.autoScan);
      setToggle("toggle-notifications", settings.showNotifications);
      setToggle("toggle-internal", settings.scanInternalUrls);
    });
  }

  // ─── Toggle Handlers ───
  ["toggle-autoscan", "toggle-notifications", "toggle-internal"].forEach(id => {
    document.getElementById(id).addEventListener("click", function() {
      this.classList.toggle("on");
      saveSettings();
    });
  });

  function setToggle(id, value) {
    const el = document.getElementById(id);
    if (value) el.classList.add("on");
    else el.classList.remove("on");
  }

  function saveSettings() {
    const settings = {
      autoScan: document.getElementById("toggle-autoscan").classList.contains("on"),
      showNotifications: document.getElementById("toggle-notifications").classList.contains("on"),
      scanInternalUrls: document.getElementById("toggle-internal").classList.contains("on"),
    };
    chrome.runtime.sendMessage({ type: "UPDATE_SETTINGS", settings });
  }

  // ─── Utilities ───
  function getTimeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }
});
