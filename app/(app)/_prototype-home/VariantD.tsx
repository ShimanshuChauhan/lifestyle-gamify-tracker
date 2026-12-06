// PROTOTYPE - throwaway. Variant D, "Weekly boss": one big target. The week's possible Completions are the boss's HP;
// each Habit is an attack card in your hand that deals its XP as damage; broken Commitments heal the boss.
// Past weeks show as a trophy row of bosses beaten or escaped.
'use client';
import { Coins, Heart, Shield, ShieldOff, Swords, Trophy } from 'lucide-react';
import { useState } from 'react';
import { Portrait, STAT_STYLE } from '@/components/ui';
import { addDays, weekStartOf } from '@/lib/engine';
import { hpMood } from '@/lib/format';
import { DIFF_STARS, bossFor, daysLeftInWeek } from './derive';
import type { VariantProps } from './Prototype';

export function VariantD({ s, onHabit, onBreak }: VariantProps) {
  const c = s.character;
  const boss = bossFor(s);
  const [hit, setHit] = useState<{ n: number; key: number } | null>(null);
  const firstDay = s.habits[0]?.history[0]?.day;
  const pastWeeks = [1, 2, 3]
    .map((w) => addDays(weekStartOf(s.today.day), -7 * w))
    .filter((ws) => firstDay && addDays(ws, 6) >= firstDay)
    .map((ws) => bossFor(s, ws))
    .reverse();
  const hpFrac = boss.max ? boss.hp / boss.max : 1;
  const mood = boss.defeated ? 'beaten' : hpFrac < 0.5 ? 'hurt' : 'smug';

  return (
    <div className="min-h-dvh pb-48 text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(90%_60%_at_50%_25%,#5b1a3a_0%,#2a0d22_50%,#12060f_100%)]" />

      {/* Boss arena */}
      <section className="px-4 pt-[calc(1rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <div className="fg text-xs uppercase tracking-widest text-rose-200/70">Weekly boss · {daysLeftInWeek(s.today.day)} days left</div>
          <span className="fg flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-sm">
            <Coins className="h-4 w-4 text-yellow-300" /> {c.coins}
          </span>
        </div>
        <h1 className="fg mt-1 text-center text-4xl text-rose-100 drop-shadow-[0_3px_0_#4c0519]">The Slump</h1>

        <div className="relative mx-auto mt-2 h-44 w-44">
          <div key={hit?.key} className={hit ? 'p-shake' : 'p-float'}>
            <Slump mood={mood} />
          </div>
          {hit && (
            <div key={`d${hit.key}`} className="fg p-dmg pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 text-4xl text-yellow-300 drop-shadow-[0_3px_0_#7c2d12]">
              −{hit.n}
            </div>
          )}
        </div>

        <div className="mx-auto max-w-sm">
          <div className="relative h-6 overflow-hidden rounded-lg border-2 border-black bg-black/60">
            <div
              className="h-full bg-gradient-to-b from-rose-400 to-rose-700 transition-all duration-700"
              style={{ width: `${hpFrac * 100}%` }}
            />
            <div className="absolute inset-x-0 top-0 h-1/2 bg-white/10" />
            <div className="fg absolute inset-0 text-center text-sm leading-5 drop-shadow-[0_1px_0_#000]">
              {boss.defeated ? 'DEFEATED!' : `${boss.hp} / ${boss.max}`}
            </div>
          </div>
          <div className="mt-1 text-center text-[11px] text-rose-100/60">
            {boss.defeated ? 'Beaten for this week. Keep hitting for Coins.' : `Get it below ${Math.round(boss.max * 0.2)} by Sunday to win the week.`}
          </div>
        </div>
      </section>

      {/* You */}
      <section className="mx-4 mt-5 flex items-center gap-3 rounded-2xl bg-black/35 p-2.5 ring-1 ring-white/10">
        <Portrait size={44} exhausted={c.exhausted} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between">
            <span className="fg">Level {c.level}</span>
            <span className="text-[11px] text-white/50">
              {c.progress.xpIntoLevel}/{c.progress.xpForNextLevel} XP
            </span>
          </div>
          <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${(c.progress.xpIntoLevel / c.progress.xpForNextLevel) * 100}%` }} />
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-rose-200">
            <Heart className="h-3 w-3 fill-rose-400 text-rose-400" /> {c.hp} · {hpMood(c.hp, c.exhausted)}
          </div>
        </div>
      </section>

      {/* Hand of attack cards */}
      <section className="mt-5">
        <div className="fg mb-2 flex items-center gap-1.5 px-4 text-lg">
          <Swords className="h-5 w-5 text-amber-300" /> Today&apos;s attacks
        </div>
        <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-4 pt-1 [scrollbar-width:none]">
          {s.today.habits.map((h) => {
            const style = STAT_STYLE[h.stat];
            const Icon = style.icon;
            return (
              <button
                key={h.habitId}
                onClick={(e) => {
                  if (!h.completed) setHit({ n: h.xp, key: Date.now() });
                  onHabit(h.habitId, e.currentTarget);
                }}
                aria-pressed={h.completed}
                className={`relative flex h-48 w-32 shrink-0 snap-start flex-col rounded-2xl border-[3px] p-2 text-left transition ${
                  h.completed ? 'translate-y-2 scale-95 border-white/10 bg-zinc-800 opacity-60' : 'border-amber-300 shadow-[0_6px_0_#78350f,0_0_24px_rgba(251,191,36,.25)] active:translate-y-1'
                }`}
                style={h.completed ? undefined : { background: `linear-gradient(170deg, ${style.hex}, #1c0a16 75%)` }}
              >
                <div className="flex items-center justify-between">
                  <span className="flex">
                    {Array.from({ length: DIFF_STARS[h.difficulty] }).map((_, i) => (
                      <span key={i} className="mr-0.5 h-2 w-2 rotate-45 bg-amber-300" />
                    ))}
                  </span>
                  <span className="fg rounded bg-black/40 px-1 text-xs">{h.stat.slice(0, 3).toUpperCase()}</span>
                </div>
                <div className="grid flex-1 place-items-center">
                  <Icon className="h-12 w-12 text-white drop-shadow-[0_3px_0_rgba(0,0,0,.4)]" />
                </div>
                <div className="fg text-[15px] leading-tight">{h.name}</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="fg text-xl text-amber-300">{h.xp}</span>
                  <span className="text-[10px] text-white/70">{h.completed ? 'Used · tap undo' : h.week ? `${h.week.done}/${h.week.times} wk` : 'dmg'}</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Shields */}
      {s.today.commitments.length > 0 && (
        <section className="px-4">
          <div className="fg mb-2 text-lg">Shields</div>
          <div className="flex flex-wrap gap-2">
            {s.today.commitments.map((v) => (
              <ShieldChip key={v.commitmentId} name={v.name} broken={v.broken} onToggle={() => onBreak(v.commitmentId)} />
            ))}
          </div>
        </section>
      )}

      {/* Trophies */}
      {pastWeeks.length > 0 && (
        <section className="px-4 pt-6">
          <div className="fg mb-2 flex items-center gap-1.5 text-lg">
            <Trophy className="h-5 w-5 text-amber-300" /> Past weeks
          </div>
          <div className="grid grid-cols-3 gap-2">
            {pastWeeks.map((b) => (
              <div key={b.weekStart} className={`rounded-xl p-2 text-center ring-1 ${b.defeated ? 'bg-amber-400/15 ring-amber-300/50' : 'bg-white/5 ring-white/10'}`}>
                <div className={`mx-auto h-12 w-12 ${b.defeated ? '' : 'opacity-40 grayscale'}`}>
                  <Slump mood={b.defeated ? 'beaten' : 'smug'} />
                </div>
                <div className="fg mt-1 text-xs">{b.defeated ? 'Beaten' : 'Escaped'}</div>
                <div className="text-[10px] text-white/50">
                  wk of {b.weekStart.slice(5)} · {b.max ? Math.round((b.damage / b.max) * 100) : 0}%
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ShieldChip({ name, broken, onToggle }: { name: string; broken: boolean; onToggle: () => void }) {
  const [confirm, setConfirm] = useState(false);
  if (confirm)
    return (
      <div className="flex items-center gap-1 rounded-full bg-rose-950 px-2 py-1 text-xs ring-1 ring-rose-500/50">
        Broke it? Boss heals 15.
        <button onClick={() => (onToggle(), setConfirm(false))} className="fg rounded-full bg-rose-600 px-2 py-0.5">
          Yes
        </button>
        <button onClick={() => setConfirm(false)} className="fg rounded-full bg-white/10 px-2 py-0.5">
          No
        </button>
      </div>
    );
  return (
    <button
      onClick={() => (broken ? onToggle() : setConfirm(true))}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs ${broken ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/50' : 'bg-sky-400/15 text-sky-200 ring-1 ring-sky-400/50'}`}
    >
      {broken ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4 fill-sky-400/30" />}
      {name}
      <span className="opacity-60">{broken ? '· broken, undo' : '· up'}</span>
    </button>
  );
}

/** An original blob monster drawn in code. */
function Slump({ mood }: { mood: 'smug' | 'hurt' | 'beaten' }) {
  const body = mood === 'beaten' ? '#6b7280' : '#7c3aed';
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden>
      <ellipse cx="60" cy="110" rx="38" ry="6" fill="#000" opacity="0.35" />
      <path d="M18 100 C10 60 28 18 60 18 C92 18 110 60 102 100 C92 108 80 98 72 106 C64 112 56 112 48 106 C40 98 28 108 18 100Z" fill={body} />
      <path d="M30 40 C40 26 52 24 60 24" stroke="#fff" strokeOpacity=".25" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M34 22 L28 6 L44 18Z M86 22 L92 6 L76 18Z" fill={mood === 'beaten' ? '#4b5563' : '#a78bfa'} />
      {mood === 'beaten' ? (
        <>
          <path d="M38 52 l12 12 M50 52 l-12 12 M70 52 l12 12 M82 52 l-12 12" stroke="#111" strokeWidth="4" strokeLinecap="round" />
          <path d="M44 84 Q60 76 76 84" stroke="#111" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="44" cy="58" rx="10" ry={mood === 'hurt' ? 5 : 11} fill="#fef08a" />
          <ellipse cx="76" cy="58" rx="10" ry={mood === 'hurt' ? 5 : 11} fill="#fef08a" />
          <circle cx="46" cy="60" r="4" fill="#111" />
          <circle cx="74" cy="60" r="4" fill="#111" />
          <path d="M34 44 L52 50 M86 44 L68 50" stroke="#2e1065" strokeWidth="4" strokeLinecap="round" />
          {mood === 'hurt' ? (
            <path d="M46 88 Q60 80 74 88" stroke="#2e1065" strokeWidth="4" fill="none" strokeLinecap="round" />
          ) : (
            <path d="M42 80 Q60 96 78 80 Z" fill="#2e1065" />
          )}
          {mood === 'smug' && <path d="M50 82 l4 6 4 -6 M62 82 l4 6 4 -6" fill="#fff" />}
        </>
      )}
    </svg>
  );
}
