// PROTOTYPE - throwaway. Round 2, Variant A: "Campfire".
// Progress first, as a scene: a night camp. The fire's size is HP, the camp gains pieces as each Stat levels
// (weights = Strength, herbs = Vitality, lantern + books = Mind, banner = Discipline). Habits are chips;
// tapping one throws embers into the fire. Character sits by the fire; tap them for the Character sheet.
'use client';
import { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { type Game, type Stat } from './game';
import { EMOJI, CozySheet } from './cozy';
import { buzz, chime, fly, hpMood } from './fx';

export const name = 'Campfire';

const STARS = [[24, 34], [70, 18], [128, 52], [168, 22], [214, 44], [262, 16], [296, 84], [352, 120], [100, 96], [40, 130], [190, 98], [372, 30]];

export function VariantA({ game }: { game: Game }) {
  const { d, event } = game;
  const [sheet, setSheet] = useState(false);
  const [showYesterday, setShowYesterday] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);
  const fireRef = useRef<SVGGElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const glowStat = event && event.xp > 0 ? event.stat : null;
  const flareKey = event?.kind === 'complete' ? event.id : 0;
  const lv = (s: Stat) => Math.min(d.statLevels[s].level, 5);
  const fireScale = d.exhausted ? 0.35 : 0.45 + 0.75 * (d.hp / 100);
  const yesterdayOpen = d.habits.filter((h) => !h.done.yesterday);
  const todayLeft = d.habits.filter((h) => !h.done.today).length;

  const tapHabit = (day: 'today' | 'yesterday', id: string) => {
    const wasDone = d.habits.find((h) => h.id === id)!.done[day];
    game.toggleHabit(day, id);
    buzz(wasDone ? 8 : 15);
    if (!wasDone) {
      fly(chipRefs.current[`${day}-${id}`], fireRef.current, '#fbbf24', 7, 9);
      const willLevel = d.level.into + d.habits.find((h) => h.id === id)!.xpValue >= d.level.need;
      chime(willLevel ? 'big' : 'up');
    }
  };

  return (
    <div className="relative min-h-dvh bg-[#221a3d] pb-44 text-amber-50">
      {/* Scene */}
      <div className="relative">
        <svg viewBox="0 0 390 330" className="block w-full">
          <defs>
            <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#120f2e" />
              <stop offset="0.6" stopColor="#2b1f4f" />
              <stop offset="1" stopColor="#5b3358" />
            </linearGradient>
            <radialGradient id="a-glow">
              <stop offset="0" stopColor="#fbbf24" stopOpacity="0.6" />
              <stop offset="0.45" stopColor="#f97316" stopOpacity="0.22" />
              <stop offset="1" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="a-lantern">
              <stop offset="0" stopColor="#fde68a" stopOpacity="0.8" />
              <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="390" height="330" fill="url(#a-sky)" />
          {STARS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1 : 1.6} fill="#fff" className="anim-twinkle" style={{ animationDelay: `${i * 0.37}s` }} />
          ))}
          <circle cx="330" cy="62" r="34" fill="#fde68a" opacity="0.08" />
          <circle cx="330" cy="62" r="15" fill="#fef3c7" />
          <path d="M0 215 C60 178 120 192 180 182 C250 170 310 196 390 178 L390 330 L0 330Z" fill="#2a2148" />
          {[18, 52, 300, 348, 372].map((x, i) => (
            <path key={x} d={`M${x} ${200 - (i % 2) * 8} l14 34 h-28z M${x} ${188 - (i % 2) * 8} l11 26 h-22z`} fill="#1c1535" />
          ))}
          <path d="M0 246 C90 230 300 230 390 246 L390 330 L0 330Z" fill="#3b2b3a" />
          <circle cx="195" cy="268" r={90 + d.hp * 0.5} fill="url(#a-glow)" opacity={d.exhausted ? 0.25 : 0.4 + (d.hp / 100) * 0.6} />

          {/* Tent */}
          <g transform="translate(28 206)">
            <path d="M0 62 L48 0 L96 62Z" fill="#c2733a" />
            <path d="M48 0 L62 62 L34 62Z" fill="#6b3419" />
            <path d="M48 0 L48 -7" stroke="#6b3419" strokeWidth="2" />
          </g>

          {/* Mind: lantern + books */}
          <g key={`mind-${glowStat === 'Mind' ? event?.id : 0}`} className={glowStat === 'Mind' ? 'anim-svgglow' : ''}>
            <path d="M136 268 V206 H148" stroke="#5b4636" strokeWidth="2.5" fill="none" />
            <circle cx="148" cy="219" r={14 + lv('Mind') * 4} fill="url(#a-lantern)" />
            <rect x="143" y="210" width="10" height="14" rx="2" fill="#fde68a" stroke="#5b4636" strokeWidth="1.5" />
            {Array.from({ length: lv('Mind') }).map((_, i) => (
              <rect key={i} x={114 - (i % 2) * 2} y={262 - i * 5} width="18" height="4.5" rx="1" fill={['#8b5cf6', '#a78bfa', '#7c3aed', '#c4b5fd', '#6d28d9'][i]} />
            ))}
          </g>

          {/* Vitality: herb patch */}
          <g key={`vit-${glowStat === 'Vitality' ? event?.id : 0}`} className={glowStat === 'Vitality' ? 'anim-svgglow' : ''}>
            <rect x="60" y="276" width="62" height="10" rx="3" fill="#5b3a22" />
            {Array.from({ length: lv('Vitality') }).map((_, i) => (
              <g key={i} transform={`translate(${68 + i * 11} 276)`} className="anim-sway svg-origin-bottom" style={{ animationDelay: `${i * 0.4}s` }}>
                <path d="M0 0 C-1 -8 0 -14 0 -16" stroke="#34d399" strokeWidth="2" fill="none" />
                <ellipse cx="-4" cy="-9" rx="4" ry="2.2" fill="#10b981" transform="rotate(-30 -4 -9)" />
                <ellipse cx="4" cy="-13" rx="4" ry="2.2" fill="#34d399" transform="rotate(30 4 -13)" />
              </g>
            ))}
          </g>

          {/* Strength: weights rack */}
          <g key={`str-${glowStat === 'Strength' ? event?.id : 0}`} className={glowStat === 'Strength' ? 'anim-svgglow' : ''}>
            <path d="M300 280 V246 M336 280 V246 M296 248 H340" stroke="#6b4a33" strokeWidth="3" />
            {Array.from({ length: lv('Strength') }).map((_, i) => (
              <rect key={i} x="304" y={274 - i * 6} width="28" height="5" rx="2" fill={i % 2 ? '#9ca3af' : '#78716c'} />
            ))}
          </g>

          {/* Discipline: banner */}
          <g key={`dis-${glowStat === 'Discipline' ? event?.id : 0}`} className={glowStat === 'Discipline' ? 'anim-svgglow' : ''}>
            <path d="M362 284 V196" stroke="#6b4a33" strokeWidth="2.5" />
            <path d={`M363 198 h${12 + lv('Discipline') * 2} v${14 + lv('Discipline') * 6} l-${6 + lv('Discipline')} -6 l-${6 + lv('Discipline')} 6z`} fill="#0ea5e9" className="anim-sway svg-origin-bottom" />
          </g>

          {/* Fire */}
          <ellipse cx="195" cy="282" rx="30" ry="6" fill="#2a1d2a" />
          {[168, 180, 195, 210, 222].map((x, i) => (
            <ellipse key={x} cx={x} cy={280 + (i % 2)} rx="7" ry="4.5" fill="#6b6375" />
          ))}
          <rect x="176" y="270" width="40" height="7" rx="3" fill="#7c4a26" transform="rotate(-14 196 273)" />
          <rect x="176" y="270" width="40" height="7" rx="3" fill="#5f3a1f" transform="rotate(14 196 273)" />
          <g ref={fireRef} key={flareKey} className={`svg-origin-bottom ${flareKey ? 'anim-flare' : ''}`}>
            <g className="svg-origin-bottom" style={{ transform: `scale(${fireScale})`, transition: 'transform .6s' }}>
              <g className="anim-flicker svg-origin-bottom">
                <path d="M195 276 C172 268 170 242 185 222 C184 238 193 240 195 227 C198 211 191 199 200 184 C206 206 224 220 221 246 C219 266 208 276 195 276Z" fill="#f97316" />
                <path d="M195 276 C183 271 182 254 190 243 C191 252 197 254 198 245 C200 236 199 229 203 223 C210 239 214 250 210 261 C207 270 201 276 195 276Z" fill="#fde047" />
              </g>
            </g>
          </g>
          {d.exhausted &&
            [0, 1, 2].map((i) => (
              <circle key={i} cx={192 + i * 5} cy={262} r="6" fill="#9ca3af" className="anim-smoke" style={{ animationDelay: `${i * 0.8}s` }} />
            ))}

          {/* Character by the fire */}
          <g onClick={() => setSheet(true)} className="cursor-pointer">
            <rect x="232" y="268" width="44" height="9" rx="4" fill="#5f3a1f" />
            <path d="M240 270 C240 250 247 244 255 244 C263 244 270 250 270 270Z" fill={d.exhausted ? '#4b4a63' : '#3730a3'} />
            <path d="M246 252 C238 258 232 262 228 262" stroke="#3730a3" strokeWidth="6" strokeLinecap="round" />
            <circle cx="255" cy="233" r="10" fill="#f8d7b5" />
            <path d="M245 232 C245 221 265 220 265 232 C261 226 250 226 245 232Z" fill="#3f2a1d" />
            <path d="M245.5 229 H264.5" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
            {d.exhausted ? <path d="M249 235 h4 M257 235 h4" stroke="#3f2a1d" strokeWidth="1.5" /> : <><circle cx="251" cy="235" r="1.2" fill="#3f2a1d" /><circle cx="259" cy="235" r="1.2" fill="#3f2a1d" /></>}
            <circle cx="255" cy="252" r="30" fill="transparent" />
          </g>
        </svg>

        {/* Progress, first thing you see */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between px-5 pt-5">
          <div>
            {d.consistency === null ? (
              <>
                <div className="font-cozy text-4xl font-semibold leading-none">Night one</div>
                <div className="mt-1.5 text-sm text-amber-100/70">Your camp starts here</div>
              </>
            ) : (
              <>
                <div className="font-cozy text-6xl font-semibold leading-none tracking-tight">{Math.round(d.consistency * 100)}%</div>
                <div className="mt-1.5 text-sm text-amber-100/70">kept up over the last 30 days</div>
              </>
            )}
            <div className="mt-3 flex gap-1.5">
              {d.week.map((w) => (
                <span
                  key={w.wd}
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${w.isToday ? 'ring-2 ring-amber-300' : ''}`}
                  style={{
                    background: w.future || w.ratio === null ? 'rgba(255,255,255,0.08)' : `rgba(251,191,36,${0.15 + w.ratio * 0.85})`,
                    color: w.ratio !== null && w.ratio > 0.5 ? '#3b2a12' : 'rgba(255,251,235,0.7)',
                  }}
                >
                  {w.label}
                </span>
              ))}
            </div>
          </div>
          <div className="pointer-events-auto flex flex-col items-end gap-1.5 pt-1">
            <button onClick={() => setSheet(true)} className="font-cozy rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur">
              Level {d.level.level}
            </button>
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur">🪙 {d.coins}</span>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-xs text-amber-100/60">
          {hpMood(d.hp, d.exhausted)}
          {d.exhausted && ' · Coins halved until the fire recovers'}
        </div>
      </div>

      {/* Tonight */}
      <div className="relative -mt-2 rounded-t-[2rem] bg-[#221a3d] px-5 pt-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-cozy text-xl">Tonight</h2>
          <span className="text-sm text-amber-100/60">{todayLeft === 0 ? 'All done. Rest well 🌙' : `${todayLeft} left`}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {d.habits.map((h) => {
            const done = h.done.today;
            return (
              <button
                key={h.id}
                ref={(el) => {
                  chipRefs.current[`today-${h.id}`] = el;
                }}
                onClick={() => tapHabit('today', h.id)}
                className={`flex items-center gap-2 rounded-full py-2.5 pl-3 pr-4 text-[15px] font-semibold transition active:scale-95 ${
                  done ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-[#3b2a12] shadow-[0_0_20px_rgba(251,191,36,0.35)]' : 'bg-white/[0.07] text-amber-50 ring-1 ring-white/10'
                }`}
              >
                <span className="text-lg leading-none">{done ? <Check className="anim-bounce-in h-5 w-5" strokeWidth={3} /> : EMOJI[h.id]}</span>
                {h.name}
                {h.weeklyTimes && <span className={`text-xs ${done ? 'opacity-70' : 'text-amber-100/50'}`}>{h.weekCount}/{h.weeklyTimes}</span>}
              </button>
            );
          })}
        </div>

        {/* Commitments */}
        <div className="mt-5 space-y-2">
          {d.commitments.map((c) => {
            const applies = c.applies.today;
            const broken = c.broken.today;
            if (confirm === c.id)
              return (
                <div key={c.id} className="anim-bounce-in flex items-center gap-3 rounded-2xl bg-rose-500/15 px-4 py-3 text-sm">
                  <span className="flex-1">Broke “{c.name}” today? The fire dims (−15 HP).</span>
                  <button
                    className="rounded-full bg-rose-500 px-3 py-1.5 font-semibold text-white"
                    onClick={() => {
                      game.toggleBroken('today', c.id);
                      setConfirm(null);
                      chime('down');
                      buzz(40);
                    }}
                  >
                    Yes
                  </button>
                  <button className="rounded-full px-3 py-1.5 text-amber-100/70" onClick={() => setConfirm(null)}>
                    No
                  </button>
                </div>
              );
            return (
              <button
                key={c.id}
                disabled={!applies}
                onClick={() => (broken ? game.toggleBroken('today', c.id) : setConfirm(c.id))}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-left text-sm ring-1 ring-white/5"
              >
                <span className="text-lg">{EMOJI[c.id] ?? '🛡️'}</span>
                <span className="flex-1">
                  <span className="font-semibold">{c.name}</span>
                  <span className="block text-xs text-amber-100/50">
                    {!applies ? 'Weekdays only. Off tonight.' : broken ? 'Broken today. Tap to undo.' : 'Kept so far. Tap only if you broke it.'}
                  </span>
                </span>
                {applies && <span className={`text-xs font-semibold ${broken ? 'text-rose-300' : 'text-sky-300'}`}>{broken ? 'broken' : '🛡️ kept'}</span>}
              </button>
            );
          })}
        </div>

        {/* Yesterday, only if something is still open */}
        {yesterdayOpen.length > 0 && (
          <div className="mt-5">
            <button onClick={() => setShowYesterday((s) => !s)} className="text-sm text-amber-100/60 underline decoration-dotted underline-offset-4">
              {showYesterday ? 'Hide last night' : `${yesterdayOpen.length} still open from last night ›`}
            </button>
            {showYesterday && (
              <div className="mt-3 flex flex-wrap gap-2">
                {d.habits.map((h) => (
                  <button
                    key={h.id}
                    ref={(el) => {
                      chipRefs.current[`yesterday-${h.id}`] = el;
                    }}
                    onClick={() => tapHabit('yesterday', h.id)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${h.done.yesterday ? 'bg-amber-300/80 text-[#3b2a12]' : 'bg-white/[0.06] text-amber-50/80 ring-1 ring-white/10'}`}
                  >
                    {h.done.yesterday ? '✓' : EMOJI[h.id]} {h.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {event?.levelUp && (
        <div key={event.id} className="anim-toast pointer-events-none fixed inset-x-0 top-1/3 z-40 flex justify-center">
          <span className="font-cozy rounded-3xl bg-amber-300 px-6 py-3 text-2xl font-semibold text-[#3b2a12] shadow-2xl">Level {event.levelUp}! 🔥</span>
        </div>
      )}
      {sheet && <CozySheet game={game} theme="night" onClose={() => setSheet(false)} />}
    </div>
  );
}
