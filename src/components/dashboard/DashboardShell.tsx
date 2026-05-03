"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Sparkles, Newspaper, History, Settings, Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface User {
  id: string;
  plan: string;
  name: string | null;
  email: string;
}

const nav = [
  { href: "/dashboard", label: "Studio", icon: Sparkles },
  { href: "/dashboard/news", label: "News", icon: Newspaper },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  user,
  children,
}: {
  user: User;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-ink-900">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-gold-400/10 bg-ink-800/40 px-4 py-6 lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gold-400 font-serif text-lg text-ink-900">
            E
          </div>
          <div className="leading-tight">
            <p className="font-serif text-sm text-cream-50">Estate Pro</p>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold-400/70">
              {user.plan} plan
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {nav.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-gold-400/10 text-gold-100"
                    : "text-cream-200 hover:bg-ink-700/50 hover:text-cream-50",
                )}
              >
                <item.icon size={15} strokeWidth={1.5} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-cream-300/70 hover:text-cream-100"
        >
          <Home size={14} /> Public site
        </Link>
      </aside>

      <main className="flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gold-400/10 bg-ink-900/80 px-6 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-400/80">
              Estate Pro · {user.plan}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-cream-300/70 sm:inline">
              {user.name ?? user.email}
            </span>
            <UserButton afterSignOutUrl="/" />
          </div>
        </header>
        <div className="px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
