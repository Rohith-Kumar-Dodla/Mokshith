import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, CanceledError } from 'axios';
import api from './api';
import { getAccessToken, getRefreshToken, persistSession } from '../utils/authStorage';
import { getUserFacingErrorMessage } from '../utils/apiResponse';

const originalAdapter = api.defaults.adapter;
const ok = (config, data) => ({ status: 200, statusText: 'OK', config, data, headers: {} });
const deny = (config, status) => {
  throw new AxiosError('Fixture request failed', 'ERR_BAD_REQUEST', config, null, { status, data: {} });
};

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  persistSession({ accessToken: 'old-access', refreshToken: 'old-refresh', csrfToken: 'fixture-csrf' });
});
afterEach(() => { api.defaults.adapter = originalAdapter; });

describe('API authorization and failure boundaries', () => {
  it.each(['/analytics/delivery', '/logistics/analytics', '/payments/bank-transfer/pending', '/payments/bank-transfer/order/fixture/file'])(
    'preserves permission denial for %s', async path => {
      const adapter = vi.fn(config => deny(config, 403));
      api.defaults.adapter = adapter;
      await expect(api.get(path)).rejects.toMatchObject({ response: { status: 403 } });
      expect(adapter).toHaveBeenCalledTimes(1);
      expect(getAccessToken()).toBe('old-access');
    },
  );

  it('passes through an authorized empty list', async () => {
    api.defaults.adapter = config => Promise.resolve(ok(config, { success: true, data: [] }));
    const response = await api.get('/payments/bank-transfer/pending');
    expect(response.data).toEqual({ success: true, data: [] });
  });

  it.each([400, 403, 404, 409, 422, 429, 500])('does not retry an HTTP %s mutation', async status => {
    const adapter = vi.fn(config => deny(config, status));
    api.defaults.adapter = adapter;
    await expect(api.patch('/payments/bank-transfer/fixture/approve', { verifiedAmount: 100 }))
      .rejects.toMatchObject({ response: { status } });
    expect(adapter).toHaveBeenCalledTimes(1);
    expect(getRefreshToken()).toBe('old-refresh');
  });

  it('shares one refresh between simultaneous expired requests and uses the replacement credentials', async () => {
    const refresh = vi.fn(async config => ok(config, {
      data: { accessToken: 'new-access', refreshToken: 'new-refresh' },
    }));
    api.defaults.adapter = async config => {
      if (config.url === '/auth/refresh-token') return refresh(config);
      if (config.url === '/auth/csrf-token') return ok(config, { data: { csrfToken: 'new-csrf' } });
      if (config.headers.Authorization !== 'Bearer new-access') deny(config, 401);
      return ok(config, config.url);
    };
    const responses = await Promise.all([api.get('/orders/first'), api.get('/orders/second')]);
    expect(responses.map(response => response.data)).toEqual(['/orders/first', '/orders/second']);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(getRefreshToken()).toBe('new-refresh');
  });

  it('preserves network failure and cancellation as distinct outcomes', async () => {
    api.defaults.adapter = async config => { throw new AxiosError('Fixture disconnected', 'ERR_NETWORK', config); };
    const network = await api.get('/orders/fixture').catch(error => error);
    expect(network.code).toBe('ERR_NETWORK');
    expect(getUserFacingErrorMessage(network)).toMatch(/connection/i);
    api.defaults.adapter = async () => { throw new CanceledError(); };
    const canceled = await api.get('/orders/fixture').catch(error => error);
    expect(canceled.code).toBe('ERR_CANCELED');
    expect(getUserFacingErrorMessage(canceled)).toBe('Request canceled.');
  });

  it('clears an expired session when its refresh credential is rejected', async () => {
    const adapter = vi.fn(config => deny(config, 401));
    api.defaults.adapter = adapter;
    await expect(api.get('/orders/fixture')).rejects.toMatchObject({ response: { status: 401 } });
    expect(adapter.mock.calls.map(([config]) => config.url)).toEqual(['/orders/fixture', '/auth/refresh-token']);
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
  });
});
