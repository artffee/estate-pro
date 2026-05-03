import Link from "next/link";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-900/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5 text-sm font-medium tracking-tight">
          <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-white text-[11px] font-semibold text-black">
            E
          </div>
          <span className="text-neutral-100">Estate Pro</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {[
            { href: "#features", label: "Features" },
            { href: "#pipeline", label: "Pipeline" },
            { href: "#showcase", label: "Showcase" },
            { href: "#pricing", label: "Pricing" },
          ].map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className="text-sm text-neutral-400 transition-colors hover:text-neutral-100"
            >
              {i.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="hidden text-sm text-neutral-400 transition-colors hover:text-neutral-100 sm:block"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-md bg-white px-3.5 py-1.5 text-[13px] font-medium text-black transition-colors hover:bg-neutral-200"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
