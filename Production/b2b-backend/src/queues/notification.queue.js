import { Queue } from 'bullmq';
import redis from '../config/redis.js';
import { QUEUE_NAMES } from '../constants/queueNames.js';

let queue;

export function enqueueNotification(data) {
  if (process.env.ENABLE_QUEUE !== 'true') return;
  queue ||= new Queue(QUEUE_NAMES.NOTIFICATION, { connection: redis });
  return queue.add('send-notification', data);
}

export async function closeNotificationQueue() {
  await queue?.close();
  queue = undefined;
}
