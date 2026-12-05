export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="px-5 pb-3 pt-[calc(1.5rem+env(safe-area-inset-top))]">
      <h1 className="font-cozy text-3xl font-semibold">{title}</h1>
      {children && <div className="mt-1 text-sm text-emerald-900/60">{children}</div>}
    </header>
  );
}
