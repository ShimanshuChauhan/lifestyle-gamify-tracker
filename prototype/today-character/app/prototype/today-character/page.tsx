// PROTOTYPE - throwaway.
// Question: what should the Today and Character screens look like, and how does one-tap logging feel?
// Plan: three structurally different variants on one throwaway route, switchable via ?variant=A|B|C,
// with ?data=fresh|twoweeks|rough presets. Hard-coded starting list from the handoff, in-memory state, no backend.
'use client';
import dynamic from 'next/dynamic';

// Client-only: the 4am Day boundary uses the device clock, so skip SSR to avoid hydration mismatches.
const Prototype = dynamic(() => import('./Prototype'), { ssr: false });

export default function Page() {
  return <Prototype />;
}
