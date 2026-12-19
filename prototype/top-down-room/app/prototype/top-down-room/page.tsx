// PROTOTYPE - throwaway (issue #7).
// Question: does the one top-down bedroom with Morning / Day / Night lighting, the MENU panel and the dark-panel
// HUD and tab bar look right before the real room is rebuilt? One design (the spec already settled the layout),
// a 24-hour time slider in a control bar, fake Habits, in-memory state, no backend.
'use client';
import dynamic from 'next/dynamic';

// Client-only: the starting time comes from the device clock.
const Prototype = dynamic(() => import('./Prototype'), { ssr: false });

export default function Page() {
  return <Prototype />;
}
