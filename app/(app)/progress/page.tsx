import { PageHeader } from '@/components/page-header';
import { StatIcon } from '@/components/ui';
import { percent } from '@/lib/format';
import { DEFAULT_RULES, type HistoryMark, type Target } from '@/lib/engine';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

const MARK: Record<HistoryMark, { className: string; label: string }> = {
  done: { className: 'bg-emerald-600', label: 'Done' },
  missed: { className: 'bg-rose-300', label: 'Missed' },
  open: { className: 'bg-white ring-1 ring-emerald-900/20', label: 'Still open' },
  rest: { className: 'bg-sky-200', label: 'Rest' },
  untracked: { className: 'bg-emerald-900/5', label: 'Not tracked' },
  empty: { className: 'bg-emerald-900/10', label: 'No Completion' },
};

const targetLabel = (t: Target) => (t.kind === 'daily' ? 'Daily' : `${t.times}× per week`);

export default async function ProgressPage() {
  const { snapshot } = await currentSnapshot();
  const habits = snapshot.habits.filter((h) => !h.archived);
  return (
    <div className="pb-28">
      <PageHeader title="Progress">
        Consistency over the last {DEFAULT_RULES.consistencyWindowDays} Days: {percent(snapshot.consistency)}
      </PageHeader>
      <ul className="space-y-3 px-4">
        {habits.map((h) => (
          <li key={h.habitId} className="rounded-3xl bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-bold">
                  <StatIcon stat={h.stat} />
                  <span className="truncate">{h.name}</span>
                </div>
                <div className="text-xs text-emerald-900/60">
                  {targetLabel(h.target)} · {h.difficulty}
                </div>
              </div>
              <div className="text-right">
                <div className="font-cozy text-2xl font-semibold leading-none">{percent(h.consistency)}</div>
                <div className="mt-1 text-xs text-emerald-900/60">🔥 Streak {h.streak}</div>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1" aria-label={`Last ${DEFAULT_RULES.consistencyWindowDays} Days`}>
              {h.history.map(({ day, mark }) => (
                <span key={day} title={`${day}: ${MARK[mark].label}`} className={`aspect-square rounded-[4px] ${MARK[mark].className}`} />
              ))}
            </div>
          </li>
        ))}
        {habits.length === 0 && <li className="px-2 text-sm text-emerald-900/60">No Habits yet. Add one in Manage.</li>}
      </ul>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 px-5 text-[11px] text-emerald-900/60">
        {(['done', 'missed', 'open', 'rest', 'empty'] as const).map((m) => (
          <li key={m} className="flex items-center gap-1">
            <span className={`inline-block h-2.5 w-2.5 rounded-[3px] ${MARK[m].className}`} /> {MARK[m].label}
          </li>
        ))}
      </ul>
    </div>
  );
}
