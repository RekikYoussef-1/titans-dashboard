export function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M3 4h18v4h-7v12h-4V8H3z" />
    </svg>
  )
}

const chips = [
  ['Business Manager', 'top-[6%] left-[8%] -rotate-3', '1.5s'],
  ['Ad Account', 'top-[2%] right-[6%] rotate-6', '1.6s'],
  ['Campaigns', 'bottom-[14%] left-[6%] rotate-2', '1.7s'],
  ['Insights', 'bottom-[6%] right-[8%] -rotate-6', '1.8s', true],
]

export default function LoginPreview() {
  return (
    <section className="panel wipe hidden flex-col justify-between p-10 text-white lg:flex">
      <div className="flex items-center gap-2 font-semibold">
        <Logo className="h-6 w-6" />
        Titans Media
      </div>

      <div className="mx-auto w-full max-w-lg">
        <div className="text-left">
          <h2
            className="rise text-4xl leading-[1.1] font-bold tracking-tight text-left"
            style={{ '--d': '.2s' }}
          >
            Monitor every Meta ad
            <br />
            account in one place
          </h2>
          <p
            className="rise mt-3 text-sm leading-relaxed text-[#bfe3ee] text-left"
            style={{ '--d': '.28s' }}
          >
            Track Business Managers, campaigns, spend and CTR.
          </p>
        </div>

        <div className="relative mt-10 h-[320px] w-full" aria-hidden="true">
  {/* Grid centers the card without any transform on the animated element */}
  <div className="grid h-full w-full place-items-center">
    {/* Animated element: NO translate/rotate classes here */}
    <div
      className="rise w-[78%]"
      style={{ '--d': '.4s', '--dur': '.9s' }}
    >
      {/* Inner card holds the rotation, static */}
      <div className="rotate-3 rounded-xl bg-white p-5 text-[11px] text-[#1f2429] shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="grid h-4 w-4 place-items-center rounded bg-[#eef4f6] text-[8px] text-[#0e6e8c]">↗</span>
            <p className="font-semibold">Campaign Performance</p>
          </div>
          <span className="text-[#7a828a]">◉</span>
        </div>

        <div className="relative mt-4 flex h-32 items-end justify-between">
          {[[38, 58], [68, 42], [52, 78], [88, 62]].map(([a, b], i) => (
            <div key={i} className="flex h-full flex-1 items-end justify-center gap-1.5">
              <div
                className="bar w-4 rounded-t bg-[#1fa8db]"
                style={{ height: `${a}%`, '--d': `${0.55 + i * 0.08}s` }}
              />
              <div
                className="bar w-4 rounded-t bg-[#1f2429]"
                style={{ height: `${b}%`, '--d': `${0.59 + i * 0.08}s` }}
              />
            </div>
          ))}

          <div className="absolute top-[18%] left-[42%] w-48 rounded-lg border border-[#edf1f4] bg-white/95 p-3 shadow-lg backdrop-blur-sm">
            {[
              ['Open Rate', '45%', '#1fa8db'],
              ['Click-Through Rate', '83%', '#1fa8db'],
              ['Conversion Rate', '68%', '#1f2429'],
            ].map(([label, val, color]) => (
              <div key={label} className="flex items-center justify-between py-0.5 text-[9px]">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
                  {label}
                </span>
                <span className="font-semibold">{val}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex justify-between text-[8px] text-[#7a828a]">
          <span>Black Friday Promo</span>
          <span>Holiday Campaign</span>
          <span>Winter Sale</span>
          <span>Other</span>
        </div>
      </div>
    </div>
  </div>

  {chips.map(([label, position, delay, accent]) => (
    <span
      key={label}
      style={{ '--d': delay }}
      className={`chip absolute rounded-full px-3 py-1.5 text-xs font-medium shadow-lg ${
        accent ? 'bg-[#1fa8db] text-white' : 'bg-white text-[#1f2429]'
      } ${position}`}
    >
      {label}
    </span>
  ))}
</div>
      </div>

      <p className="text-center text-[11px] text-[#a9d6e3]">
        © 2026 Titans Media. All rights reserved.
      </p>
    </section>
  )
}