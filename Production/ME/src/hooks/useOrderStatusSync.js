import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import authService from '../services/authService';
import { AUTH_SESSION_CHANGED, getAccessToken, getAuthSessionKey } from '../utils/authStorage';

const ORDER_EVENTS = [
  'order:operationsUpdated',
  'order:statusUpdated',
  'order:paymentCollected',
  'payment:success',
  'payment:bank-transfer:approved',
  'payment:bank-transfer:rejected',
  'delivery:statusUpdated',
  'delivery:assigned',
  'delivery:assignmentRejected',
  'delivery:offerCreated',
  'delivery:offerAccepted',
  'delivery:offerRejected',
  'delivery:offerExpired',
];

let sharedConnection = null;

function openConnection() {
  const api = import.meta.env.VITE_API_BASE_URL || window.__BACKEND_URL__ ||
    (import.meta.env.PROD ? '' : 'http://localhost:5000/api/v1');
  if (!api) return null;

  let currentToken = null;
  let checkedToken = null;
  const socket = io(api.replace(/\/api\/v1\/?$/, ''), {
    transports: ['websocket', 'polling'],
    withCredentials: true,
    autoConnect: false,
    reconnectionAttempts: 8,
    auth: (send) => send({ token: getAccessToken() }),
  });

  function syncSession() {
    const token = getAccessToken();
    if (token === currentToken) return;
    currentToken = token;
    checkedToken = null;
    socket.disconnect();
    if (token) socket.connect();
  }

  function onStorage(event) {
    if (event.key === getAuthSessionKey()) syncSession();
  }

  function checkSession() {
    if (!currentToken || checkedToken === currentToken) return;
    const token = currentToken;
    checkedToken = token;
    // The existing REST interceptor owns refresh rotation and session replacement.
    authService.getCurrentUser().then(() => {
      if (currentToken === token && !socket.active) socket.connect();
    }).catch(() => {});
  }

  socket.on('connect_error', (error) => {
    if (error.data?.code === 'SOCKET_AUTH_REQUIRED') checkSession();
  });
  socket.on('disconnect', (reason) => {
    if (reason === 'io server disconnect') checkSession();
  });
  window.addEventListener(AUTH_SESSION_CHANGED, syncSession);
  window.addEventListener('storage', onStorage);
  return {
    socket,
    syncSession,
    subscribers: 0,
    close() {
      currentToken = null;
      window.removeEventListener(AUTH_SESSION_CHANGED, syncSession);
      window.removeEventListener('storage', onStorage);
      socket.removeAllListeners();
      socket.disconnect();
    },
  };
}

export function useRealtimeRefresh(events, refresh, acceptsEvent) {
  const callback = useRef(refresh);
  const filter = useRef(acceptsEvent);
  callback.current = refresh;
  filter.current = acceptsEvent;

  useEffect(() => {
    const connection = sharedConnection ??= openConnection();
    if (!connection) {
      const interval = window.setInterval(() => callback.current?.(), 15000);
      return () => window.clearInterval(interval);
    }
    const { socket } = connection;
    connection.subscribers += 1;
    let connectedBefore = socket.connected;
    let pending;

    const refreshSoon = () => {
      if (pending !== undefined) return;
      pending = window.setTimeout(() => {
        pending = undefined;
        if (getAccessToken()) callback.current?.();
      }, 150);
    };

    const onConnect = () => {
      if (connectedBefore) refreshSoon();
      connectedBefore = true;
    };
    const onEvent = (event) => {
      if (!filter.current || filter.current(event)) refreshSoon();
    };
    socket.on('connect', onConnect);
    events.forEach((event) => socket.on(event, onEvent));
    connection.syncSession();
    const interval = window.setInterval(() => {
      if (!socket.connected && getAccessToken()) callback.current?.();
    }, 15000);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(pending);
      socket.off('connect', onConnect);
      events.forEach((event) => socket.off(event, onEvent));
      connection.subscribers -= 1;
      if (connection.subscribers === 0) {
        connection.close();
        sharedConnection = null;
      }
    };
  }, [events]);
}

export default function useOrderStatusSync(refresh, acceptsEvent) {
  useRealtimeRefresh(ORDER_EVENTS, refresh, acceptsEvent);
}
