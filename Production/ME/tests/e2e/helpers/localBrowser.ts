import { test as base } from '@playwright/test';

export const p2WebOrigin = `http://127.0.0.1:${process.env.DAILYDROPP_E2E_PORT || '45187'}`;
export const p2ApiOrigin = 'http://127.0.0.1:45186';

export const test = base.extend({
  page: async ({ page }, use) => {
    if (test.info().project.use.baseURL === p2WebOrigin) {
      await page.route('**/*', (route) => {
        const request = route.request();
        const { origin, pathname } = new URL(request.url());
        if (origin === p2WebOrigin) return route.continue();
        if (origin === p2ApiOrigin && pathname.startsWith('/api/v1/')) {
          return route.fulfill({
            status: 503,
            headers: {
              'access-control-allow-origin': p2WebOrigin,
              'access-control-allow-credentials': 'true',
            },
            json: { success: false, message: 'No synthetic response configured for this request' },
          });
        }
        return route.abort();
      });
      await page.routeWebSocket(p2ApiOrigin + '/socket.io/**', (socket) => socket.close());
    }
    await use(page);
  },
});

export { expect } from '@playwright/test';
