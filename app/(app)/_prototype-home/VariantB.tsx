// PROTOTYPE - throwaway. Variant B, "Skill tree": the Character first. A level ring and a four-Stat radar on top,
// then one branch per Stat with its Habits as skill nodes you tap to charge. Each node's ring is its Consistency.
'use client';
import { Coins, Flame, Shield, ShieldOff, Zap } from 'lucide-react';
import { Portrait, STAT_STYLE } from '@/components/ui';
import { STATS, type Stat } from '@/lib/engine';
import { hpMood, percent } from '@/lib/format';
import { dayStreak } from './derive';
import type { VariantProps } from './Prototype';

export function VariantB({ s, onHabit, onBreak }: VariantProps) {
  const c = s.character;
  const progressById = Object.fromEntries(s.habits.map((h) => [h.habitId, h]));
  const ringPct = c.progress.xpIntoLevel / c.progress.xpForNextLevel;
  const segments = 10;
  const hpSeg = Math.ceil((c.hp / c.hpMax) * segments);

  return (
    <div className="min-h-dvh pb-48 text-white">
      <div className="fixed inset-0 -z-10 bg-[#07131a]">
        <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_18%,rgba(45,212,191,.22),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[.07] [background-image:linear-gradient(#5eead4_1px,transparent_1px),linear-gradient(90deg,#5eead4_1px,transparent_1px)] [background-size:28px_28px]" />
      </div>

      {/* Character core */}
      <section className="px-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
        <div className="flex items-center justify-between text-sm">
          <span className="fg flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 ring-1 ring-white/10">
            <Coins className="h-4 w-4 text-yellow-300" /> {c.coins}
          </span>
          <span className="fg flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 ring-1 ring-white/10">
            <Flame className="h-4 w-4 text-orange-400" /> {dayStreak(s)} day streak
          </span>
        </div>

        <div className="relative mx-auto mt-2 grid h-60 w-60 place-items-center">
          <Radar character={c} />
          <div className="relative grid place-items-center">
            <Ring value={ringPct} size={112} />
            <div className="absolute">
              <Portrait size={84} exhausted={c.exhausted} />
            </div>
            <div className="fg absolute -bottom-3 rounded-full bg-gradient-to-b from-teal-300 to-teal-500 px-3 text-lg leading-7 text-[#042f2e] shadow-[0_0_18px_rgba(45,212,191,.6)]">
              LV {c.level}
            </div>
          </div>
        </div>
        <div className="mt-1 text-center text-xs text-teal-100/60">
          {c.progress.xpForNextLevel - c.progress.xpIntoLevel} XP to Level {c.level + 1}
        </div>

        <div className="mx-auto mt-3 max-w-xs">
          <div className="mb-1 flex justify-between text-[11px] text-white/60">
            <span className="fg text-rose-300">HP {c.hp}</span>
            <span>{hpMood(c.hp, c.exhausted)}</span>
          </div>
          <div className="flex gap-1">
            {Array.from({ length: segments }).map((_, i) => (
              <span
                key={i}
                className={`h-3 flex-1 -skew-x-12 rounded-sm ${i < hpSeg ? (c.exhausted ? 'bg-zinc-500' : 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,.7)]') : 'bg-white/10'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="mt-6 space-y-4 px-4">
        {STATS.map((stat) => {
          const habits = s.today.habits.filter((h) => h.stat === stat);
          const commitments = stat === 'Discipline' ? s.today.commitments : [];
          if (!habits.length && !commitments.length && stat !== 'Discipline') return null;
          const style = STAT_STYLE[stat];
          const Icon = style.icon;
          const lp = c.stats[stat];
          return (
            <div key={stat} className="rounded-2xl bg-white/[.04] p-3 ring-1 ring-white/10" style={{ boxShadow: `inset 3px 0 0 ${style.hex}` }}>
              <div className="flex items-center gap-2">
                <div className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: `${style.hex}26`, boxShadow: `0 0 14px ${style.hex}55` }}>
                  <Icon className="h-5 w-5" style={{ color: style.hex }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between">
                    <span className="fg text-lg">{stat}</span>
                    <span className="fg text-sm" style={{ color: style.hex }}>
                      Lv {lp.level}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(lp.xpIntoLevel / lp.xpForNextLevel) * 100}%`, background: style.hex }} />
                  </div>
                </div>
              </div>

              {/* skill nodes, joined by a branch line */}
              <div className="relative mt-3 flex flex-wrap gap-x-2 gap-y-3 pl-1">
                <div className="absolute left-4 right-4 top-8 h-0.5" style={{ background: `${style.hex}33` }} />
                {habits.map((h) => {
                  const p = progressById[h.habitId];
                  return (
                    <button
                      key={h.habitId}
                      onClick={(e) => onHabit(h.habitId, e.currentTarget)}
                      className="relative flex w-[76px] flex-col items-center gap-1 active:scale-95"
                      aria-pressed={h.completed}
                    >
                      <div className="relative grid h-16 w-16 place-items-center">
                        <Ring value={p?.consistency ?? 0} size={64} color={style.hex} track="rgba(255,255,255,.08)" stroke={4} />
                        <div
                          className={`absolute grid h-12 w-12 place-items-center rounded-full transition ${h.completed ? '' : 'bg-[#0c1f27]'}`}
                          style={
                            h.completed
                              ? { background: `radial-gradient(circle at 35% 30%, #fff8, ${style.hex} 55%)`, boxShadow: `0 0 22px ${style.hex}` }
                              : { boxShadow: `inset 0 0 0 2px ${style.hex}55` }
                          }
                        >
                          {h.completed ? <Zap className="h-6 w-6 fill-white text-white" /> : <Icon className="h-6 w-6" style={{ color: style.hex }} />}
                        </div>
                        {p?.streak ? (
                          <span className="fg absolute -right-1 -top-1 flex items-center rounded-full bg-orange-500 px-1 text-[10px] leading-4">
                            <Flame className="h-2.5 w-2.5" />
                            {p.streak}
                          </span>
                        ) : null}
                      </div>
                      <span className={`line-clamp-2 text-center text-[11px] leading-tight ${h.completed ? 'text-white' : 'text-white/70'}`}>{h.name}</span>
                      <span className="fg text-[10px] text-white/45">
                        {h.week ? `${h.week.done}/${h.week.times} wk · ` : ''}
                        {percent(p?.consistency ?? null)}
                      </span>
                    </button>
                  );
                })}
                {commitments.map((v) => (
                  <button key={v.commitmentId} onClick={() => onBreak(v.commitmentId)} className="relative flex w-[76px] flex-col items-center gap-1 active:scale-95" aria-pressed={v.broken}>
                    <div
                      className={`grid h-16 w-16 place-items-center rounded-2xl ${v.broken ? 'bg-rose-500/15 ring-2 ring-rose-500/60' : 'bg-sky-400/15 ring-2 ring-sky-400/60'}`}
                      style={v.broken ? undefined : { boxShadow: '0 0 18px rgba(56,189,248,.35)' }}
                    >
                      {v.broken ? <ShieldOff className="h-7 w-7 text-rose-400" /> : <Shield className="h-7 w-7 fill-sky-400/30 text-sky-300" />}
                    </div>
                    <span className="line-clamp-2 text-center text-[11px] leading-tight text-white/70">{v.name}</span>
                    <span className="fg text-[10px] text-white/45">{v.broken ? 'Broken · tap undo' : 'Holding · tap if broken'}</span>
                  </button>
                ))}
                {!habits.length && !commitments.length && <span className="text-xs text-white/40">No skills yet. Kept Commitments train Discipline.</span>}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Ring({ value, size, color = '#2dd4bf', track = 'rgba(45,212,191,.15)', stroke = 7 }: { value: number; size: number; color?: string; track?: string; stroke?: number }) {
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - Math.max(0, Math.min(1, value)))}
        style={{ transition: 'stroke-dashoffset .6s cubic-bezier(.2,.9,.3,1)', filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
}

/** A four-axis stat diamond behind the portrait; each axis reaches out by that Stat's level. */
function Radar({ character }: { character: VariantProps['s']['character'] }) {
  const size = 240;
  const mid = size / 2;
  const R = 108;
  const order: Stat[] = ['Strength', 'Vitality', 'Discipline', 'Mind']; // top, right, bottom, left
  const angles = [-90, 0, 90, 180].map((d) => (d * Math.PI) / 180);
  const maxLevel = Math.max(5, ...order.map((st) => character.stats[st].level + character.stats[st].xpIntoLevel / character.stats[st].xpForNextLevel));
  const pt = (i: number, f: number) => `${mid + Math.cos(angles[i]) * R * f},${mid + Math.sin(angles[i]) * R * f}`;
  const value = (st: Stat) => {
    const lp = character.stats[st];
    return 0.18 + 0.82 * ((lp.level - 1 + lp.xpIntoLevel / lp.xpForNextLevel) / maxLevel);
  };
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 h-full w-full" aria-hidden>
      {[0.33, 0.66, 1].map((f) => (
        <polygon key={f} points={order.map((_, i) => pt(i, f)).join(' ')} fill="none" stroke="rgba(94,234,212,.15)" />
      ))}
      <polygon
        points={order.map((st, i) => pt(i, value(st))).join(' ')}
        fill="rgba(45,212,191,.18)"
        stroke="#2dd4bf"
        strokeWidth="2"
        style={{ transition: 'all .6s' }}
      />
      {order.map((st, i) => {
        const [x, y] = pt(i, 1.0).split(',').map(Number);
        const anchor = i === 1 ? 'end' : i === 3 ? 'start' : 'middle';
        const dy = i === 0 ? 12 : i === 2 ? -4 : 4;
        return (
          <text key={st} x={x} y={y + dy} textAnchor={anchor} className="fg" fontSize="11" fill={STAT_STYLE[st].hex}>
            {st.slice(0, 3).toUpperCase()} {character.stats[st].level}
          </text>
        );
      })}
    </svg>
  );
}
