'use client';
// PROTOTYPE - throwaway
// Plan: the list of HUD variants and a floating dev-only switcher (← label →, plus a sample-state toggle) that keeps
// the choice in the URL as ?hud= and ?hudState=. Arrow keys ←/→ cycle styles, ↑/↓ cycle sample states.
import { ChevronLeft, ChevronRight, FlaskConical } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { HudCurrent } from './a-current';
import { HudPixelFrame } from './b-pixel-frame';
import { HudPortraitCard } from './c-portrait-card';
import { HudFloating } from './d-floating';
import { HudWoodenSign } from './e-wooden-sign';
import { SAMPLE_STATES, type HudProps } from './shared';

export const VARIANTS: { id: string; name: string; Component: (p: HudProps) => React.ReactNode }[] = [
  { id: 'A', name: 'Current', Component: HudCurrent },
  { id: 'B', name: 'Pixel RPG frame', Component: HudPixelFrame },
  { id: 'C', name: 'Portrait card', Component: HudPortraitCard },
  { id: 'D', name: 'Minimal floating', Component: HudFloating },
  { id: 'E', name: 'Wooden sign', Component: HudWoodenSign },
];

export const pickIndex = <T extends { id: string }>(list: T[], id: string | null) =>
  Math.max(0, list.findIndex((v) => v.id.toLowerCase() === (id ?? '').toLowerCase()));

const typing = (el: Element | null) =>
  !!el && (el.matches('input, textarea, select') || (el instanceof HTMLElement && el.isContentEditable));

export function HudSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const v = pickIndex(VARIANTS, params.get('hud'));
  const s = pickIndex(SAMPLE_STATES, params.get('hudState'));

  const go = (next: { hud?: number; state?: number }) => {
    const q = new URLSearchParams(params.toString());
    const hud = next.hud ?? v;
    const state = next.state ?? s;
    q.set('hud', VARIANTS[(hud + VARIANTS.length) % VARIANTS.length].id);
    const st = SAMPLE_STATES[(state + SAMPLE_STATES.length) % SAMPLE_STATES.length].id;
    if (st === 'live') q.delete('hudState');
    else q.set('hudState', st);
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement)) return;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!step) return;
      e.preventDefault();
      go({ hud: v + step[0], state: s + step[1] });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const btn = 'grid h-9 w-9 place-items-center rounded-full hover:bg-white/15 active:bg-white/25';
  return (
    <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.5rem)] z-40 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/90 p-1 text-white shadow-lg ring-1 ring-white/25">
        <button className={btn} onClick={() => go({ hud: v - 1 })} aria-label="Previous HUD style">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span className="min-w-[9.5rem] whitespace-nowrap text-center text-sm font-bold tabular-nums">
          {VARIANTS[v].id} · {VARIANTS[v].name}
        </span>
        <button className={btn} onClick={() => go({ hud: v + 1 })} aria-label="Next HUD style">
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          className="ml-0.5 flex h-9 items-center gap-1 whitespace-nowrap rounded-full bg-white/15 px-3 text-xs font-bold hover:bg-white/25"
          onClick={() => go({ state: s + 1 })}
          aria-label={`Sample state: ${SAMPLE_STATES[s].label}. Next sample state`}
        >
          <FlaskConical className="h-3.5 w-3.5" aria-hidden />
          {SAMPLE_STATES[s].label}
        </button>
      </div>
    </div>
  );
}
