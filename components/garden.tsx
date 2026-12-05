'use client';
// Today, as a garden (docs/adr/0002-garden-home-screen.md): each Habit is a plant whose size comes from its Consistency, and
// tapping it records today's Completion. The sky's weather is HP. Each Commitment is a hedge.
import { useRef, useState, useTransition } from 'react';
import { toggleBreak, toggleCompletion, type ActionResult } from '@/app/actions';
import { DEFAULT_RULES, type Day, type DueHabit, type Snapshot } from '@/lib/engine';
import { CharacterSheet } from './character-sheet';
import { burst, buzz, chime, rain } from './fx';
import { hpMood } from '@/lib/format';
import { Gardener, STAT_STYLE, StatIcon } from './ui';

type Mode = 'today' | 'yesterday';

function stageOf(consistency: number | null, done: boolean) {
  const base = consistency === null ? 0 : consistency < 0.3 ? 1 : consistency < 0.55 ? 2 : consistency < 0.75 ? 3 : 4;
  return Math.min(done ? Math.max(base, 1) + (base >= 3 ? 0 : 1) : base, 4);
}

function Plant({ stage, done, color }: { stage: number; done: boolean; color: string }) {
  const height = [0, 24, 42, 58, 68][stage];
  const top = 104 - height;
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full overflow-visible" aria-hidden>
      <ellipse cx="50" cy="107" rx="34" ry="9" fill={done ? '#5b3a22' : '#9a6b45'} />
      {done && <ellipse cx="50" cy="106" rx="24" ry="5" fill="#3f2716" opacity="0.5" />}
      <g className="svg-origin-bottom" style={{ transform: done ? 'none' : 'rotate(-5deg)', transition: 'transform .5s', opacity: done ? 1 : 0.9 }}>
        {stage === 0 && (
          <>
            <ellipse cx="50" cy="101" rx="6" ry="4" fill="#a16207" />
            <path d="M50 98 q2 -5 5 -5" stroke="#65a30d" strokeWidth="2" fill="none" />
          </>
        )}
        {stage > 0 && <path d={`M50 106 Q46 ${104 - height / 2} 50 ${top}`} stroke="#4d7c0f" strokeWidth="3.2" fill="none" strokeLinecap="round" />}
        {Array.from({ length: Math.min(stage * 2, 6) }).map((_, i) => {
          const y = 104 - height * (0.28 + 0.2 * Math.floor(i / 2));
          const side = i % 2 ? 1 : -1;
          return (
            <ellipse key={i} cx={50 + side * 9} cy={y} rx="9.5" ry="4.2" fill={i % 3 ? '#65a30d' : '#84cc16'} transform={`rotate(${side * -28} ${50 + side * 9} ${y})`} />
          );
        })}
        {stage === 3 && <circle cx="50" cy={top} r={done ? 8 : 6} fill={color} opacity={done ? 1 : 0.6} />}
        {stage === 4 && (
          <g style={{ opacity: done ? 1 : 0.55 }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              const r = done ? 9 : 6;
              return <circle key={i} cx={50 + Math.cos(a) * r} cy={top + Math.sin(a) * r} r={done ? 7.5 : 5.5} fill={color} />;
            })}
            <circle cx="50" cy={top} r={done ? 5.5 : 4} fill="#fde047" />
          </g>
        )}
      </g>
      {done && (
        <g className="anim-bounce-in">
          <path d="M80 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#fde047" />
          <path d="M18 40 l1.5 3.5 3.5 1.5 -3.5 1.5 -1.5 3.5 -1.5 -3.5 -3.5 -1.5 3.5 -1.5z" fill="#fef08a" />
        </g>
      )}
    </svg>
  );
}

function Sky({ hp, exhausted }: { hp: number; exhausted: boolean }) {
  const mood = exhausted ? 'storm' : hp >= 70 ? 'sun' : hp >= 40 ? 'partly' : 'grey';
  const sky = { sun: ['#7dd3fc', '#e0f2fe'], partly: ['#93c5fd', '#e2e8f0'], grey: ['#94a3b8', '#cbd5e1'], storm: ['#64748b', '#94a3b8'] }[mood];
  return (
    <svg viewBox="0 0 390 230" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="390" height="230" fill="url(#sky)" />
      {(mood === 'sun' || mood === 'partly') && (
        <g>
          <circle cx="320" cy="70" r="46" fill="#fde68a" opacity="0.35" />
          <circle cx="320" cy="70" r="26" fill="#fcd34d" />
        </g>
      )}
      {mood !== 'sun' && (
        <g fill={mood === 'storm' ? '#cbd5e1' : '#fff'} opacity="0.95">
          <ellipse cx="270" cy="86" rx="46" ry="18" />
          <ellipse cx="300" cy="72" rx="30" ry="20" />
          <ellipse cx="90" cy="60" rx="38" ry="14" />
        </g>
      )}
      {mood === 'storm' &&
        [250, 270, 290, 310].map((x, i) => (
          <path key={x} d={`M${x} 108 l-4 12`} stroke="#e2e8f0" strokeWidth="2" className="anim-drizzle" style={{ animationDelay: `${i * 0.3}s` }} />
        ))}
      <path d="M0 200 C80 180 160 196 230 186 C300 176 350 190 390 184 L390 230 L0 230Z" fill="#86c06c" />
    </svg>
  );
}

function Hedge({ gap }: { gap: boolean }) {
  return (
    <div className="relative flex h-14 items-end overflow-hidden rounded-t-[2rem]" aria-hidden>
      {Array.from({ length: 9 }).map((_, i) => {
        const hole = gap && (i === 4 || i === 5);
        return (
          <span
            key={i}
            className="-ml-2 flex-1 rounded-t-full first:ml-0"
            style={{ background: hole ? '#a16207' : i % 2 ? '#3f7d3a' : '#4d8f45', height: hole ? 14 : 44 + ((i * 7) % 10), transition: 'all .5s' }}
          />
        );
      })}
    </div>
  );
}

const weekdayLabel = (weekdays: number[]) =>
  weekdays.length === 7 ? 'Every day' : weekdays.join(',') === '1,2,3,4,5' ? 'Weekdays' : weekdays.join(',') === '6,7' ? 'Weekends' : 'Some days';

export function Garden({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial);
  const [mode, setMode] = useState<Mode>('today');
  const [sheet, setSheet] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const plantRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const seq = useRef(0);

  const view = mode === 'today' ? snapshot.today : snapshot.yesterday;
  const consistencyOf = (habitId: string) => snapshot.habits.find((h) => h.habitId === habitId)?.consistency ?? null;
  const yesterdayLeft = snapshot.yesterday.habits.filter((h) => !h.completed).length;
  const c = snapshot.character;

  const show = (text: string) => setToast({ id: ++seq.current, text });

  function apply(before: Snapshot, run: () => Promise<ActionResult>, onDone?: (after: Snapshot) => void) {
    setError(null);
    startTransition(async () => {
      const r = await run();
      if (!r.ok) {
        setSnapshot(before);
        setError(r.error);
        return;
      }
      setSnapshot(r.snapshot);
      onDone?.(r.snapshot);
    });
  }

  /** Flips a Habit's Completion in the local snapshot so the tap responds instantly. */
  const optimistic = (day: Day, habitId: string): Snapshot => {
    const flip = (v: Snapshot['today']) =>
      v.day !== day
        ? v
        : { ...v, habits: v.habits.map((h) => (h.habitId === habitId ? { ...h, completed: !h.completed, week: h.week && { ...h.week, done: h.week.done + (h.completed ? -1 : 1) } } : h)) };
    return { ...snapshot, today: flip(snapshot.today), yesterday: flip(snapshot.yesterday) };
  };

  function water(h: DueHabit) {
    const before = snapshot;
    setSnapshot(optimistic(view.day, h.habitId));
    buzz(h.completed ? 8 : 15);
    if (!h.completed) {
      rain(plantRefs.current[h.habitId]);
      setTimeout(() => burst(plantRefs.current[h.habitId], STAT_STYLE[h.stat].hex), 450);
      chime('up');
    }
    apply(
      before,
      () => toggleCompletion(h.habitId, view.day),
      (after) => {
        const xp = after.character.totalXp - before.character.totalXp;
        const coins = after.character.coins - before.character.coins;
        if (after.character.level > before.character.level) {
          chime('big');
          show(`Level ${after.character.level}! 🌸`);
        } else if (xp > 0) {
          show(`+${xp} XP · +${coins} 🪙`);
        }
      },
    );
  }

  function toggleCommitment(commitmentId: string, broken: boolean) {
    setConfirming(null);
    if (!broken) {
      chime('down');
      buzz(40);
    }
    apply(snapshot, () => toggleBreak(commitmentId, view.day));
  }

  return (
    <div className="relative min-h-dvh bg-[var(--grass)] pb-28 text-emerald-950">
      <header className="relative h-[230px]">
        <Sky hp={c.hp} exhausted={c.exhausted} />
        <div className="relative flex items-start justify-between px-5 pt-[calc(1.5rem+env(safe-area-inset-top))]">
          <div>
            {snapshot.consistency === null ? (
              <>
                <div className="font-cozy text-4xl font-semibold leading-none">Freshly planted</div>
                <div className="mt-1.5 text-sm text-emerald-950/70">Water a seed to start your garden</div>
              </>
            ) : (
              <>
                <div className="font-cozy text-6xl font-semibold leading-none tracking-tight">{Math.round(snapshot.consistency * 100)}%</div>
                <div className="mt-1.5 text-sm text-emerald-950/70">of your garden in bloom this month</div>
              </>
            )}
            <div className="mt-2 text-xs font-semibold text-emerald-950/70">
              {hpMood(c.hp, c.exhausted)}
              {c.exhausted ? ` · Coins halved · ${c.hpToRecover} HP to recover` : ''}
            </div>
            <div className="mt-1.5 w-32" title={`${c.hp}/${c.hpMax} HP`}>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/50" role="meter" aria-label="HP" aria-valuemin={0} aria-valuemax={c.hpMax} aria-valuenow={c.hp}>
                <div className="bar-fill h-full rounded-full" style={{ width: `${(c.hp / c.hpMax) * 100}%`, background: c.exhausted ? '#64748b' : '#f43f5e' }} />
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <button onClick={() => setSheet(true)} className="font-cozy rounded-full bg-white/70 px-3 py-1 text-sm shadow-sm backdrop-blur">
              Level {c.level}
            </button>
            <span className="rounded-full bg-white/70 px-3 py-1 text-sm shadow-sm backdrop-blur" aria-label={`${c.coins} Coins`}>
              🪙 {c.coins}
            </span>
          </div>
        </div>
      </header>

      <div className="flex items-center justify-between px-5 pt-1">
        <span className="font-cozy text-lg">{mode === 'today' ? 'Today’s garden' : 'Yesterday’s garden'}</span>
        {mode === 'today' ? (
          yesterdayLeft > 0 && (
            <button onClick={() => setMode('yesterday')} className="rounded-full bg-white/60 px-3 py-1 text-xs font-semibold shadow-sm">
              🪣 {yesterdayLeft} unwatered from yesterday
            </button>
          )
        ) : (
          <button onClick={() => setMode('today')} className="rounded-full bg-emerald-900 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            Back to today
          </button>
        )}
      </div>

      {view.rest && (
        <p className="mx-4 mt-2 rounded-2xl bg-white/60 px-4 py-2 text-sm">🛌 Resting — no penalties on this Day. Anything you do still counts.</p>
      )}

      <div className={`mx-3 mt-2 rounded-[2rem] bg-[var(--bed)] px-2 pb-3 pt-2 shadow-inner ${mode === 'yesterday' ? 'saturate-50' : ''}`}>
        {view.habits.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-emerald-950/70">Nothing left to water on this Day. 🌱</p>
        ) : (
          <div className="grid grid-cols-3 gap-y-1">
            {view.habits.map((h) => (
              <button
                key={h.habitId}
                ref={(el) => {
                  plantRefs.current[h.habitId] = el;
                }}
                onClick={() => water(h)}
                aria-pressed={h.completed}
                aria-label={`${h.name}${h.completed ? ', done' : ''}`}
                className="flex flex-col items-center rounded-2xl pb-1 pt-1 transition active:scale-95"
              >
                <div className="h-[104px] w-[96px]">
                  <Plant stage={stageOf(consistencyOf(h.habitId), h.completed)} done={h.completed} color={STAT_STYLE[h.stat].hex} />
                </div>
                <span
                  className={`-mt-1 flex max-w-full items-center gap-1 rounded-md px-2 py-0.5 text-[12px] font-bold shadow-sm ${h.completed ? 'bg-amber-100 text-amber-900' : 'bg-[var(--wood)] text-[var(--wood-ink)]'}`}
                >
                  <StatIcon stat={h.stat} className="h-3 w-3 shrink-0" />
                  <span className="truncate">{h.name}</span>
                </span>
                {h.week && (
                  <span className="mt-1 flex gap-1" aria-label={`${h.week.done} of ${h.week.times} this week`}>
                    {Array.from({ length: h.week.times }).map((_, k) => (
                      <span key={k} className={`h-1.5 w-1.5 rounded-full ${k < h.week!.done ? 'bg-emerald-900' : 'bg-emerald-900/20'}`} />
                    ))}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative mx-3 mt-4 flex items-end gap-3">
        <div className="flex-1 space-y-3">
          {view.commitments.length === 0 && <p className="px-2 text-sm text-emerald-950/60">No Commitments apply on this Day.</p>}
          {view.commitments.map((cm) => (
            <div key={cm.commitmentId}>
              <Hedge gap={cm.broken} />
              {confirming === cm.commitmentId ? (
                <div className="anim-bounce-in flex items-center gap-2 rounded-b-2xl bg-[#f6ead6] px-3 py-2.5 text-sm text-[var(--wood-ink)]">
                  <span className="flex-1">
                    Broke “{cm.name}”? It costs {DEFAULT_RULES.brokenCommitmentCost} HP when the Day closes.
                  </span>
                  <button className="rounded-full bg-rose-500 px-3 py-1 font-semibold text-white" onClick={() => toggleCommitment(cm.commitmentId, false)}>
                    Yes
                  </button>
                  <button className="px-2 py-1" onClick={() => setConfirming(null)}>
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => (cm.broken ? toggleCommitment(cm.commitmentId, true) : setConfirming(cm.commitmentId))}
                  className="flex w-full items-center gap-2 rounded-b-2xl bg-[var(--wood)] px-3 py-2.5 text-left text-sm text-[var(--wood-ink)]"
                >
                  <span className="flex-1 font-bold">{cm.name}</span>
                  <span className="text-xs">{cm.broken ? 'Broken · tap to undo' : `${weekdayLabel(cm.weekdays)} · tap if broken`}</span>
                </button>
              )}
            </div>
          ))}
        </div>
        <button onClick={() => setSheet(true)} className="mb-1 shrink-0" aria-label="Open Character">
          <Gardener exhausted={c.exhausted} />
        </button>
      </div>

      {error && (
        <div role="alert" className="fixed inset-x-4 bottom-24 z-40 rounded-2xl bg-rose-600 px-4 py-3 text-sm text-white shadow-xl" onClick={() => setError(null)}>
          {error}
        </div>
      )}
      {toast && (
        <div key={toast.id} className="anim-toast pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center" aria-live="polite">
          <span className="font-cozy rounded-3xl bg-white px-6 py-3 text-xl font-semibold text-emerald-900 shadow-2xl">{toast.text}</span>
        </div>
      )}
      {sheet && <CharacterSheet snapshot={snapshot} onClose={() => setSheet(false)} />}
    </div>
  );
}
