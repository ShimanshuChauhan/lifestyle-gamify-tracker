'use client';
import { useActionState, useState, useTransition } from 'react';
import type { ActionResult, FormState } from '@/app/actions';

export const inputClass = 'w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-700';
export const labelClass = 'block text-xs font-semibold text-emerald-900/70';

/** A form bound to a server action through useActionState, showing its error and resetting on success. */
export function ActionForm({
  action,
  submit,
  children,
  className = '',
}: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submit: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} key={state?.ok ? state.at : 'form'} className={`space-y-3 ${className}`}>
      {children}
      {state && !state.ok && (
        <p role="alert" className="text-sm text-rose-600">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="rounded-full bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
        {pending ? 'Saving…' : submit}
      </button>
    </form>
  );
}

/** A small button that runs a bound server action. */
export function ActionButton({
  action,
  children,
  className = '',
  label,
}: {
  action: () => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  label?: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await action();
            setError(r.ok ? null : r.error);
          })
        }
        className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-40 ${className || 'bg-emerald-900/10'}`}
      >
        {children}
      </button>
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </>
  );
}
