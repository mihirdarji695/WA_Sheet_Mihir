let isRunning = false;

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
        const composer = document.querySelector('[contenteditable="true"]');
        if (composer) composer.focus();
        for (let i = 0; i < 40; i++) {
          const btn = document.querySelector('button[aria-label="Send"]')
            || document.querySelector('[data-icon="send"]');
          if (btn) { btn.click(); await sleep(500); return true; }
          await sleep(500);
        }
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

function normalizePhone(input) {
  return String(input || '').replace(/\D+/g, '');
}

function encodeMessage(msg) {
  return encodeURIComponent(String(msg || ''));
}

function getPhone(obj) {
  const keys = ['phone', 'mobile', 'number'];
  for (const k of keys) {
    if (obj[k]) return obj[k];
  }
  return '';
}

function renderTemplate(tpl, row) {
  const base = String(tpl || '').trim();
  if (!base) return String(row['message'] || '');
  return base.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
    const v = row[String(key).toLowerCase()];
    return v != null ? String(v) : '';
  });
}

function broadcast(status, meta) {
  chrome.runtime.sendMessage({ type: 'STATUS', status, meta }).catch(() => { });
  chrome.storage.local.set({ sheetwa_status: status, sheetwa_meta: meta }).catch(() => { });
}

async function runSending(dataset, options) {
  if (isRunning) return false;
  isRunning = true;
  const tpl = options.tpl || '';
  const delayMs = Number(options.delayMs) || 3000;
  const auto = !!options.auto;
  let tabId = options.tabId;
  if (!tabId) {
    tabId = await getActiveTabId();
  }
  if (!tabId) {
    broadcast('No active tab found', 'Open a tab and try again');
    isRunning = false;
    return false;
  }
  const total = dataset.length;
  let sent = 0;
  for (let i = 0; i < total; i++) {
    const row = dataset[i];
    const phoneRaw = getPhone(row);
    const phone = normalizePhone(phoneRaw);
    const message = renderTemplate(tpl, row);
    if (!phone || !message) continue;
    const text = encodeMessage(message);
    const url = `https://web.whatsapp.com/send?phone=${phone}&text=${text}`;
    // Sent success
    sent += 1;
    broadcast(`Sending to ${phone} (${sent}/${total})`, `Processed ${i + 1}/${total}`);
    await navigateInTab(tabId, url);

    // Call Backend Log
    try {
      const tokenObj = await chrome.storage.local.get('sheetwa_token');
      if (tokenObj && tokenObj.sheetwa_token) {
        fetch('http://localhost:5000/api/usage/log', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${tokenObj.sheetwa_token}`
          },
          body: JSON.stringify({
            action: 'extension_send',
            recipient: phone,
            status: 'sent',
            messageText: message,
            clientMeta: {
              timestamp: Date.now(),
              source: 'SheetWa Extension'
            }
          })
        }).catch(err => console.error('Log failed', err));
      }
    } catch (e) {
      console.error('Error logging to backend', e);
    }

    if (auto) {
      try {
        await delay(1000);
        const ok = await autoSendInTab(tabId);
        if (!ok) await delay(delayMs);
      } catch (e) {
        await delay(delayMs);
      }
    } else {
      await delay(delayMs);
    }
  }
  broadcast('Done', `Processed ${total} row(s). Sent ${sent}.`);
  chrome.runtime.sendMessage({ type: 'DONE', meta: `Processed ${total} row(s). Sent ${sent}.` }).catch(() => { });
  isRunning = false;
  return true;
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.type === 'START_SENDING') {
    const { dataset, options } = msg;
    runSending(dataset || [], options || {}).then(ok => {
      sendResponse({ ok });
    });
    return true; // keep message channel for async sendResponse
  }
});
