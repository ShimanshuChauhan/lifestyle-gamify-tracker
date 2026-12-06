import { Garden } from '@/components/garden';
import { currentSnapshot } from '@/lib/snapshot';
// PROTOTYPE - throwaway: ?variant=A|B|C|D swaps the Garden for a gamified home variant (dev only).
import { HomePrototype } from './_prototype-home/Prototype';

export const dynamic = 'force-dynamic';

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ variant?: string; data?: string }> }) {
  const { owner, records, snapshot } = await currentSnapshot();
  const { variant, data } = await searchParams;
  if (variant && process.env.NODE_ENV !== 'production') {
    return <HomePrototype real={records} timezone={owner.timezone} variant={variant} data={data ?? 'month'} />;
  }
  return <Garden initial={snapshot} key={`${snapshot.today.day}`} />;
}
