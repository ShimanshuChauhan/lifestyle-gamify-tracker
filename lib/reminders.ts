import 'server-only';
import webpush from 'web-push';
import { DEFAULT_RULES, evaluate, reminderFor } from '@/lib/engine';
import * as repo from '@/lib/repository';

function configurePush(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject) return false;
  webpush.setVapidDetails(subject, publicKey, privateKey);
  return true;
}

/**
 * Sends each owner's evening reminder if it's due. Safe to run repeatedly: the engine allows at
 * most one reminder per Day, and the Day it went out is recorded once a push is delivered.
 */
export async function sendDueReminders(now = new Date()) {
  if (!configurePush()) return { sent: 0, skipped: 'push not configured' };
  let sent = 0;
  for (const owner of await repo.listOwners()) {
    const records = await repo.loadRecords(owner);
    const snapshot = evaluate(records, DEFAULT_RULES, now, owner.timezone);
    const reminder = reminderFor(
      snapshot,
      { enabled: owner.reminderEnabled, time: owner.reminderTime, lastSentDay: owner.reminderLastSentDay },
      now,
      owner.timezone,
    );
    if (!reminder) continue;

    let delivered = false;
    for (const sub of await repo.listPushSubscriptions(owner.id)) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify({ title: reminder.title, body: reminder.body }),
          { TTL: 60 * 60 },
        );
        delivered = true;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) await repo.deletePushSubscription(sub.endpoint);
        else console.error('[reminder] push failed', status);
      }
    }
    if (delivered) {
      await repo.updateOwner(owner.id, { reminderLastSentDay: reminder.day });
      sent++;
    }
  }
  return { sent };
}
