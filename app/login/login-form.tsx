'use client';
import { useActionState } from 'react';
import { requestSignIn } from './actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(requestSignIn, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm font-semibold">
        Email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="mt-1 w-full rounded-xl border border-emerald-900/15 bg-white px-3 py-2.5 text-base outline-none focus:border-emerald-700"
        />
      </label>
      <button disabled={pending} className="w-full rounded-full bg-emerald-800 px-4 py-2.5 font-semibold text-white disabled:opacity-50">
        {pending ? 'Sending…' : 'Email me a sign-in link'}
      </button>
      {state && (
        <p role="status" className={`text-sm ${state.ok ? 'text-emerald-800' : 'text-rose-600'}`}>
          {state.message}
        </p>
      )}
    </form>
  );
}
