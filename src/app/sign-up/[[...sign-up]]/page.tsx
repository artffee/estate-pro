import { SignUp } from "@clerk/nextjs";

export const metadata = { title: "Get started — Estate Pro" };

export default function Page() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-900 bg-radial-gold p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="label-mono mb-2">Estate Pro</p>
          <h1 className="font-serif text-3xl text-cream-50">Start your studio</h1>
          <p className="mt-1 text-sm text-cream-300/70">
            Free forever — 3 portfolios per month, no credit card.
          </p>
        </div>
        <SignUp />
      </div>
    </main>
  );
}
