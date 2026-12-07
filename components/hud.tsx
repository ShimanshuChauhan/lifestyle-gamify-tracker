'use client';
// The status bar on the home screen: Level, XP to the next Level, HP as hearts with the mood word, and Coins.
// PROTOTYPE - throwaway: dispatches to one of the HUD styles in components/hud-prototype/ by ?hud= (default A, the
// shipping style), with ?hudState= overriding the Character's numbers for judging; the switcher shows outside production.
import { useSearchParams } from 'next/navigation';
import type { Snapshot } from '@/lib/engine';
import { SAMPLE_STATES } from './hud-prototype/shared';
import { HudSwitcher, pickIndex, VARIANTS } from './hud-prototype/switcher';

const DEV = process.env.NODE_ENV !== 'production';

export function Hud({ snapshot, onCharacter }: { snapshot: Snapshot; onCharacter: () => void }) {
  const params = useSearchParams();
  const { Component } = VARIANTS[pickIndex(VARIANTS, params.get('hud'))];
  const state = SAMPLE_STATES[pickIndex(SAMPLE_STATES, DEV ? params.get('hudState') : null)];
  const shown = state.id === 'live' ? snapshot : { ...snapshot, character: state.apply(snapshot.character) };
  return (
    <>
      <Component snapshot={shown} onCharacter={onCharacter} />
      {DEV && <HudSwitcher />}
    </>
  );
}
