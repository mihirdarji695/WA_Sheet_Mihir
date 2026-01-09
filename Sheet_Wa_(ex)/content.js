(function () {
    // Signal that the extension is installed
    document.body.setAttribute('data-sheetwa-extension-installed', 'true');
    console.log('SheetWa Extension detection script injected.');

    // Listen for auth token from the web app
    window.addEventListener('message', (event) => {
        // We only accept messages from ourselves
        if (event.source !== window) return;

        if (event.data.type && (event.data.type === 'SHEETWA_AUTH_TOKEN')) {
            const token = event.data.token;
            if (token) {
                chrome.storage.local.set({ sheetwa_token: token }, () => {
                    console.log('SheetWa Token saved to extension storage.');
                });
            } else {
                chrome.storage.local.remove('sheetwa_token');
            }
        }
    });
})();
