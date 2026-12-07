import { StatusBar } from '@/components/hud';
import { JourneyMap } from '@/components/journey';
import { GLYPH, Glyph, PX } from '@/components/pixel';
import { TodayInView } from '@/components/today-in-view';
import { StatIcon } from '@/components/ui';
import { percent } from '@/lib/format';
import { DEFAULT_RULES, type HistoryMark, type Target } from '@/lib/engine';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

// The heatmap's cells, in the room's palette. Days a Habit wasn't tracked stay visible as faint squares so the
// grid always shows the whole window.
const MARK: Record<HistoryMark, { bg: string; ring?: string; label: string }> = {
  done: { bg: PX.green, label: 'Done' },
  missed: { bg: PX.red, label: 'Missed' },
  open: { bg: PX.cream, ring: PX.ink, label: 'Still open' },
  rest: { bg: PX.sky, label: 'Rest' },
  untracked: { bg: 'rgba(43,34,51,.06)', label: 'Not tracked' },
  empty: { bg: 'rgba(43,34,51,.16)', label: 'No Completion' },
};

const targetLabel = (t: Target) => (t.kind === 'daily' ? 'Daily' : `${t.times}× per week`);

export default async function ProgressPage() {
  const { snapshot } = await currentSnapshot();
  const habits = snapshot.habits.filter((h) => !h.archived);
  return (
    <>
      {/* Fills a wide window beside the phone-width column, like the room; the page is positioned so it paints over it. */}
      <div aria-hidden className="fixed inset-0" style={{ background: PX.bg }} />
      <div className="font-pixel relative min-h-dvh pb-28 text-[#fff4d6]" style={{ background: PX.bg }}>
      <StatusBar snapshot={snapshot} />
      <header className="px-4 pt-4">
        <h1 className="text-3xl leading-none">Progress</h1>
        <p className="mt-1 text-sm text-[#fff4d6]/70">
          {percent(snapshot.consistency)} of Targets met over the last {DEFAULT_RULES.consistencyWindowDays} Days
        </p>
      </header>

      <section className="mt-3 px-4" aria-labelledby="journey-heading">
        <h2 id="journey-heading" className="sr-only">
          Journey
        </h2>
        {/* The map climbs upward with this week on top; it scrolls inside its own frame so the Habits below stay close. */}
        <TodayInView className="max-h-[58dvh] overflow-y-auto overscroll-contain border-[3px] border-[#2b2233] shadow-[4px_4px_0_#1c1520]">
          <JourneyMap snapshot={snapshot} />
        </TodayInView>
      </section>

      <h2 className="mb-2 mt-6 px-4 text-xl">Habits</h2>
      <ul className="space-y-3 px-4">
        {habits.map((h) => (
          <li key={h.habitId} className="border-2 border-[#2b2233] bg-[#fff4d6] p-3 text-[#2b2233] shadow-[4px_4px_0_#1c1520]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-base">
                  <StatIcon stat={h.stat} />
                  <span className="truncate">{h.name}</span>
                </div>
                <div className="text-[11px] text-[#2b2233]/60">
                  {targetLabel(h.target)} · {h.difficulty}
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl leading-none">{percent(h.consistency)}</div>
                <div className="mt-1 flex items-center justify-end gap-1 text-[11px]">
                  <Glyph rows={GLYPH.flame} px={2} /> Streak {h.streak}
                </div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-[3px]" aria-label={`Last ${DEFAULT_RULES.consistencyWindowDays} Days`}>
              {h.history.map(({ day, mark }) => (
                <span
                  key={day}
                  title={`${day}: ${MARK[mark].label}`}
                  className="aspect-square"
                  style={{ background: MARK[mark].bg, boxShadow: MARK[mark].ring ? `inset 0 0 0 1px ${MARK[mark].ring}` : undefined }}
                />
              ))}
            </div>
          </li>
        ))}
        {habits.length === 0 && <li className="text-sm text-[#fff4d6]/70">No Habits yet. Add one in Manage.</li>}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-4 text-[11px] text-[#fff4d6]/70">
        {(['done', 'missed', 'open', 'rest', 'empty'] as const).map((m) => (
          <li key={m} className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5" style={{ background: m === 'empty' ? 'rgba(255,244,214,.25)' : MARK[m].bg }} /> {MARK[m].label}
          </li>
        ))}
      </ul>
      </div>
    </>
  );
}
