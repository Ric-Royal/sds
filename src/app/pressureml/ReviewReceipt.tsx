"use client";

import { useState } from "react";

const examples = [
  {
    label: "Growth",
    title: "May revenue growth",
    action: "Correct",
    draft: "15%",
    checked: "12.5%",
    rule: "(9.0 − 8.0) ÷ 8.0 = 12.5%",
    reason: "The draft overstates monthly growth by 2.5 percentage points.",
  },
  {
    label: "Revenue",
    title: "May revenue",
    action: "Keep",
    draft: "9.0m",
    checked: "9.0m",
    rule: "May total in KES millions",
    reason: "The amount, currency and reporting period match the approved ledger.",
  },
  {
    label: "Margin",
    title: "May operating margin",
    action: "Hold",
    draft: "18%",
    checked: "—",
    rule: "Operating profit ÷ revenue",
    reason: "The ledger only shows revenue. Request the approved May operating profit before using this margin.",
  },
];

export default function ReviewReceipt() {
  const [selected, setSelected] = useState(examples[0]);

  return (
    <section aria-label="Interactive sample review" className="w-full max-w-xl lg:justify-self-end">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
        <h2 className="text-signal">Choose a figure ↓</h2>
        <span className="text-neutral-300">Fictional example</span>
      </div>
      <div role="group" aria-label="Report figure" className="grid grid-cols-3 gap-1">
        {examples.map((example) => (
          <button
            key={example.label}
            type="button"
            aria-pressed={selected === example}
            onClick={() => setSelected(example)}
            className="cursor-pointer border border-white/25 bg-slate-dark py-3 text-sm font-semibold text-white transition-colors hover:border-signal focus-visible:outline-signal aria-pressed:border-signal aria-pressed:bg-signal aria-pressed:text-slate-dark"
          >
            {example.label}
          </button>
        ))}
      </div>
      <div className="mt-1 bg-neutral-50 px-5 py-6 text-slate-dark sm:p-8" aria-live="polite" aria-atomic="true">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase tracking-widest">
          <p className="text-jungle">Review receipt</p>
          <p className={`px-3 py-1.5 text-white ${selected.action === "Hold" ? "bg-amber-800" : "bg-jungle"}`}>
            {selected.action}
          </p>
        </div>
        <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{selected.title}</h3>
        <div className="my-6 flex items-end gap-3 text-[clamp(2.25rem,11.5vw,3.75rem)] leading-none sm:gap-7">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-neutral-600">Draft</p>
            <p className="mt-1 font-semibold tracking-[-0.06em]">{selected.draft}</p>
          </div>
          <svg aria-hidden="true" className="mb-3 w-9 shrink-0 text-jungle sm:w-14" viewBox="0 0 48 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M0 12H46M35 1L46 12L35 23" />
          </svg>
          <div className="text-jungle">
            <p className="font-mono text-[11px] uppercase tracking-widest">Checked</p>
            <p className="mt-1 font-semibold tracking-[-0.06em]">
              {selected.action === "Hold" ? <><span aria-hidden>—</span><span className="sr-only">Unavailable</span></> : selected.checked}
            </p>
          </div>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-y border-dashed border-neutral-300 py-5 text-sm text-neutral-700 sm:gap-x-8">
          <dt className="font-semibold">Source</dt>
          <dd>Sales ledger v3, row 12</dd>
          <dt className="font-semibold">Revenue</dt>
          <dd>Apr KES 8.0m <span className="mx-1 text-neutral-400">/</span> May KES 9.0m</dd>
          <dt className="font-semibold">Check</dt>
          <dd>{selected.rule}</dd>
        </dl>
        <p className="mt-5 min-h-[3lh] text-sm leading-relaxed text-neutral-700 sm:min-h-[2lh]">
          {selected.reason}
        </p>
      </div>
    </section>
  );
}
