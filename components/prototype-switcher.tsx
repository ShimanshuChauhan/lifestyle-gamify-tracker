// PROTOTYPE - throwaway. Floating variant switcher; never rendered in production builds.
'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export function PrototypeSwitcher({
  variants,
  names,
  current,
  presets,
  currentPreset,
  state,
  placement = 'bottom',
}: {
  variants: string[];
  names: Record<string, string>;
  current: string;
  presets: Record<string, string>;
  currentPreset: string;
  state: unknown;
  placement?: 'side' | 'bottom';
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [showState, setShowState] = useState(false);

  const go = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => next.set(k, v));
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const step = (dir: 1 | -1) => {
    const i = variants.indexOf(current);
    go({ variant: variants[(i + dir + variants.length) % variants.length] });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (process.env.NODE_ENV === 'production') return null;

  const side = placement === 'side';
  return (
    <>
      {showState && (
        <pre className="fixed inset-x-2 bottom-40 z-[60] max-h-[45vh] overflow-auto rounded-xl bg-black/90 p-3 font-mono text-[10px] leading-snug text-lime-300 shadow-2xl sm:left-auto sm:right-4 sm:w-96">
          {JSON.stringify(state, null, 2)}
        </pre>
      )}
      {!side && (
        <div className="pointer-events-none fixed bottom-[124px] left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-3 py-0.5 font-mono text-[11px] text-yellow-300">
          {current} · {names[current]}
        </div>
      )}
      <div
        className={`fixed z-[60] flex items-center gap-1 border-2 border-yellow-300 bg-black font-mono text-xs text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] ${
          side ? 'right-1 top-1/2 -translate-y-1/2 flex-col rounded-2xl px-1 py-1.5' : 'bottom-[76px] left-1/2 -translate-x-1/2 rounded-full px-1.5 py-1'
        }`}
        title={`${current} · ${names[current]}`}
      >
        <button className="rounded-full px-2 py-1 hover:bg-white/15" onClick={() => step(-1)} aria-label="Previous variant">
          {side ? '↑' : '←'}
        </button>
        {variants.map((v) => (
          <button
            key={v}
            onClick={() => go({ variant: v })}
            className={`h-8 min-w-8 rounded-full px-1 text-sm font-bold ${v === current ? 'bg-yellow-300 text-black' : 'text-white hover:bg-white/15'}`}
            aria-label={`Variant ${v}: ${names[v]}`}
          >
            {v}
          </button>
        ))}
        <button className="rounded-full px-2 py-1 hover:bg-white/15" onClick={() => step(1)} aria-label="Next variant">
          {side ? '↓' : '→'}
        </button>
        <select
          className={`rounded-full bg-white/15 py-1 text-[11px] outline-none ${side ? 'w-9 px-0.5' : 'ml-1 max-w-24 px-2'}`}
          value={currentPreset}
          onChange={(e) => go({ data: e.target.value })}
          aria-label="Data preset"
        >
          {Object.entries(presets).map(([k, label]) => (
            <option key={k} value={k} className="text-black">
              {label}
            </option>
          ))}
        </select>
        <button
          className={`rounded-full px-1.5 py-1 text-[11px] ${showState ? 'bg-lime-400 text-black' : 'hover:bg-white/15'}`}
          onClick={() => setShowState((s) => !s)}
          aria-label="Show state"
        >
          {side ? '{}' : 'state'}
        </button>
      </div>
    </>
  );
}
