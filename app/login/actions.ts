'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { consumeMagicLink, sendMagicLink, startSession } from '@/lib/auth';
import { signInOwner } from '@/lib/seed';

export type SignInState = { ok: boolean; message: string } | null;

async function appUrl(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  const h = await headers();
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
}

export async function requestSignIn(_: SignInState, f: FormData): Promise<SignInState> {
  const email = String(f.get('email') ?? '');
  const r = await sendMagicLink(email, await appUrl());
  return r.ok ? { ok: true, message: 'Check your inbox for a sign-in link.' } : { ok: false, message: r.error };
}

export async function completeSignIn(_: SignInState, f: FormData): Promise<SignInState> {
  const email = await consumeMagicLink(String(f.get('token') ?? ''));
  if (!email) return { ok: false, message: 'That link has expired or was already used. Ask for a new one.' };
  const timezone = String(f.get('timezone') || 'UTC');
  const owner = await signInOwner(email, isTimezone(timezone) ? timezone : 'UTC');
  await startSession(owner.id);
  redirect('/');
}

function isTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
