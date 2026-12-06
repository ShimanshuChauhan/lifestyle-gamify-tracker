// PROTOTYPE - throwaway. Variant C4, "XP road": the path is your Level, not the calendar. You walk a winding road
// from this Level's gate to the next Level's castle; every Completion moves your token forward by its XP. Today's
// unticked Habits show as ghost footprints ahead of you, so you see exactly how far today could take you.
'use client';
import { Castle, Flag, Footprints } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Portrait, STAT_STYLE } from '@/components/ui';
import { HabitTray, JourneyHud } from './journey';
import type { VariantProps } from './Prototype';

const H = 640; // road height in px
const pointAt = (t: number) => ({ x: 50 + Math.sin(t * Math.PI * 2.5) * 30, y: H - 30 - t * (H - 90) });

export function VariantC4(p: VariantProps) {
  const { s } = p;
  const c = s.character;
  const need = c.progress.xpForNextLevel;
  const into = c.progress.xpIntoLevel;
  const doneToday = s.today.habits.filter((h) => h.completed);
  const earnedToday = doneToday.reduce((n, h) => n + h.xp, 0);
  const startToday = Math.max(0, into - earnedToday);
  const tokenT = into / need;
  const token = pointAt(tokenT);
  const tokenRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    tokenRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  // ghost steps: today's unticked Habits, laid out ahead of the token
  let acc = into;
  const ghosts = s.today.habits
    .filter((h) => !h.completed)
    .map((h) => {
      acc += h.xp;
      return { h, t: Math.min(acc / need, 1), over: acc >= need };
    });
  const pathD = Array.from({ length: 121 }, (_, i) => {
    const q = pointAt(i / 120);
    return `${i ? 'L' : 'M'}${q.x} ${q.y}`;
  }).join(' ');
  const walkedD = Array.from({ length: 121 }, (_, i) => {
    const q = pointAt((i / 120) * tokenT);
    return `${i ? 'L' : 'M'}${q.x} ${q.y}`;
  }).join(' ');
  const ticks = Array.from({ length: Math.floor(need / 100) }, (_, i) => (i + 1) * 100).filter((x) => x < need);
  const sToday = pointAt(startToday / need);

  return (
    <div className="min-h-dvh pb-[250px] text-white">
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-[#0f172a] via-[#1e3a8a] to-[#065f46]" />
      <div className="fixed inset-0 -z-10 opacity-40 [background-image:radial-gradient(#fff_1px,transparent_1.5px)] [background-size:26px_26px] [mask-image:linear-gradient(#000,transparent_60%)]" />
      <JourneyHud s={s} className="bg-[#0f172a]/85" />

      <div className="px-4 pt-4 text-center">
        <div className="text-[11px] font-bold uppercase tracking-widest text-white/60">The road to Level {c.level + 1}</div>
        <div className="fg text-2xl">
          {need - into} XP to go
          {ghosts.length > 0 && <span className="text-base text-lime-300"> · +{ghosts.reduce((n, g) => n + g.h.xp, 0)} XP still on the table today</span>}
        </div>
      </div>

      <div className="relative mx-auto mt-2 max-w-md" style={{ height: H }}>
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden>
          <path d={pathD} stroke="#0b1220" strokeWidth="30" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" opacity=".55" />
          <path d={pathD} stroke="rgba(255,255,255,.25)" strokeWidth="3" strokeDasharray="10 12" fill="none" vectorEffect="non-scaling-stroke" />
          <path d={walkedD} stroke="#a3e635" strokeWidth="10" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" style={{ filter: 'drop-shadow(0 0 6px #a3e635)' }} />
        </svg>

        {/* next level's castle */}
        <Marker at={pointAt(1)}>
          <div className="flex flex-col items-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 shadow-[0_5px_0_#9a3412,0_0_30px_rgba(251,191,36,.6)]">
              <Castle className="h-9 w-9 text-white" />
            </div>
            <div className="fg mt-1 text-sm text-amber-200">Level {c.level + 1}</div>
          </div>
        </Marker>

        {/* this level's gate */}
        <Marker at={pointAt(0)}>
          <div className="flex flex-col items-center">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 ring-2 ring-white/30">
              <Castle className="h-5 w-5 text-white/70" />
            </div>
            <div className="fg mt-0.5 text-[11px] text-white/60">Level {c.level}</div>
          </div>
        </Marker>

        {/* 100 XP mile stones */}
        {ticks.map((x) => (
          <Marker key={x} at={pointAt(x / need)}>
            <div className={`fg rounded-md px-1 text-[10px] ${x <= into ? 'bg-lime-400 text-lime-950' : 'bg-white/15 text-white/60'}`}>{x}</div>
          </Marker>
        ))}

        {/* where today began */}
        {earnedToday > 0 && (
          <Marker at={sToday}>
            <div className="flex -translate-x-10 items-center gap-1 whitespace-nowrap text-[10px] font-bold text-white/70">
              <Flag className="h-4 w-4 text-sky-300" /> today
            </div>
          </Marker>
        )}

        {/* ghost footprints: one dot per unticked Habit, one label for where today could take you */}
        {ghosts.map(({ h, t }) => (
          <Marker key={h.habitId} at={pointAt(t)}>
            <button
              onClick={(e) => p.onHabit(h.habitId, e.currentTarget)}
              aria-label={`Complete ${h.name}`}
              className="grid h-6 w-6 place-items-center rounded-full border-2 border-dashed"
              style={{ borderColor: STAT_STYLE[h.stat].hex, background: `${STAT_STYLE[h.stat].hex}40` }}
            >
              <Footprints className="h-3 w-3" style={{ color: STAT_STYLE[h.stat].hex }} />
            </button>
          </Marker>
        ))}
        {ghosts.length > 0 && (
          <Marker at={pointAt(ghosts.at(-1)!.t)}>
            <div className="ml-[150px] whitespace-nowrap rounded-full border-2 border-dashed border-lime-300/70 bg-lime-300/15 px-2 py-0.5 text-[11px] font-bold text-lime-200">
              {ghosts.at(-1)!.over ? 'Finish today → Level up!' : `Finish today → ${Math.round(ghosts.at(-1)!.t * need)} XP`}
            </div>
          </Marker>
        )}

        {/* you */}
        <div
          ref={tokenRef}
          className="absolute z-10 -translate-x-1/2 -translate-y-full transition-all duration-700 ease-out"
          style={{ left: `${token.x}%`, top: token.y + 6 }}
        >
          <div className="p-float flex flex-col items-center">
            <div className="rounded-full ring-4 ring-lime-300 shadow-[0_0_24px_rgba(163,230,53,.8)]">
              <Portrait size={50} exhausted={c.exhausted} />
            </div>
            <div className="fg -mt-2 rounded-full bg-lime-300 px-2 text-xs text-lime-950">{into} XP</div>
          </div>
        </div>
      </div>

      {c.level > 1 && (
        <div className="flex flex-wrap justify-center gap-2 px-4 pt-2">
          {Array.from({ length: Math.min(c.level - 1, 8) }, (_, i) => c.level - 1 - i).map((l) => (
            <div key={l} className="fg flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs text-white/70">
              <Castle className="h-3.5 w-3.5 text-amber-300" /> Lv {l} ✓
            </div>
          ))}
        </div>
      )}

      <HabitTray {...p} />
    </div>
  );
}

function Marker({ at, children }: { at: { x: number; y: number }; children: React.ReactNode }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-700" style={{ left: `${at.x}%`, top: at.y }}>
      {children}
    </div>
  );
}
