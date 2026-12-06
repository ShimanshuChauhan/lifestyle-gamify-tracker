import { VerifyForm } from './verify-form';

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <div className="text-5xl">🗺️</div>
      <h1 className="font-cozy mb-6 mt-3 text-4xl font-semibold">Welcome back</h1>
      {token ? <VerifyForm token={token} /> : <p className="text-sm">This link is missing its token. <a className="underline" href="/login">Ask for a new one.</a></p>}
    </main>
  );
}
