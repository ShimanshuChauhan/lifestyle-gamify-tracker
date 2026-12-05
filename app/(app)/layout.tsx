import { Nav } from '@/components/nav';
import { ServiceWorker } from '@/components/service-worker';
import { requireOwner } from '@/lib/auth';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return (
    <>
      <main className="mx-auto min-h-dvh max-w-md">{children}</main>
      <Nav />
      <ServiceWorker />
    </>
  );
}
