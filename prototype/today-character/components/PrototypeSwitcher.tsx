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
}: {
  variants: string[];
  names: Record<string, string>;
  current: string;
  presets: Record<string, string>;
  currentPreset: string;
  state: unknown;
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

  return (
    <>
      {showState && (
        <pre className="fixed inset-x-2 bottom-36 z-[60] max-h-[45vh] overflow-auto rounded-xl bg-black/90 p-3 font-mono text-[10px] leading-snug text-lime-300 shadow-2xl sm:left-auto sm:right-4 sm:w-96">
          {JSON.stringify(state, null, 2)}
        </pre>
      )}
      <div className="pointer-events-none fixed bottom-[132px] left-1/2 z-[60] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-3 py-0.5 font-mono text-[11px] text-yellow-300">
        {current} · {names[current]}
      </div>
      <div className="fixed bottom-[84px] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-1 rounded-full border-2 border-yellow-300 bg-black px-1.5 py-1 font-mono text-xs text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)]">
        <button className="rounded-full px-2 py-1 hover:bg-white/15" onClick={() => step(-1)} aria-label="Previous variant">
          ←
        </button>
        {variants.map((v) => (
          <button
            key={v}
            onClick={() => go({ variant: v })}
            className={`h-8 w-8 rounded-full text-sm font-bold ${v === current ? 'bg-yellow-300 text-black' : 'text-white hover:bg-white/15'}`}
            aria-label={`Variant ${v}: ${names[v]}`}
          >
            {v}
          </button>
        ))}
        <button className="rounded-full px-2 py-1 hover:bg-white/15" onClick={() => step(1)} aria-label="Next variant">
          →
        </button>
        <select
          className="ml-1 max-w-24 rounded-full bg-white/15 px-2 py-1 text-[11px] outline-none"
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
          className={`rounded-full px-2 py-1 text-[11px] ${showState ? 'bg-lime-400 text-black' : 'hover:bg-white/15'}`}
          onClick={() => setShowState((s) => !s)}
        >
          state
        </button>
      </div>
    </>
  );
}
