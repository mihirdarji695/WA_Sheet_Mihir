const DEFAULT_DELAY_MS = 3000;
let SEND_DELAY_MS = DEFAULT_DELAY_MS;

const els = {
  input: document.getElementById('csvInput'),
  start: document.getElementById('startBtn'),
  status: document.getElementById('status'),
  meta: document.getElementById('meta'),
  template: document.getElementById('template'),
  delay: document.getElementById('delayInput'),
  auto: document.getElementById('autoSendChk'),
};

let dataset = [];
let isSending = false;

function updateStatus(text) {
  els.status.textContent = text;
}

function updateMeta(text) {
  els.meta.textContent = text || '';
}

// Restore last status if popup reopens
chrome.storage?.local?.get(['sheetwa_status', 'sheetwa_meta'], data => {
  if (data) {
    if (data.sheetwa_status) updateStatus(data.sheetwa_status);
    if (data.sheetwa_meta) updateMeta(data.sheetwa_meta);
  }
});

// Live updates from background while popup is open
chrome.runtime.onMessage.addListener((msg) => {
  if (!msg || !msg.type) return;
  if (msg.type === 'STATUS') {
    if (msg.status) updateStatus(msg.status);
    if (msg.meta) updateMeta(msg.meta);
  } else if (msg.type === 'DONE') {
    updateStatus('Done');
    if (msg.meta) updateMeta(msg.meta);
    isSending = false;
    els.start.disabled = false;
  }
});

function stripBOM(text) {
  return text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = stripBOM(String(text));
  const n = s.length;
  for (let i = 0; i < n; i++) {
    const c = s[i];
    if (c === '"') {
      if (inQuotes && s[i + 1] === '"') { field += '"'; i++; }
      else { inQuotes = !inQuotes; }
    } else if (c === ',' && !inQuotes) {
      row.push(field); field = '';
    } else if ((c === '\n' || c === '\r') && !inQuotes) {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); row = [];
    } else {
      field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows[0].map(h => String(h || '').trim());
  const lower = headers.map(h => h.toLowerCase());
  const out = [];
  for (let r = 1; r < rows.length; r++) {
    const line = rows[r];
    if (!line || line.every(v => String(v).trim() === '')) continue;
    const obj = {};
    for (let c = 0; c < lower.length; c++) {
      obj[lower[c]] = String(line[c] ?? '').trim();
    }
    out.push(obj);
  }
  return out;
}

function getPhone(obj) {
  const keys = ['phone', 'mobile', 'number'];
  for (const k of keys) {
    if (obj[k]) return obj[k];
  }
  return '';
}

function normalizePhone(input) {
  return String(input || '').replace(/\D+/g, '');
}

function encodeMessage(msg) {
  return encodeURIComponent(String(msg || ''));
}

function renderTemplate(tpl, row) {
  const base = String(tpl || '').trim();
  if (!base) return String(row['message'] || '');
  return base.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
    const v = row[String(key).toLowerCase()];
    return v != null ? String(v) : '';
  });
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getActiveTabId() {
  return new Promise(resolve => {
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      resolve(tabs && tabs[0] ? tabs[0].id : undefined);
    });
  });
}

function navigateInTab(tabId, url) {
  return new Promise(resolve => {
    if (!tabId) return resolve();
    chrome.tabs.update(tabId, { url, active: true }, () => resolve());
  });
}

async function autoSendInTab(tabId) {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    func: () => {
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      async function trySend() {
        // Focus composer if present
        const composer = document.querySelector('[contenteditable="true"]');
        if (composer) composer.focus();
        // Prefer explicit send button
        for (let i = 0; i < 40; i++) {
          const btn = document.querySelector('button[aria-label="Send"]')
            || document.querySelector('[data-icon="send"]');
          if (btn) {
            btn.click();
            await sleep(500);
            return true;
          }
          await sleep(500);
        }
        // Fallback: press Enter in composer
        if (composer) {
          composer.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
          composer.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
          await sleep(500);
          return true;
        }
        return false;
      }
      return trySend();
    }
  });
  return Array.isArray(results) && results[0]?.result === true;
}

async function startSending() {
  if (isSending) return;
  isSending = true;
  els.start.disabled = true;
  const tpl = els.template.value.trim();
  SEND_DELAY_MS = parseInt(els.delay.value, 10) || DEFAULT_DELAY_MS;
  const auto = !!els.auto.checked;
  const tabId = await getActiveTabId();
  chrome.runtime.sendMessage({
    type: 'START_SENDING',
    dataset,
    options: { tpl, delayMs: SEND_DELAY_MS, auto, tabId }
  }, (resp) => {
    if (!resp || !resp.ok) {
      updateStatus('Failed to start');
      isSending = false;
      els.start.disabled = false;
    } else {
      updateStatus('Starting…');
    }
  });
}

els.input.addEventListener('change', () => {
  const file = els.input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      dataset = parseCSV(reader.result || '');
      const count = dataset.length;
      updateStatus(count ? `Loaded ${count} row(s)` : 'No rows found');
      updateMeta('Columns detected: ' + Object.keys(dataset[0] || {}).join(', '));
      els.start.disabled = !count;
    } catch (e) {
      updateStatus('Failed to parse CSV');
      updateMeta('');
      els.start.disabled = true;
    }
  };
  reader.onerror = () => {
    updateStatus('Failed to read file');
    updateMeta('');
    els.start.disabled = true;
  };
  reader.readAsText(file);
});

els.start.addEventListener('click', () => {
  if (!dataset.length) return;
  startSending();
});
