import { Room } from '@/components/room/room';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { owner, snapshot } = await currentSnapshot();
  return <Room initial={snapshot} timezone={owner.timezone} key={`${snapshot.today.day}`} />;
}
