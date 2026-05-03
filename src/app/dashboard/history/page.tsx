import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { ExternalLink, Trash2 } from "lucide-react";
import { DeleteButton } from "@/components/dashboard/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "History — Estate Pro" };

export default async function HistoryPage() {
  const { userId } = auth();
  if (!userId) return null;

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return null;

  const portfolios = await prisma.portfolio.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-5xl">
      <p className="label-mono mb-2">02 / Library</p>
      <h1 className="font-serif text-4xl text-cream-50">Portfolio history</h1>
      <p className="mt-1 text-sm text-cream-300/70">
        {portfolios.length} portfolio{portfolios.length === 1 ? "" : "s"} so far.
      </p>

      <div className="mt-8 space-y-2">
        {portfolios.length === 0 && (
          <div className="surface p-8 text-center">
            <p className="text-cream-300/70">No portfolios yet.</p>
            <Link href="/dashboard" className="btn-gold mt-4 inline-flex">
              Build your first
            </Link>
          </div>
        )}
        {portfolios.map((p) => (
          <div
            key={p.id}
            className="surface flex items-start justify-between gap-4 p-5 surface-hover"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-400/80">
                {p.mode} · {new Date(p.createdAt).toLocaleDateString()}
              </p>
              <h3 className="mt-1 truncate font-serif text-xl text-cream-50">{p.title}</h3>
              <p className="mt-0.5 truncate text-xs text-cream-300/60">{p.address}</p>
              <p className="mt-2 text-xs text-cream-300/50">
                {p.viewCount} view{p.viewCount === 1 ? "" : "s"}
                {p.price ? ` · ${p.price}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/listing/${p.shareToken}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost !py-1.5 !text-xs"
              >
                <ExternalLink size={12} /> Open
              </Link>
              <DeleteButton id={p.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
