import 'server-only';
import { requireOwner } from '@/lib/auth';
import { DEFAULT_RULES, evaluate } from '@/lib/engine';
import { loadRecords, type Owner } from '@/lib/repository';

/** An owner's raw records and the game state the engine works out from them, as of `now`. */
export async function snapshotFor(owner: Owner, now = new Date()) {
  const records = await loadRecords(owner);
  return { records, snapshot: evaluate(records, DEFAULT_RULES, now, owner.timezone) };
}

/** The signed-in owner and their current game state, for server-rendered pages. */
export async function currentSnapshot() {
  const owner = await requireOwner();
  return { owner, ...(await snapshotFor(owner)) };
}
