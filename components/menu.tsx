'use client';
// The Menu (GLOSSARY.md): a game-style panel opened from the HUD on the home screen. TIME picks which Time of Day the
// room shows (Auto follows the clock), CHARACTER opens the Character sheet and LOG YESTERDAY switches to yesterday.
import { useEffect, useRef } from 'react';
import type { TimeOfDay } from '@/lib/engine';

export type TimeChoice = TimeOfDay | 'auto';

const TIMES: [TimeChoice, string][] = [
  ['auto', 'Auto'],
  ['morning', 'Morning'],
  ['day', 'Day'],
  ['night', 'Night'],
];

const PANEL_STYLE: React.CSSProperties = {
  background: 'linear-gradient(180deg, #2b3a8c 0%, #1a2462 55%, #121a4a 100%)',
  boxShadow: '0 0 0 2px #0b0f2e, inset 0 0 0 2px #e8ecff, inset 0 0 0 3px #0b0f2e',
  borderRadius: 4,
};
const ARROW = '#ff9f43';
const HEADING = 'text-[11px] tracking-widest text-[#ffe066]';
const ROW = 'flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm active:translate-y-px';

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
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-6" onClick={onClose}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label="Menu" className="font-pixel anim-bounce-in w-full max-w-xs p-3 text-white" style={PANEL_STYLE} onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-base tracking-widest">MENU</p>
          <button onClick={onClose} className="border border-[#e8ecff]/60 px-2 text-xs">
            Close
          </button>
        </div>

        <p id="menu-time" className={HEADING}>
          TIME
        </p>
        <div role="radiogroup" aria-labelledby="menu-time" className="mb-2" onKeyDown={onTimeKey}>
          {TIMES.map(([t, label]) => {
            const on = t === time;
            return (
              <button key={t} role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-time={t} onClick={() => onTime(t)} className={ROW}>
                <span aria-hidden className="w-3" style={{ color: ARROW }}>
                  {on ? '▶' : ''}
                </span>
                {label}
              </button>
            );
          })}
        </div>

        <button onClick={onCharacter} className={`${ROW} ${HEADING} text-[11px]`} aria-label="Character">
          <span aria-hidden className="w-3" />
          CHARACTER
        </button>
        <button onClick={onYesterday} className={`${ROW} ${HEADING} text-[11px]`} aria-label="Log yesterday">
          <span aria-hidden className="w-3" />
          LOG YESTERDAY
        </button>
      </div>
    </div>
  );
}
