import { createServer } from 'node:http';
import { once } from 'node:events';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import User from '../../src/modules/user/user.model.js';
import { seedActiveUser, seedSuperAdminUser } from '../helpers/integrationFixtures.js';
import { emitToSocketAudience, registerSocketSessions } from '../../src/config/realtime.js';
import { emitOrderStatusUpdate } from '../../src/modules/order/orderStatusSync.js';

let io;
let endpoint;
let clients;

function sign(user, sessionId = user.activeSessionId, expiresIn = 30) {
  return jwt.sign({ id: String(user._id), role: user.role, sessionId }, process.env.JWT_SECRET, { expiresIn });
}

async function connect(token) {
  const ws = new WebSocket(endpoint);
  clients.push(ws);
  const messages = [];
  const handshake = Promise.withResolvers();
  const marker = Promise.withResolvers();
  const timeout = setTimeout(() => handshake.reject(new Error('Socket handshake timed out')), 4_000);
  ws.addEventListener('message', ({ data }) => {
    if (data.startsWith('0')) ws.send(`40${JSON.stringify({ token })}`);
    if (data.startsWith('40') || data.startsWith('44')) handshake.resolve(data.slice(0, 2));
    if (data === '2') ws.send('3');
    if (data.startsWith('42')) {
      const [event] = JSON.parse(data.slice(2));
      if (event === 'fixture:marker') marker.resolve();
      else messages.push(event);
    }
  });
  try {
    return { ws, messages, marker: marker.promise, result: await handshake.promise };
  } finally {
    clearTimeout(timeout);
  }
}

beforeEach(async () => {
  clients = [];
  const server = createServer();
  io = new Server(server);
  global.io = io;
  registerSocketSessions(io, { revalidationMs: 60 });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  endpoint = `ws://127.0.0.1:${server.address().port}/socket.io/?EIO=4&transport=websocket`;
});

afterEach(async () => {
  clients.forEach((ws) => ws.close());
  await io.close();
  delete global.io;
});

describe('Socket.IO over loopback WebSocket with disposable Mongo', () => {
  it('rejects anonymous, expired, and replaced sessions even when the JWT is signed', async () => {
    const { user } = await seedActiveUser();
    await User.updateOne({ _id: user._id }, { activeSessionId: 'active' });
    expect((await connect()).result).toBe('44');
    expect((await connect(sign(user, 'active', -1))).result).toBe('44');
    expect((await connect(sign(user, 'replaced'))).result).toBe('44');
    expect((await connect(sign(user, 'active'))).result).toBe('40');
  });

  it('routes the real order publisher and private notifications to server-selected rooms', async () => {
    const { user: owner } = await seedActiveUser();
    const { user: buyer } = await seedActiveUser();
    const { user: operator } = await seedSuperAdminUser();
    const [ownerClient, buyerClient, operatorClient] = await Promise.all(
      [owner, buyer, operator].map((user) => connect(sign(user))),
    );
    expect([ownerClient.result, buyerClient.result, operatorClient.result]).toEqual(['40', '40', '40']);
    emitOrderStatusUpdate({ _id: 'fixture-order', userId: owner._id, status: 'CONFIRMED' }, 'PENDING');
    emitToSocketAudience('notification', { id: 'fixture-notification' }, [owner._id]);
    emitToSocketAudience('fixture:marker', {}, [owner._id, buyer._id, operator._id]);
    await Promise.all([ownerClient.marker, buyerClient.marker, operatorClient.marker]);
    expect(ownerClient.messages).toEqual(['order:statusUpdated', 'delivery:statusUpdated', 'notification']);
    expect(operatorClient.messages).toEqual(['order:statusUpdated', 'delivery:statusUpdated']);
    expect(buyerClient.messages).toEqual([]);
  });

  it('disconnects an active socket on persisted revocation and accepts a replacement session', async () => {
    const { user } = await seedActiveUser();
    await User.updateOne({ _id: user._id }, { activeSessionId: 'old' });
    const previous = await connect(sign(user, 'old'));
    expect(previous.result).toBe('40');
    const closed = once(previous.ws, 'close', { signal: AbortSignal.timeout(4_000) });
    await User.updateOne({ _id: user._id }, { activeSessionId: 'new' });
    await closed;
    expect((await connect(sign(user, 'old'))).result).toBe('44');
    expect((await connect(sign(user, 'new'))).result).toBe('40');
  });
});
