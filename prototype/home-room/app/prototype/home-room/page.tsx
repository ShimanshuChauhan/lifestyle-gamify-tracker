// PROTOTYPE - throwaway.
// Question: does a code-drawn pixel-art room, where tapping an object logs the Habit and the Character
// performs its Action, feel good enough to become the home screen (ADR 0004)?
// Plan: three pixel-art styles of the same screen, switchable via ?variant=A|B|C: 16-bit top-down, 16-bit isometric, 8-bit side view.
// ?data=great|low|exhausted switches the sample data; the yellow bar is prototype chrome, not the design.
'use client';
import dynamic from 'next/dynamic';

const Room = dynamic(() => import('./Room'), { ssr: false });

export default function Page() {
  return <Room />;
}
