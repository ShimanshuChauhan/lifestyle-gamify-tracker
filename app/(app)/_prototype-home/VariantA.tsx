// PROTOTYPE - throwaway. Variant A, "Quest log": an RPG HUD on top, today's Habits as quest cards with
// rewards and a CLEARED stamp, Commitments as vows, and each quest's 30-day record folded into its card.
'use client';
import { Check, Coins, Flame, Gift, Heart, Lock, Shield, Star } from 'lucide-react';
import { useState } from 'react';
import { Portrait, STAT_STYLE } from '@/components/ui';
import { hpMood, percent, weekdaysLabel } from '@/lib/format';
import { DIFF_STARS, dayStreak } from './derive';
import type { VariantProps } from './Prototype';

export function VariantA({ s, onHabit, onBreak }: VariantProps) {
  const c = s.character;
  const habits = s.today.habits;
  const cleared = habits.filter((h) => h.completed).length;
  const progressById = Object.fromEntries(s.habits.map((h) => [h.habitId, h]));
  const chestGoal = 0.8;
  const chestFill = Math.min(1, (s.consistency ?? 0) / chestGoal);

  return (
    <div className="min-h-dvh pb-48 text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(120%_70%_at_50%_0%,#2b3566_0%,#141a33_45%,#0a0d1c_100%)]" />

      {/* HUD */}
      <header className="sticky top-0 z-20 border-b-2 border-[#e8b84a]/60 bg-[#10152b]/95 px-4 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top))] shadow-[0_6px_20px_rgba(0,0,0,.45)] backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="rounded-full border-[3px] border-[#e8b84a] shadow-[0_0_0_2px_#5b3d0a,0_0_18px_rgba(232,184,74,.45)]">
              <Portrait size={58} exhausted={c.exhausted} />
            </div>
            <div className="fg absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-md border-2 border-[#5b3d0a] bg-gradient-to-b from-[#ffe08a] to-[#e8a92a] px-1.5 text-[13px] leading-5 text-[#4a2c05] shadow">
              Lv {c.level}
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <HudBar
              icon={<Star className="h-3.5 w-3.5 fill-[#ffe08a] text-[#ffe08a]" />}
              value={c.progress.xpIntoLevel / c.progress.xpForNextLevel}
              from="#ffe08a"
              to="#e8a92a"
              label={`${c.progress.xpIntoLevel} / ${c.progress.xpForNextLevel} XP`}
            />
            <HudBar
              icon={<Heart className="h-3.5 w-3.5 fill-[#ff5a6e] text-[#ff5a6e]" />}
              value={c.hp / c.hpMax}
              from={c.exhausted ? '#6b7280' : '#ff7a8a'}
              to={c.exhausted ? '#374151' : '#d9264a'}
              label={`${c.hp} HP · ${hpMood(c.hp, c.exhausted)}`}
            />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <Pill>
              <Coins className="h-4 w-4 text-[#ffd34d]" /> {c.coins}
            </Pill>
            <Pill>
              <Flame className="h-4 w-4 text-orange-400" /> {dayStreak(s)}
            </Pill>
          </div>
        </div>
      </header>

      {/* Daily quests */}
      <section className="px-4 pt-5">
        <div className="mb-3 flex items-end justify-between">
          <h2 className="fg text-2xl text-[#ffe08a] drop-shadow-[0_2px_0_#5b3d0a]">Daily Quests</h2>
          <div className="fg text-sm text-white/70">
            {cleared}/{habits.length} cleared
          </div>
        </div>
        <ul className="space-y-3">
          {habits.map((h) => {
            const p = progressById[h.habitId];
            const style = STAT_STYLE[h.stat];
            const Icon = style.icon;
            return (
              <li
                key={h.habitId}
                className={`relative overflow-hidden rounded-2xl border-2 p-3 transition ${
                  h.completed ? 'border-emerald-400/50 bg-[#13261f]' : 'border-[#3a4677] bg-gradient-to-b from-[#222b52] to-[#1a2142]'
                } shadow-[inset_0_1px_0_rgba(255,255,255,.08),0_4px_0_rgba(0,0,0,.35)]`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-black/30 shadow-[inset_0_2px_0_rgba(255,255,255,.35),0_3px_0_rgba(0,0,0,.4)]"
                    style={{ background: `linear-gradient(160deg, ${style.hex}, ${style.hex}99)` }}
                  >
                    <Icon className="h-7 w-7 text-white drop-shadow" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`fg truncate text-lg leading-tight ${h.completed ? 'text-white/60' : ''}`}>{h.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/60">
                      <span className="flex">
                        {[1, 2, 3].map((i) => (
                          <Star key={i} className={`h-3 w-3 ${i <= DIFF_STARS[h.difficulty] ? 'fill-[#ffe08a] text-[#ffe08a]' : 'text-white/20'}`} />
                        ))}
                      </span>
                      {h.week ? (
                        <span className="flex items-center gap-0.5">
                          {Array.from({ length: h.week.times }).map((_, i) => (
                            <span key={i} className={`h-2 w-2 rotate-45 ${i < h.week!.done ? 'bg-emerald-400' : 'bg-white/20'}`} />
                          ))}
                          <span className="ml-1">this week</span>
                        </span>
                      ) : (
                        <span>Daily</span>
                      )}
                    </div>
                    <div className="mt-1.5 flex gap-1.5">
                      <Reward>+{h.xp} XP</Reward>
                      <Reward>+{h.coins} 🪙</Reward>
                      {p?.streak ? (
                        <Reward tone="fire">
                          <Flame className="h-3 w-3" /> {p.streak}
                        </Reward>
                      ) : null}
                    </div>
                  </div>
                  <button
                    onClick={(e) => onHabit(h.habitId, e.currentTarget)}
                    className={`fg h-12 w-16 shrink-0 rounded-xl border-2 text-lg transition active:translate-y-1 active:shadow-none ${
                      h.completed
                        ? 'border-emerald-900 bg-emerald-500 text-white shadow-[0_4px_0_#065f46]'
                        : 'p-shine border-[#5b3d0a] bg-gradient-to-b from-[#ffe08a] to-[#e8a92a] text-[#4a2c05] shadow-[0_4px_0_#8a5a10]'
                    }`}
                    aria-pressed={h.completed}
                    aria-label={h.completed ? `Undo ${h.name}` : `Complete ${h.name}`}
                  >
                    {h.completed ? <Check className="mx-auto h-6 w-6" strokeWidth={3} /> : 'GO'}
                  </button>
                </div>
                {/* 30-day record, folded into the card */}
                {p && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex flex-1 gap-[2px]">
                      {p.history.map(({ day, mark }) => (
                        <span
                          key={day}
                          title={`${day}: ${mark}`}
                          className={`h-2 flex-1 rounded-[2px] ${
                            mark === 'done' ? '' : mark === 'missed' ? 'bg-rose-500/45' : mark === 'rest' ? 'bg-sky-400/40' : 'bg-white/10'
                          }`}
                          style={mark === 'done' ? { background: style.hex } : undefined}
                        />
                      ))}
                    </div>
                    <span className="fg w-10 text-right text-sm text-white/80">{percent(p.consistency)}</span>
                  </div>
                )}
                {h.completed && (
                  <div className="p-stamp fg pointer-events-none absolute right-24 top-3 rounded-md border-[3px] border-emerald-400 px-2 text-xl text-emerald-400 opacity-90">
                    CLEARED
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Vows */}
      {s.today.commitments.length > 0 && (
        <section className="px-4 pt-6">
          <h2 className="fg mb-3 text-2xl text-[#9fd3ff] drop-shadow-[0_2px_0_#0b3a5e]">Vows</h2>
          <ul className="space-y-2">
            {s.today.commitments.map((v) => (
              <Vow key={v.commitmentId} name={v.name} when={weekdaysLabel(v.weekdays)} broken={v.broken} onToggle={() => onBreak(v.commitmentId)} />
            ))}
          </ul>
        </section>
      )}

      {/* Chest */}
      <section className="px-4 pt-6">
        <div className="rounded-2xl border-2 border-[#e8b84a]/50 bg-gradient-to-br from-[#3a2a10] to-[#1d1608] p-4 shadow-[0_4px_0_rgba(0,0,0,.4)]">
          <div className="flex items-center gap-3">
            <div className={`grid h-14 w-14 place-items-center rounded-xl ${chestFill >= 1 ? 'p-float bg-[#ffe08a]' : 'bg-black/30'}`}>
              {chestFill >= 1 ? <Gift className="h-8 w-8 text-[#8a5a10]" /> : <Lock className="h-7 w-7 text-[#e8b84a]" />}
            </div>
            <div className="flex-1">
              <div className="fg text-lg text-[#ffe08a]">Consistency Chest</div>
              <div className="text-xs text-white/60">
                {percent(s.consistency)} of your quests kept over 30 Days · opens at {Math.round(chestGoal * 100)}%
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full border border-black/40 bg-black/40">
                <div className="h-full rounded-full bg-gradient-to-r from-[#ffe08a] to-[#e8a92a] transition-all duration-500" style={{ width: `${chestFill * 100}%` }} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function HudBar({ icon, value, from, to, label }: { icon: React.ReactNode; value: number; from: string; to: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {icon}
      <div className="relative h-4 flex-1 overflow-hidden rounded-full border-2 border-black/60 bg-black/50">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: `linear-gradient(${from}, ${to})` }} />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-white/15" />
        <div className="fg absolute inset-0 text-center text-[10px] leading-3 text-white drop-shadow-[0_1px_0_#000]">{label}</div>
      </div>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return <div className="fg flex items-center gap-1 rounded-full border-2 border-black/50 bg-black/40 px-2 py-0.5 text-sm">{children}</div>;
}

function Reward({ children, tone }: { children: React.ReactNode; tone?: 'fire' }) {
  return (
    <span
      className={`fg flex items-center gap-0.5 rounded-md px-1.5 text-[11px] leading-5 ${
        tone === 'fire' ? 'bg-orange-500/20 text-orange-300' : 'bg-[#ffe08a]/15 text-[#ffe08a]'
      }`}
    >
      {children}
    </span>
  );
}

function Vow({ name, when, broken, onToggle }: { name: string; when: string; broken: boolean; onToggle: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${broken ? 'border-rose-500/50 bg-[#2a1218]' : 'border-[#2f5d86] bg-gradient-to-b from-[#173252] to-[#10243c]'}`}
    >
      <div className={`grid h-11 w-11 place-items-center rounded-xl ${broken ? 'bg-rose-500/20' : 'bg-sky-400/20'}`}>
        <Shield className={`h-6 w-6 ${broken ? 'text-rose-400' : 'fill-sky-400/30 text-sky-300'}`} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="fg truncate text-lg leading-tight">{name}</div>
        <div className="text-[11px] text-white/60">
          {when} · {broken ? 'Broken: −15 HP' : 'Holding · +5 XP at day end'}
        </div>
      </div>
      {broken ? (
        <button onClick={onToggle} className="fg rounded-lg bg-white/10 px-3 py-2 text-sm">
          Undo
        </button>
      ) : confirm ? (
        <div className="flex gap-1">
          <button onClick={() => (onToggle(), setConfirm(false))} className="fg rounded-lg bg-rose-600 px-2.5 py-2 text-sm shadow-[0_3px_0_#7f1d1d]">
            Broke it
          </button>
          <button onClick={() => setConfirm(false)} className="fg rounded-lg bg-white/10 px-2.5 py-2 text-sm">
            No
          </button>
        </div>
      ) : (
        <button onClick={() => setConfirm(true)} className="text-xs text-white/50 underline underline-offset-2">
          Broke it?
        </button>
      )}
    </li>
  );
}

