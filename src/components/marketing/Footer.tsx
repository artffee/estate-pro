import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="flex items-center gap-2.5 text-sm font-medium tracking-tight">
              <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-white text-[11px] font-semibold text-black">
                E
              </div>
              <span className="text-neutral-100">Estate Pro</span>
            </Link>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-neutral-500">
              The AI studio for US real estate agents. Built with Claude. Edited by humans.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-8 md:col-span-7">
            <FooterCol
              title="Product"
              links={[
                { href: "#features", label: "Features" },
                { href: "#pipeline", label: "Pipeline" },
                { href: "#showcase", label: "Showcase" },
                { href: "#pricing", label: "Pricing" },
              ]}
            />
            <FooterCol
              title="Company"
              links={[
                { href: "#", label: "About" },
                { href: "#", label: "Manifesto" },
                { href: "#", label: "Careers" },
                { href: "#", label: "Press" },
              ]}
            />
            <FooterCol
              title="Legal"
              links={[
                { href: "#", label: "Terms" },
                { href: "#", label: "Privacy" },
                { href: "#", label: "DPA" },
                { href: "#", label: "Security" },
              ]}
            />
          </div>
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/[0.06] pt-6 text-[12px] text-neutral-600 md:flex-row md:items-center">
          <p>© {new Date().getFullYear()} Estate Pro. All rights reserved.</p>
          <p className="font-mono uppercase tracking-[0.16em]">Built with Claude · Anthropic</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">{title}</p>
      <ul className="mt-3 space-y-2 text-[13px] text-neutral-400">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="transition-colors hover:text-neutral-100">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
