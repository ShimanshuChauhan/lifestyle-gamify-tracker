import { Room } from '@/components/room/room';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { snapshot } = await currentSnapshot();
  return <Room initial={snapshot} key={`${snapshot.today.day}`} />;
}
