import { Garden } from '@/components/garden';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

export default async function TodayPage() {
  const { snapshot } = await currentSnapshot();
  return <Garden initial={snapshot} key={`${snapshot.today.day}`} />;
}
