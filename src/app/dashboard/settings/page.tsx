import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { PLAN_LIMITS, type PlanId } from "@/lib/types";
import { UpgradePanel } from "@/components/dashboard/UpgradePanel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings — Estate Pro" };

export default async function SettingsPage() {
  const { userId } = auth();
  if (!userId) return null;
  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user) return null;

  const plan = user.plan as PlanId;
  const limits = PLAN_LIMITS[plan];

  return (
    <div className="mx-auto max-w-3xl">
      <p className="label-mono mb-2">04 / Settings</p>
      <h1 className="font-serif text-4xl text-cream-50">Account</h1>
      <p className="mt-1 text-sm text-cream-300/70">
        Plan, billing, and brand defaults.
      </p>

      <div className="mt-8 space-y-6">
        <div className="surface p-6">
          <p className="label-mono mb-3">Profile</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-cream-300/70">Name</dt>
              <dd className="text-cream-100">{user.name ?? "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-cream-300/70">Email</dt>
              <dd className="text-cream-100">{user.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-cream-300/70">Plan</dt>
              <dd>
                <span className="chip">{plan}</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="surface p-6">
          <p className="label-mono mb-3">Plan capabilities</p>
          <ul className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <Row label="Portfolios / month" value={limits.monthlyPortfolios === -1 ? "Unlimited" : `${limits.monthlyPortfolios}`} />
            <Row label="Output formats" value={`${limits.formats}`} />
            <Row label="Templates" value={`${limits.templates}`} />
            <Row label="Vision AI" value={limits.vision ? "Yes" : "No"} />
            <Row label="Zillow lookup" value={limits.zillowLookup ? "Yes" : "No"} />
            <Row label="PDF export" value={limits.pdfExport ? "Yes" : "No"} />
            <Row label="Social export" value={limits.socialExport ? "Yes" : "No"} />
            <Row label="Team seats" value={`${limits.teamSeats}`} />
          </ul>
        </div>

        <UpgradePanel currentPlan={plan} />
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="flex justify-between rounded border border-gold-400/10 bg-ink-900/40 px-3 py-2">
      <span className="text-cream-300/70">{label}</span>
      <span className="text-cream-100">{value}</span>
    </li>
  );
}
