import { Journey } from '@/components/journey';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

export default async function TodayPage() {
  const { snapshot } = await currentSnapshot();
  return <Journey initial={snapshot} key={`${snapshot.today.day}`} />;
}
