// PROTOTYPE - throwaway. Variant C3, "Worlds": each week is a world of seven stages. This week's world fills the top
// of the screen as one short winding path; today's stage expands right under it to be played. Past weeks are
// collapsed world cards with their star totals and chest, so the long view stays one glance.
'use client';
import { Check, Shield, ShieldOff, Star } from 'lucide-react';
import { STAT_STYLE } from '@/components/ui';
import { weekdayOf } from '@/lib/engine';
import { percent } from '@/lib/format';
import { Chest, DayNode, JourneyHud, WD, todayStars, weeksOf } from './journey';
import type { VariantProps } from './Prototype';

const WORLD_COLORS = ['#22c55e', '#f59e0b', '#38bdf8', '#f43f5e', '#a78bfa', '#14b8a6'];

export function VariantC3({ s, onHabit, onBreak }: VariantProps) {
  const weeks = weeksOf(s);
  const current = weeks.at(-1)!;
  const past = weeks.slice(0, -1).reverse();
  const t = todayStars(s);
  const color = WORLD_COLORS[current.index % WORLD_COLORS.length];
  const open = current.stars >= current.chestAt;

  // seven stages on a fixed S-curve inside the world card (x%, y px)
  const pts = [
    [14, 250],
    [42, 262],
    [72, 232],
    [84, 170],
    [56, 136],
    [24, 104],
    [40, 40],
  ];

  return (
    <div className="min-h-dvh pb-40 text-white">
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#4c1d95]" />
      <JourneyHud s={s} className="bg-[#1e1b4b]/85" />

      {/* This week's world */}
      <section className="px-3 pt-3">
        <div className="relative overflow-hidden rounded-[28px] p-3 shadow-[0_8px_0_rgba(0,0,0,.3)]" style={{ background: `linear-gradient(160deg, ${color}, ${color}88 60%, #1e1b4b)` }}>
          <div className="flex items-start justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-white/80">World {current.index + 1} · This week</div>
              <div className="fg flex items-center gap-1 text-2xl [text-shadow:0_2px_0_rgba(0,0,0,.25)]">
                {current.stars}
                <Star className="h-5 w-5 fill-yellow-300 text-amber-500" />
                <span className="text-base text-white/70">/ {current.maxStars}</span>
              </div>
            </div>
            <Chest stars={current.stars} need={current.chestAt} max={current.maxStars} open={open} size={46} />
          </div>
          <div className="relative h-[300px]">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden>
              <path
                d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}
                stroke="rgba(255,255,255,.45)"
                strokeWidth="14"
                strokeLinejoin="round"
                strokeLinecap="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {current.days.map((d, i) => {
              const [x, y] = pts[i] ?? pts[pts.length - 1];
              return (
                <div key={d.day} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${x}%`, top: y }}>
                  <div className={d.today ? 'p-pulse rounded-full' : ''}>
                    <DayNode d={d} size={d.today ? 60 : 44} />
                  </div>
                  <div className="mt-1 text-[10px] font-bold text-white/85">{d.today ? 'TODAY' : WD[weekdayOf(d.day) - 1]}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Today's stage, expanded */}
      <section className="relative z-10 -mt-3 px-5">
        <div className="rounded-3xl bg-white p-3 text-[#2e1065] shadow-[0_6px_0_#3b0764]">
          <div className="mb-2 flex items-center justify-between">
            <div className="fg text-lg">{t.stars === 3 ? 'Stage clear!' : `Stage ${WD[weekdayOf(s.today.day) - 1]} · ${t.done}/${t.total}`}</div>
            <div className="flex">
              {[1, 2, 3].map((i) => (
                <Star key={i} className={`h-6 w-6 ${i <= t.stars ? 'p-pop fill-yellow-300 text-amber-500' : 'fill-violet-100 text-violet-200'}`} />
              ))}
            </div>
          </div>
          <ul className="divide-y divide-violet-100">
            {s.today.habits.map((h) => {
              const st = STAT_STYLE[h.stat];
              const Icon = st.icon;
              return (
                <li key={h.habitId}>
                  <button onClick={(e) => onHabit(h.habitId, e.currentTarget.querySelector('[data-tick]'))} className="flex w-full items-center gap-3 py-2 text-left" aria-pressed={h.completed}>
                    <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${st.hex}22` }}>
                      <Icon className="h-5 w-5" style={{ color: st.hex }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`fg block truncate ${h.completed ? 'text-violet-300 line-through' : ''}`}>{h.name}</span>
                      <span className="text-[11px] text-violet-400">{h.week ? `${h.week.done}/${h.week.times} this week` : 'Daily'} · +{h.xp} XP</span>
                    </span>
                    <span
                      data-tick
                      className={`grid h-9 w-9 place-items-center rounded-full transition ${h.completed ? 'bg-green-500 text-white shadow-[0_2px_0_#15803d]' : 'bg-violet-50 shadow-[0_4px_0_#ddd6fe] ring-2 ring-violet-200'}`}
                    >
                      {h.completed && <Check className="h-5 w-5" strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {s.today.commitments.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2 border-t border-violet-100 pt-2">
              {s.today.commitments.map((v) => (
                <button key={v.commitmentId} onClick={() => onBreak(v.commitmentId)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${v.broken ? 'bg-rose-100 text-rose-600' : 'bg-sky-100 text-sky-700'}`}>
                  {v.broken ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />} {v.name}
                  <span className="font-normal opacity-60">{v.broken ? '· broken, undo' : '· holding'}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past worlds */}
      <section className="mt-6 space-y-2.5 px-3">
        <div className="fg px-1 text-lg">Past worlds · {percent(s.consistency)} kept over 30 Days</div>
        {past.map((w) => {
          const c = WORLD_COLORS[w.index % WORLD_COLORS.length];
          const opened = w.full && w.stars >= w.chestAt;
          return (
            <div key={w.weekStart} className="flex items-center gap-3 rounded-2xl p-2.5 ring-1 ring-white/10" style={{ background: `linear-gradient(90deg, ${c}55, ${c}11)` }}>
              <div className="fg grid h-12 w-12 shrink-0 place-items-center rounded-xl text-xl shadow-[0_4px_0_rgba(0,0,0,.3)]" style={{ background: c }}>
                {w.index + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between">
                  <span className="fg">Week of {w.weekStart.slice(5)}</span>
                  <span className="fg flex items-center gap-0.5 text-sm">
                    {w.stars}
                    <Star className="h-3.5 w-3.5 fill-yellow-300 text-amber-500" />
                    <span className="text-white/50">/{w.maxStars}</span>
                  </span>
                </div>
                <div className="mt-1 flex gap-1">
                  {w.days.map((d) => (
                    <span key={d.day} className="flex h-5 flex-1 items-center justify-center rounded-md bg-black/25" title={d.day}>
                      {d.rest ? (
                        <span className="text-[9px] text-sky-300">rest</span>
                      ) : (
                        Array.from({ length: d.stars }).map((_, i) => <Star key={i} className="h-2.5 w-2.5 fill-yellow-300 text-transparent" />)
                      )}
                    </span>
                  ))}
                </div>
              </div>
              <Chest stars={w.stars} need={w.chestAt} max={w.maxStars} open={opened} size={34} />
            </div>
          );
        })}
      </section>
    </div>
  );
}
