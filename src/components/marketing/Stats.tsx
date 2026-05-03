const stats = [
  { v: "47s", l: "Median photos → PDF" },
  { v: "$0.003", l: "AI cost per portfolio" },
  { v: "6", l: "Specialist agents" },
  { v: "10+", l: "Output formats" },
];

export function Stats() {
  return (
    <section className="border-t border-white/[0.06] py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-12 gap-y-8 px-6 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="border-l border-white/10 pl-5">
            <p className="text-3xl font-medium tracking-tight text-neutral-50 md:text-4xl">{s.v}</p>
            <p className="mt-1.5 text-[13px] text-neutral-500">{s.l}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
