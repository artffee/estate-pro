const agents = [
  {
    n: "01",
    name: "Director",
    body: "Parses the brief, validates plan limits, routes the job to specialists.",
  },
  {
    n: "02",
    name: "Analyst",
    body: "Pulls Zillow data, normalizes specs, builds a structured context object.",
  },
  {
    n: "03",
    name: "Vision",
    body: "Sends 4 photos to Claude. Returns style, condition, highlight, room descriptions.",
  },
  {
    n: "04",
    name: "Writer",
    body: "Generates headline, pull quote, description, captions — grounded in what's actually in the photos.",
  },
  {
    n: "05",
    name: "Designer",
    body: "Selects layout for the photo count and mode. Applies template rules.",
  },
  {
    n: "06",
    name: "Publisher",
    body: "Persists to Postgres, uploads to Cloudinary, mints a QR, returns share IDs.",
  },
];

export function Pipeline() {
  return (
    <section id="pipeline" className="border-t border-white/[0.06] py-28">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="label-mono mb-3">Pipeline</p>
            <h2 className="text-4xl font-medium tracking-tight text-neutral-50 md:text-5xl">
              Six specialists, one minute of work.
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-neutral-400">
            Every generation flows through six purpose-built agents in series. Each one degrades
            gracefully — the studio never blocks because a single API is having a bad day.
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((a) => (
            <li key={a.n} className="bg-ink-900 p-7">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] tabular-nums tracking-[0.16em] text-neutral-500">
                  {a.n}
                </span>
                <h3 className="text-[15px] font-medium text-neutral-100">{a.name}</h3>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-neutral-400">{a.body}</p>
            </li>
          ))}
        </ol>

        {/* Token cost strip — minimal */}
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Vision", v: "1.2k in / 600 out" },
            { label: "Copy", v: "400 in / 900 out" },
            { label: "Summary", v: "150 in / 180 out" },
            { label: "Briefing", v: "600 in / 500 out" },
          ].map((t) => (
            <div key={t.label} className="border-l border-white/10 pl-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                {t.label}
              </p>
              <p className="mt-1.5 font-mono text-[12px] text-neutral-300">{t.v}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
