import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" data-testid="nav-home" className="text-base font-semibold tracking-tight text-slate-900">
          Triage<span className="text-teal-600">AI</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" data-testid="nav-intake" className="text-slate-600 hover:text-slate-900">
            Intake
          </Link>
          <Link href="/history" data-testid="nav-history" className="text-slate-600 hover:text-slate-900">
            History
          </Link>
          <Link href="/settings" data-testid="nav-settings" className="text-slate-600 hover:text-slate-900">
            Settings
          </Link>
        </nav>
      </div>
    </header>
  );
}
