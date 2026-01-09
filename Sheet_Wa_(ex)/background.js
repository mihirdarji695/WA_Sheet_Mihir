let isRunning = false;
const API_URL = 'http://localhost:5000/api';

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
        // Wait for main chat to load logic
        // 1. Try to find the input field first to ensure chat is loaded
        for (let i = 0; i < 20; i++) {
          const composer = document.querySelector('div[contenteditable="true"][data-tab="10"]')
            || document.querySelector('div[contenteditable="true"]');
          if (composer) {
            composer.focus();
            break;
          }
          await sleep(500);
        }

        // 2. Try to find/click Send button
        for (let i = 0; i < 30; i++) {
          const btn = document.querySelector('button[aria-label="Send"]')
            || document.querySelector('[data-icon="send"]')
            || document.querySelector('span[data-icon="send"]');

          if (btn) {
            // Sometimes the button is inside the found element or is the parent
            const clickable = btn.closest('button') || btn;
            clickable.click();
            await sleep(1000); // Wait for send animation
            return true;
          }
          await sleep(500);
        }

        // 3. Fallback: Press Enter
        const composer = document.querySelector('div[contenteditable="true"]');
        if (composer) {
          composer.focus();
          // Dispatch events to simulate pressing Enter
          const eventOps = { key: 'Enter', code: 'Enter', which: 13, bubbles: true };
          composer.dispatchEvent(new KeyboardEvent('keydown', eventOps));
          composer.dispatchEvent(new KeyboardEvent('keypress', eventOps));
          composer.dispatchEvent(new KeyboardEvent('keyup', eventOps));
          await sleep(1000);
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

async function sendBatchLogs(token, logs) {
  if (!token || !logs.length) return;
  try {
    await fetch(`${API_URL}/usage/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ logs })
    });
  } catch (e) {
    console.error('Failed to send batch logs:', e);
  }
}

async function runSending(dataset, options) {
  if (isRunning) return false;
  isRunning = true;

  const tpl = options.tpl || '';
  const delayMs = Number(options.delayMs) || 3000;
  const auto = !!options.auto;
  let token = options.token; // Auth Token from Popup

  // If token not passed in options, try to get from storage
  if (!token) {
    const db = await chrome.storage.local.get('sheetwa_token');
    token = db.sheetwa_token;
  }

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
  let sessionLogs = [];

  for (let i = 0; i < total; i++) {
    const row = dataset[i];
    const phoneRaw = getPhone(row);
    const phone = normalizePhone(phoneRaw);
    const message = renderTemplate(tpl, row);

    if (!phone || !message) continue;

    const text = encodeMessage(message);
    const url = `https://web.whatsapp.com/send?phone=${phone}&text=${text}`;

    sent += 1;
    broadcast(`Sending to ${phone} (${sent}/${total})`, `Processed ${i + 1}/${total}`);

    // Attempt navigation
    await navigateInTab(tabId, url);

    let status = auto ? 'failed' : 'opened_manual';

    if (auto) {
      try {
        // Initial load wait
        await delay(3000); // Increased from 1000 to 3000 to allow network load

        const ok = await autoSendInTab(tabId);

        if (ok) {
          status = 'sent';
          // Optional: Small delay between messages to prevent spam detection
          await delay(1000);
        } else {
          status = 'failed';
          console.log(`Failed to send to ${phone}`);
        }

        // User specified delay
        await delay(delayMs);

      } catch (e) {
        console.error(e);
        status = 'failed';
        await delay(delayMs);
      }
    } else {
      await delay(delayMs);
    }

    // Add to logs
    sessionLogs.push({
      action: 'extension_send',
      recipient: phone,
      status: status,
      messageText: message,
      clientMeta: {
        source: 'Extension',
        timestamp: Date.now()
      }
    });
  }

  // Send Batch Logs to Server
  if (token && sessionLogs.length > 0) {
    broadcast('Saving history...', 'Please wait');
    await sendBatchLogs(token, sessionLogs);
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
    return true;
  }
});
