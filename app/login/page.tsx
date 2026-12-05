import { LoginForm } from './login-form';

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <div className="text-5xl">🌱</div>
      <h1 className="font-cozy mt-3 text-4xl font-semibold">Your garden</h1>
      <p className="mb-6 mt-2 text-sm text-emerald-900/70">Sign in once on this device and it stays signed in.</p>
      <LoginForm />
    </main>
  );
}
