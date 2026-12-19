import {
  cancelRest,
  createRest,
  endRest,
  moveHabit,
  saveCommitment,
  saveHabit,
  saveReward,
  saveSettings,
  setCommitmentArchived,
  setHabitArchived,
  setRewardArchived,
  signOut,
} from '@/app/actions';
import { ActionButton, ActionForm, inputClass, labelClass } from '@/components/forms';
import { PageHeader } from '@/components/page-header';
import { PushToggle } from '@/components/push-toggle';
import { StatIcon } from '@/components/ui';
import {
  DEFAULT_HABIT_ACTION,
  DEFAULT_HABIT_TIME,
  DEFAULT_RULES,
  DIFFICULTIES,
  HABIT_ACTIONS,
  HABIT_TIMES,
  STATS,
  type HabitProgress,
  type Weekday,
} from '@/lib/engine';
import { weekdaysLabel } from '@/lib/format';
import { currentSnapshot } from '@/lib/snapshot';

export const dynamic = 'force-dynamic';

const WEEKDAYS: { value: Weekday; label: string }[] = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
];

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-4 mb-4 rounded-3xl bg-white p-4 shadow-sm">
      <h2 className="font-cozy mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function HabitFields({ habit }: { habit?: HabitProgress }) {
  return (
    <>
      {habit && <input type="hidden" name="habitId" value={habit.habitId} />}
      <label className={labelClass}>
        Name
        <input name="name" required defaultValue={habit?.name} className={inputClass} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className={labelClass}>
          Target
          <select name="targetKind" defaultValue={habit?.target.kind ?? 'daily'} className={inputClass}>
            <option value="daily">Daily</option>
            <option value="weekly">N× per week</option>
          </select>
        </label>
        <label className={labelClass}>
          Times per week
          <input name="times" type="number" min={1} max={7} defaultValue={habit?.target.kind === 'weekly' ? habit.target.times : 3} className={inputClass} />
        </label>
        <label className={labelClass}>
          Difficulty
          <select name="difficulty" defaultValue={habit?.difficulty ?? 'Medium'} className={inputClass}>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d} · {DEFAULT_RULES.xpPerDifficulty[d]} XP
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Stat
          <select name="stat" defaultValue={habit?.stat ?? 'Mind'} className={inputClass}>
            {STATS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Action
          <select name="action" defaultValue={habit?.action ?? DEFAULT_HABIT_ACTION} className={inputClass}>
            {HABIT_ACTIONS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Time of Day
          <select name="timeOfDay" defaultValue={habit?.timeOfDay ?? DEFAULT_HABIT_TIME} className={inputClass}>
            {HABIT_TIMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}

function WeekdayFields({ selected }: { selected: Weekday[] }) {
  return (
    <fieldset>
      <legend className={labelClass}>Applies on</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {WEEKDAYS.map((w) => (
          <label key={w.value} className="flex items-center gap-1 rounded-full bg-emerald-900/5 px-2.5 py-1 text-xs">
            <input type="checkbox" name="weekdays" value={w.value} defaultChecked={selected.includes(w.value)} />
            {w.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default async function ManagePage() {
  const { owner, snapshot } = await currentSnapshot();
  const habits = snapshot.habits.filter((h) => !h.archived);
  const commitments = snapshot.commitments.filter((c) => !c.archived);
  const rewards = snapshot.rewards.filter((r) => !r.archived);
  const archivedHabits = snapshot.habits.filter((h) => h.archived);
  const archivedCommitments = snapshot.commitments.filter((c) => c.archived);
  const archivedRewards = snapshot.rewards.filter((r) => r.archived);
  const timezones = Intl.supportedValuesOf('timeZone');

  return (
    <div className="pb-28">
      <PageHeader title="Manage">Edits apply from today onward; past Days keep the settings they had.</PageHeader>

      <Section title="Habits">
        <ul className="space-y-2">
          {habits.map((h, i) => (
            <li key={h.habitId} className="rounded-2xl bg-emerald-900/5 p-3">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-2">
                  <StatIcon stat={h.stat} />
                  <span className="flex-1 truncate font-semibold">{h.name}</span>
                  <span className="text-xs text-emerald-900/60">{h.target.kind === 'daily' ? 'Daily' : `${h.target.times}×/wk`}</span>
                </summary>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <ActionButton action={moveHabit.bind(null, h.habitId, -1)} label={`Move ${h.name} up`}>
                    ↑ Up
                  </ActionButton>
                  <ActionButton action={moveHabit.bind(null, h.habitId, 1)} label={`Move ${h.name} down`}>
                    ↓ Down
                  </ActionButton>
                  <ActionButton action={setHabitArchived.bind(null, h.habitId, true)}>Archive</ActionButton>
                  <span className="text-xs text-emerald-900/50">#{i + 1}</span>
                </div>
                <ActionForm action={saveHabit} submit="Save changes" className="mt-3">
                  <HabitFields habit={h} />
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-emerald-800">+ New Habit</summary>
          <ActionForm action={saveHabit} submit="Add Habit" className="mt-3">
            <HabitFields />
          </ActionForm>
        </details>
      </Section>

      <Section title="Commitments">
        <ul className="space-y-2">
          {commitments.map((c) => (
            <li key={c.commitmentId} className="rounded-2xl bg-emerald-900/5 p-3">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-2">
                  <span className="flex-1 truncate font-semibold">{c.name}</span>
                  <span className="text-xs text-emerald-900/60">
                    {weekdaysLabel(c.weekdays)}
                  </span>
                </summary>
                <div className="mt-3">
                  <ActionButton action={setCommitmentArchived.bind(null, c.commitmentId, true)}>Archive</ActionButton>
                </div>
                <ActionForm action={saveCommitment} submit="Save changes" className="mt-3">
                  <input type="hidden" name="commitmentId" value={c.commitmentId} />
                  <label className={labelClass}>
                    Name
                    <input name="name" required defaultValue={c.name} className={inputClass} />
                  </label>
                  <WeekdayFields selected={c.weekdays} />
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-emerald-800">+ New Commitment</summary>
          <ActionForm action={saveCommitment} submit="Commit" className="mt-3">
            <label className={labelClass}>
              Name
              <input name="name" required className={inputClass} placeholder="No phone in bed" />
            </label>
            <WeekdayFields selected={[1, 2, 3, 4, 5, 6, 7]} />
          </ActionForm>
        </details>
      </Section>

      <Section id="rewards" title="Rewards">
        <ul className="space-y-2">
          {rewards.map((r) => (
            <li key={r.rewardId} className="rounded-2xl bg-emerald-900/5 p-3">
              <details>
                <summary className="flex cursor-pointer list-none items-center gap-2">
                  <span className="flex-1 truncate font-semibold">{r.name}</span>
                  <span className="text-xs text-emerald-900/60">{r.price} 🪙</span>
                </summary>
                <div className="mt-3">
                  <ActionButton action={setRewardArchived.bind(null, r.rewardId, true)}>Archive</ActionButton>
                </div>
                <ActionForm action={saveReward} submit="Save changes" className="mt-3">
                  <input type="hidden" name="rewardId" value={r.rewardId} />
                  <RewardFields name={r.name} price={r.price} />
                </ActionForm>
              </details>
            </li>
          ))}
        </ul>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-emerald-800">+ New Reward</summary>
          <ActionForm action={saveReward} submit="Add to shop" className="mt-3">
            <RewardFields />
          </ActionForm>
        </details>
      </Section>

      <Section title="Rest">
        <p className="mb-3 text-sm text-emerald-900/70">
          For illness or travel: no penalties, Rest Days don’t count towards Consistency, and Streaks pause. Up to{' '}
          {DEFAULT_RULES.restCapPerMonth} Days per month.
        </p>
        <ul className="mb-3 space-y-2 text-sm">
          {snapshot.rest.active && (
            <li className="flex items-center justify-between rounded-2xl bg-sky-100 p-3">
              <span>
                Resting {snapshot.rest.active.start} → {snapshot.rest.active.end}
              </span>
              <ActionButton action={endRest.bind(null, snapshot.rest.active.id)}>End now</ActionButton>
            </li>
          )}
          {snapshot.rest.upcoming.map((r) => (
            <li key={r.id} className="flex items-center justify-between rounded-2xl bg-emerald-900/5 p-3">
              <span>
                {r.start} → {r.end}
              </span>
              <ActionButton action={cancelRest.bind(null, r.id)}>Cancel</ActionButton>
            </li>
          ))}
        </ul>
        <ActionForm action={createRest} submit="Rest these Days">
          <div className="grid grid-cols-2 gap-2">
            <label className={labelClass}>
              From
              <input type="date" name="start" required min={snapshot.yesterday.day} defaultValue={snapshot.today.day} className={inputClass} />
            </label>
            <label className={labelClass}>
              To
              <input type="date" name="end" required min={snapshot.yesterday.day} defaultValue={snapshot.today.day} className={inputClass} />
            </label>
          </div>
        </ActionForm>
      </Section>

      <Section title="Reminder and timezone">
        <ActionForm action={saveSettings} submit="Save settings">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="reminderEnabled" defaultChecked={owner.reminderEnabled} />
            Evening reminder
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className={labelClass}>
              Time
              <input type="time" name="reminderTime" required defaultValue={owner.reminderTime} className={inputClass} />
            </label>
            <label className={labelClass}>
              Timezone
              <input name="timezone" list="timezones" required defaultValue={owner.timezone} className={inputClass} />
              <datalist id="timezones">
                {timezones.map((tz) => (
                  <option key={tz} value={tz} />
                ))}
              </datalist>
            </label>
          </div>
        </ActionForm>
        <div className="mt-4">
          <PushToggle vapidPublicKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY} />
        </div>
      </Section>

      {(archivedHabits.length > 0 || archivedCommitments.length > 0 || archivedRewards.length > 0) && (
        <Section title="Archived">
          <ul className="space-y-2 text-sm">
            {archivedHabits.map((h) => (
              <li key={h.habitId} className="flex items-center justify-between gap-2">
                <span className="truncate">Habit · {h.name}</span>
                <ActionButton action={setHabitArchived.bind(null, h.habitId, false)}>Restore</ActionButton>
              </li>
            ))}
            {archivedCommitments.map((c) => (
              <li key={c.commitmentId} className="flex items-center justify-between gap-2">
                <span className="truncate">Commitment · {c.name}</span>
                <ActionButton action={setCommitmentArchived.bind(null, c.commitmentId, false)}>Restore</ActionButton>
              </li>
            ))}
            {archivedRewards.map((r) => (
              <li key={r.rewardId} className="flex items-center justify-between gap-2">
                <span className="truncate">Reward · {r.name}</span>
                <ActionButton action={setRewardArchived.bind(null, r.rewardId, false)}>Restore</ActionButton>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <form action={signOut} className="px-5 pt-2">
        <button className="text-sm font-semibold text-emerald-900/60 underline">Sign out of this device</button>
      </form>
    </div>
  );
}

function RewardFields({ name, price }: { name?: string; price?: number }) {
  return (
    <div className="grid grid-cols-[1fr_7rem] gap-2">
      <label className={labelClass}>
        Name
        <input name="name" required defaultValue={name} className={inputClass} placeholder="Movie night" />
      </label>
      <label className={labelClass}>
        Price (Coins)
        <input name="price" type="number" min={1} required defaultValue={price ?? 100} className={inputClass} />
      </label>
    </div>
  );
}
