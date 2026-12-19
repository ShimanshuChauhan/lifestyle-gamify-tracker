'use client';
// The Menu (GLOSSARY.md): a game-style panel opened from the HUD on the home screen, in the dark panel style
// (components/panel.tsx). TIME picks which Time of Day the room shows (Auto follows the clock), CHARACTER opens the
// Character sheet and LOG YESTERDAY switches to yesterday.
import { useEffect, useRef } from 'react';
import type { TimeOfDay } from '@/lib/engine';
import { Arrow } from './panel';

export type TimeChoice = TimeOfDay | 'auto';

const TIMES: [TimeChoice, string][] = [
  ['auto', 'Auto'],
  ['morning', 'Morning'],
  ['day', 'Day'],
  ['night', 'Night'],
];

const MUTED = 'text-[#9a98b0]';
const LABEL = 'text-[10px] leading-none tracking-widest text-[#f08a2c]';

/** A card in the Menu: a panel whose border turns orange, with the arrow beside it, while focus is inside. */
function Card({ padded = true, children }: { padded?: boolean; children: React.ReactNode }) {
  return (
    <div className={`ui-card relative ${padded ? 'px-3 py-2.5' : ''}`}>
      <Arrow size={14} nudge className="ui-card-cursor absolute -left-5 top-1/2 -translate-y-1/2" />
      {children}
    </div>
  );
}

export function Menu({ time, onTime, onCharacter, onYesterday, onClose }: { time: TimeChoice; onTime: (t: TimeChoice) => void; onCharacter: () => void; onYesterday: () => void; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // On open: focus the current TIME choice, close on Escape, and hand focus back to the MENU button on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panel.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, []);

  /** Arrow keys move between the TIME choices, as in a radio group. */
  const onTimeKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = TIMES.findIndex(([t]) => t === time);
    const [next] = TIMES[(i + step + TIMES.length) % TIMES.length];
    onTime(next);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>(`[data-time="${next}"]`)?.focus());
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b0d22]/75 p-6" onClick={onClose}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="font-pixel anim-bounce-in flex w-full max-w-xs flex-col gap-4 pl-4 text-[#f3ead2]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b-2 border-[#5a5a78] pb-1">
          <p className="text-[14px] tracking-widest">MENU</p>
          <button onClick={onClose} aria-label="Close" className={`text-[11px] ${MUTED}`}>
            CLOSE ✕
          </button>
        </div>

        <Card>
          <p id="menu-time" className={LABEL}>
            TIME
          </p>
          <div role="radiogroup" aria-labelledby="menu-time" className="mt-2 flex flex-col gap-1" onKeyDown={onTimeKey}>
            {TIMES.map(([t, label]) => {
              const on = t === time;
              return (
                <button
                  key={t}
                  role="radio"
                  aria-checked={on}
                  aria-label={label}
                  tabIndex={on ? 0 : -1}
                  data-time={t}
                  onClick={() => onTime(t)}
                  className={`flex items-center gap-1.5 py-0.5 text-left text-[14px] uppercase leading-none outline-none active:translate-y-px ${on ? '' : MUTED}`}
                >
                  <span className="flex w-2.5 justify-center">{on && <Arrow size={11} current />}</span>
                  {label}
                </button>
              );
            })}
          </div>
          <p className={`mt-2 text-[10px] leading-none ${MUTED}`}>{time === 'auto' ? 'Follows the clock' : 'Until the 4am rollover'}</p>
        </Card>

        <Card padded={false}>
          <button onClick={onCharacter} aria-label="Character" className="block w-full px-3 py-2.5 text-left outline-none active:translate-y-px">
            <span className={`block ${LABEL}`}>CHARACTER</span>
            <span className="mt-1.5 block text-[14px] leading-none">Stats and Level</span>
          </button>
        </Card>
        <Card padded={false}>
          <button onClick={onYesterday} aria-label="Log yesterday" className="block w-full px-3 py-2.5 text-left outline-none active:translate-y-px">
            <span className={`block ${LABEL}`}>LOG YESTERDAY</span>
            <span className="mt-1.5 block text-[14px] leading-none">Catch up on yesterday</span>
          </button>
        </Card>
      </div>
    </div>
  );
}
