// PROTOTYPE - throwaway. "Real game UI" variants of one home screen that both logs and shows progress,
// on the existing `/` route via ?variant= (no param = the current Garden).
// Round 1 (2026-12-05): A Quest log, B Skill tree, C Journey map, D Weekly boss. C was liked.
// Round 2 (now wired): C plus three takes on the journey map: C2 Climb, C3 Worlds, C4 XP road. Taps change in-memory Records
// that are re-run through the real engine, so nothing is written to the database. ?data= picks the record set.
'use client';
import { Lilita_One } from 'next/font/google';
import { useEffect, useMemo, useRef, useState } from 'react';
import { burst, buzz, chime } from '@/components/fx';
import { PrototypeSwitcher } from '@/components/prototype-switcher';
import { DEFAULT_RULES, dayOf, evaluate, type Records, type Snapshot } from '@/lib/engine';
import { PRESETS, sampleRecords, type Preset } from './sample-data';
import { VariantC } from './VariantC';
import { VariantC2 } from './VariantC2';
import { VariantC3 } from './VariantC3';
import { VariantC4 } from './VariantC4';

const game = Lilita_One({ weight: '400', subsets: ['latin'], variable: '--font-game' });

export interface VariantProps {
  s: Snapshot;
  /** Toggle today's Completion; pass the tapped element for the burst. */
  onHabit: (habitId: string, el?: Element | null) => void;
  onBreak: (commitmentId: string) => void;
}

// Round 1's A, B and D stay in this folder (VariantA/B/D.tsx) but are no longer wired in.
const VARIANTS = { C: VariantC, C2: VariantC2, C3: VariantC3, C4: VariantC4 } as const;
const NAMES: Record<string, string> = { C: 'Journey map (round 1)', C2: 'Climb', C3: 'Worlds', C4: 'XP road' };

export function HomePrototype({ real, timezone, variant, data }: { real: Records; timezone: string; variant: string; data: string }) {
  const key = (variant in VARIANTS ? variant : 'C') as keyof typeof VARIANTS;
  const preset = (data in PRESETS ? data : 'real') as Preset;
  // Client-only: the variants work from `new Date()`, and float maths in SVG paths can differ from the server render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <Inner key={preset} real={real} timezone={timezone} variant={key} preset={preset} />;
}

function Inner({ real, timezone, variant, preset }: { real: Records; timezone: string; variant: keyof typeof VARIANTS; preset: Preset }) {
  const now = useRef(new Date()).current;
  const today = dayOf(now, timezone);
  const [records, setRecords] = useState<Records>(() => (preset === 'real' ? real : sampleRecords(preset, today)));
  const s = useMemo(() => evaluate(records, DEFAULT_RULES, now, timezone), [records, now, timezone]);
  const [levelUp, setLevelUp] = useState<number | null>(null);

  const apply = (next: Records) => {
    const after = evaluate(next, DEFAULT_RULES, now, timezone);
    if (after.character.level > s.character.level) {
      setLevelUp(after.character.level);
      chime('big');
      setTimeout(() => setLevelUp(null), 2200);
    }
    setRecords(next);
  };

  const onHabit: VariantProps['onHabit'] = (habitId, el) => {
    const has = records.completions.some((c) => c.habitId === habitId && c.day === today);
    apply({
      ...records,
      completions: has ? records.completions.filter((c) => !(c.habitId === habitId && c.day === today)) : [...records.completions, { habitId, day: today }],
    });
    buzz();
    if (!has) {
      chime('up');
      burst(el ?? null, '#fde047', 14);
    } else chime('down');
  };
  const onBreak: VariantProps['onBreak'] = (commitmentId) => {
    const has = records.breaks.some((b) => b.commitmentId === commitmentId && b.day === today);
    apply({
      ...records,
      breaks: has ? records.breaks.filter((b) => !(b.commitmentId === commitmentId && b.day === today)) : [...records.breaks, { commitmentId, day: today }],
    });
    chime(has ? 'up' : 'down');
    buzz(has ? 12 : 40);
  };

  const V = VARIANTS[variant];
  return (
    <div className={`${game.variable} relative isolate`}>
      <style>{PROTO_CSS}</style>
      <V s={s} onHabit={onHabit} onBreak={onBreak} />
      {levelUp && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-black/40">
          <div className="fg p-pop text-center text-yellow-300 drop-shadow-[0_4px_0_#92400e]">
            <div className="text-6xl">LEVEL UP!</div>
            <div className="text-3xl text-white">Level {levelUp}</div>
          </div>
        </div>
      )}
      <PrototypeSwitcher
        variants={Object.keys(VARIANTS)}
        names={NAMES}
        current={variant}
        presets={PRESETS}
        currentPreset={preset}
        placement="side"
        state={{ today: s.today, character: s.character, consistency: s.consistency }}
      />
    </div>
  );
}

const PROTO_CSS = `
.fg { font-family: var(--font-game), ui-rounded, system-ui, sans-serif; letter-spacing: .01em; }
@keyframes p-pop { 0% { transform: scale(.4); opacity: 0 } 55% { transform: scale(1.15); opacity: 1 } 100% { transform: scale(1) } }
.p-pop { animation: p-pop .45s cubic-bezier(.3,.7,.4,1.5) both }
@keyframes p-stamp { 0% { transform: scale(2.4) rotate(-14deg); opacity: 0 } 70% { transform: scale(.92) rotate(-12deg); opacity: 1 } 100% { transform: scale(1) rotate(-12deg); opacity: 1 } }
.p-stamp { animation: p-stamp .35s cubic-bezier(.3,.7,.4,1.2) both }
@keyframes p-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(253,224,71,.55) } 50% { box-shadow: 0 0 0 12px rgba(253,224,71,0) } }
.p-pulse { animation: p-pulse 1.8s ease-in-out infinite }
@keyframes p-shine { 0% { transform: translateX(-120%) skewX(-20deg) } 60%,100% { transform: translateX(320%) skewX(-20deg) } }
.p-shine { position: relative; overflow: hidden }
.p-shine::after { content: ''; position: absolute; inset: 0; width: 30%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); animation: p-shine 2.8s ease-in-out infinite }
@keyframes p-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
.p-float { animation: p-float 3s ease-in-out infinite }
@keyframes p-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-8px) rotate(-3deg) } 40% { transform: translateX(7px) rotate(2deg) } 60% { transform: translateX(-5px) } 80% { transform: translateX(3px) } }
.p-shake { animation: p-shake .45s ease-out }
@keyframes p-dmg { 0% { transform: translateY(0) scale(.6); opacity: 0 } 20% { transform: translateY(-6px) scale(1.25); opacity: 1 } 100% { transform: translateY(-50px) scale(1); opacity: 0 } }
.p-dmg { animation: p-dmg 1s ease-out forwards }
`;
