// PROTOTYPE - throwaway. Variant switcher host.
'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PrototypeSwitcher } from '@/components/PrototypeSwitcher';
import { PRESETS, type PresetKey, useGame } from './game';
import { VariantA, name as nameA } from './VariantA';
import { VariantB, name as nameB } from './VariantB';
import { VariantC, name as nameC } from './VariantC';

const VARIANTS = { A: VariantA, B: VariantB, C: VariantC };
const NAMES = { A: nameA, B: nameB, C: nameC };

function Host({ variant, data }: { variant: keyof typeof VARIANTS; data: PresetKey }) {
  const game = useGame(data);
  const Variant = VARIANTS[variant];
  return (
    <>
      <div className="mx-auto min-h-dvh max-w-md shadow-2xl">
        <Variant game={game} />
      </div>
      <PrototypeSwitcher
        variants={Object.keys(VARIANTS)}
        names={NAMES}
        current={variant}
        presets={Object.fromEntries(Object.entries(PRESETS).map(([k, p]) => [k, p.label]))}
        currentPreset={data}
        state={{
          variant,
          preset: data,
          logs: game.logs,
          lastEvent: game.event,
          level: game.d.level,
          totalXp: game.d.totalXp,
          hp: game.d.hp,
          exhausted: game.d.exhausted,
          coins: game.d.coins,
          xpByStat: game.d.xp,
          statLevels: Object.fromEntries(Object.entries(game.d.statLevels).map(([k, v]) => [k, `Lv ${v.level} (${v.into}/${v.need})`])),
          days: { today: game.d.days.today.toDateString(), yesterday: game.d.days.yesterday.toDateString() },
        }}
      />
    </>
  );
}

function Inner() {
  const params = useSearchParams();
  const v = (params.get('variant') ?? 'B').toUpperCase();
  const variant = (v in VARIANTS ? v : 'B') as keyof typeof VARIANTS;
  const raw = params.get('data') ?? 'twoweeks';
  const data = (raw in PRESETS ? raw : 'twoweeks') as PresetKey;
  // key by preset so switching data resets the in-memory logs; switching variant keeps them.
  return <Host key={data} variant={variant} data={data} />;
}

export default function Prototype() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
