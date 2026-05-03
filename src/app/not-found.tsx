import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink-900 bg-radial-gold p-6 text-center">
      <p className="label-mono mb-3">404</p>
      <h1 className="font-serif text-5xl text-cream-50">Nothing to see here.</h1>
      <p className="mt-3 max-w-md text-cream-300/70">
        The listing you're looking for has been removed, expired, or never existed.
      </p>
      <Link href="/" className="btn-gold mt-6">
        Back to Estate Pro
      </Link>
    </main>
  );
}
