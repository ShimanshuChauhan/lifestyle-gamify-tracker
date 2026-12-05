'use client';
import { useActionState, useEffect, useState } from 'react';
import { completeSignIn } from '@/app/login/actions';

/**
 * Signing in takes a tap, not just opening the link, so email scanners that prefetch links
 * can't use up the one-use token. The browser's timezone seeds the owner's settings.
 */
export function VerifyForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(completeSignIn, null);
  const [timezone, setTimezone] = useState('UTC');
  useEffect(() => setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="timezone" value={timezone} />
      <button disabled={pending} className="w-full rounded-full bg-emerald-800 px-4 py-2.5 font-semibold text-white disabled:opacity-50">
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
      {state && !state.ok && (
        <p role="alert" className="text-sm text-rose-600">
          {state.message} <a className="underline" href="/login">Back to sign-in</a>
        </p>
      )}
    </form>
  );
}
