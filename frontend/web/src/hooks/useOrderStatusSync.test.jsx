import { StrictMode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAuthStorage, persistSession } from '../utils/authStorage';
import useOrderStatusSync from './useOrderStatusSync';

const { sockets, getCurrentUser } = vi.hoisted(() => ({ sockets: [], getCurrentUser: vi.fn() }));

vi.mock('../services/authService', () => ({ default: { getCurrentUser } }));
vi.mock('socket.io-client', () => ({
  io: (_url, options) => {
    const events = new Map();
    const socket = {
      connected: false,
      active: false,
      on(event, handler) {
        if (!events.has(event)) events.set(event, new Set());
        events.get(event).add(handler);
      },
      off(event, handler) { events.get(event)?.delete(handler); },
      removeAllListeners() { events.clear(); },
      receive(event, value) { events.get(event)?.forEach((handler) => handler(value)); },
      connect: vi.fn(() => { socket.active = true; }),
      disconnect: vi.fn(() => { socket.active = socket.connected = false; }),
      token: () => { let token; options.auth((value) => { token = value.token; }); return token; },
    };
    sockets.push(socket);
    return socket;
  },
}));

function StrictWrapper({ children }) {
  return <StrictMode>{children}</StrictMode>;
}

describe('realtime subscription lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sockets.length = 0;
    getCurrentUser.mockReset();
    clearAuthStorage();
  });

  afterEach(() => {
    cleanup();
    clearAuthStorage();
    vi.useRealTimers();
  });

  it('re-authenticates with the latest token and disconnects on logout', () => {
    persistSession({ accessToken: 'first' });
    renderHook(() => useOrderStatusSync(vi.fn()));
    const socket = sockets.at(-1);
    expect(socket.connect).toHaveBeenCalledTimes(1);
    expect(socket.token()).toBe('first');
    act(() => persistSession({ accessToken: 'rotated' }));
    expect(socket.token()).toBe('rotated');
    expect(socket.connect).toHaveBeenCalledTimes(2);
    act(clearAuthStorage);
    expect(socket.token()).toBeNull();
    expect(socket.active).toBe(false);
  });

  it('coalesces duplicate events and reconnects, with independent StrictMode cleanup', () => {
    persistSession({ accessToken: 'fixture' });
    const first = vi.fn();
    const second = vi.fn();
    const subscriber = renderHook(() => useOrderStatusSync(first), { wrapper: StrictWrapper });
    const socket = sockets.at(-1);
    renderHook(() => useOrderStatusSync(second));
    expect(sockets.at(-1)).toBe(socket);
    act(() => {
      socket.receive('connect');
      socket.receive('order:statusUpdated', { orderId: 'fixture' });
      socket.receive('delivery:statusUpdated', { orderId: 'fixture' });
      vi.advanceTimersByTime(150);
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
    act(() => socket.receive('order:statusUpdated', { orderId: 'fixture' }));
    subscriber.unmount();
    act(() => {
      socket.receive('connect');
      vi.advanceTimersByTime(150);
    });
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(2);
  });
});
