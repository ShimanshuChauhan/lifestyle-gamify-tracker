import Link from 'next/link';
import { BuyButton } from '@/components/buy-button';
import { PageHeader } from '@/components/page-header';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

const when = (iso: string, timezone: string) =>
  new Date(iso).toLocaleString('en-GB', { timeZone: timezone, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default async function ShopPage() {
  const { owner, snapshot } = await currentSnapshot();
  const coins = snapshot.character.coins;
  const rewards = snapshot.rewards.filter((r) => !r.archived);
  return (
    <div className="pb-28">
      <PageHeader title="Shop">
        You have <strong data-testid="coin-balance">🪙 {coins}</strong> to spend. Spending never touches your XP or Level.
      </PageHeader>
      <ul className="space-y-3 px-4">
        {rewards.map((r) => (
          <li key={r.rewardId} className="flex items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm">
            <div className="min-w-0">
              <div className="truncate font-bold">{r.name}</div>
              <div className="text-xs text-emerald-900/60">Bought {r.timesBought}×</div>
            </div>
            <BuyButton rewardId={r.rewardId} price={r.price} affordable={coins >= r.price} />
          </li>
        ))}
        {rewards.length === 0 && (
          <li className="rounded-3xl bg-white p-4 text-sm text-emerald-900/70">
            The shop is empty. <Link className="font-semibold underline" href="/manage#rewards">Add a Reward</Link> you’d like to buy with your Coins.
          </li>
        )}
      </ul>

      <h2 className="font-cozy mt-8 px-5 text-xl font-semibold">Purchases</h2>
      <ul className="mt-2 divide-y divide-emerald-900/10 px-5 text-sm">
        {snapshot.purchases.map((p) => (
          <li key={p.id} className="flex justify-between py-2">
            <span>{p.rewardName}</span>
            <span className="text-emerald-900/60">
              {p.price} 🪙 · {when(p.at, owner.timezone)}
            </span>
          </li>
        ))}
        {snapshot.purchases.length === 0 && <li className="py-2 text-emerald-900/60">Nothing bought yet.</li>}
      </ul>
    </div>
  );
}
