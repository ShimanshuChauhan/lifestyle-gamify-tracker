import 'server-only';
import { requireOwner } from '@/lib/auth';
import { DEFAULT_RULES, evaluate } from '@/lib/engine';
import { loadRecords } from '@/lib/repository';

/** The signed-in owner and their current game state, for server-rendered pages. */
export async function currentSnapshot() {
  const owner = await requireOwner();
  const records = await loadRecords(owner);
  return { owner, records, snapshot: evaluate(records, DEFAULT_RULES, new Date(), owner.timezone) };
}
