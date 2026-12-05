import { handleSchedule } from '@vercel/schedules';
import { sendDueReminders } from '@/lib/reminders';

/** Runs every 15 minutes from a Vercel Schedule (see vercel.json). */
export const POST = handleSchedule(async (metadata) => {
  // After an outage, stale occurrences are delivered too; the per-Day guard keeps it to one push.
  const result = await sendDueReminders();
  console.info(`[reminder] ${metadata.name} ${metadata.executionId}`, result);
});
