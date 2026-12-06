(async ()=>{
  try {
    const pw = await import('playwright');
    const browser = await pw.chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    const requests = [];
    const responses = [];
    const consoleLogs = [];
    const pageErrors = [];
    const requestPath = (value) => {
      const url = new URL(value);
      return url.origin + url.pathname;
    };

    page.on('request', r => {
      requests.push({ url: requestPath(r.url()), method: r.method(), timestamp: Date.now() });
    });
    page.on('response', r => {
      responses.push({ url: requestPath(r.url()), status: r.status(), timestamp: Date.now() });
    });
    page.on('requestfailed', (req) => {
      const failure = req.failure ? req.failure() : null;
      requests.push({ url: requestPath(req.url()), method: req.method(), failed: true, failure: failure ? failure.errorText : null, timestamp: Date.now() });
    });
    page.on('console', msg => { consoleLogs.push({ type: msg.type() }); });
    page.on('pageerror', err => { pageErrors.push({ name: err.name }); });

    await page.addInitScript(() => {
      window.__localSetCalls = [];
      window.__localRemoveCalls = [];
      window.__localClearCalls = [];
      const _set = Storage.prototype.setItem;
      const _remove = Storage.prototype.removeItem;
      const _clear = Storage.prototype.clear;

      Storage.prototype.setItem = function(k) {
        try {
          if (this === window.localStorage) window.__localSetCalls.push({ k, ts: Date.now() });
        } catch { /* Storage access can be unavailable. */ }
        return _set.apply(this, arguments);
      };

      Storage.prototype.removeItem = function(k) {
        try {
          if (this === window.localStorage) window.__localRemoveCalls.push({ k, ts: Date.now() });
        } catch { /* Storage access can be unavailable. */ }
        return _remove.apply(this, arguments);
      };

      Storage.prototype.clear = function() {
        try {
          if (this === window.localStorage) window.__localClearCalls.push({ ts: Date.now() });
        } catch { /* Storage access can be unavailable. */ }
        return _clear.apply(this, arguments);
      };
    });

    const MOBILE = process.env.MOBILE || '9000000101';
    const PASSWORD = process.env.PASSWORD || 'Vendor@123';
    await page.goto('http://localhost:5173/login', { timeout: 30000 });
    await page.fill('input[name="mobile"]', MOBILE);
    await page.fill('input[name="password"]', PASSWORD);

    const loginPromise = page.waitForResponse(r => r.url().includes('/auth/login') && r.request().method() === 'POST', { timeout: 15000 });
    await page.click('button[type="submit"]');
    const loginResp = await loginPromise;

    const currentUrl = requestPath(page.url());
    const storages = await page.evaluate(() => {
      return {
        localStorageKeys: Object.keys(localStorage),
        sessionStorageKeys: Object.keys(sessionStorage),
        localSetCalls: window.__localSetCalls,
      };
    });

    // After login, attempt to navigate to vendor products page like the smoke test
    try {
      // Wait for client redirect to vendor dashboard (if any)
      await page.waitForFunction(() => location.pathname.startsWith('/vendor'), { timeout: 15000 }).catch(() => null);
      const productsLink = await page.$('a[href="/vendor/products"]');
      if (productsLink) {
        await Promise.all([
          page.waitForResponse((resp) => resp.url().includes('/api/v1/products') && resp.request().method() === 'GET', { timeout: 10000 }).catch(() => null),
          productsLink.click()
        ]);
      }
    } catch (e) {
      // ignore navigation errors
    }

    // wait briefly for any subsequent writes
    await new Promise(r => setTimeout(r, 2000));

    console.log(JSON.stringify({ loginResponse: { url: requestPath(loginResp.url()), status: loginResp.status() }, currentUrl, storages, requests, responses, consoleLogs, pageErrors }, null, 2));

    await browser.close();
    process.exit(0);
  } catch(e) {
    console.error('ERROR', e);
    process.exit(2);
  }
})();

