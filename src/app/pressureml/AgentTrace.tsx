"use client";

import { useState } from "react";

const april = 8;
const may = 9;
const increase = ((may - april) / april) * 100;
const steps = [
  {
    name: "Source",
    flag: "Wrong period",
    draft: "Use the April close to report May sales.",
    problem: "The cited ledger ends on 30 April. It has the right account but cannot support a May total.",
    evidence: "Sales ledger · April close · row 12",
    fix: "Use the May close",
    checked: "The May close lists both months in the same currency.",
    result: "Sales ledger · May close · row 12 · Apr KES 8m / May KES 9m",
  },
  {
    name: "Maths",
    flag: "Recalculate",
    draft: "Revenue grew 15% in May.",
    problem: "The draft overstates the increase by 2.5 percentage points. Use April as the base.",
    evidence: `(9 − 8) ÷ 8 × 100 = ${increase}%`,
    fix: "Correct the rate",
    checked: `Revenue grew ${increase}% in May.`,
    result: "Sales ledger · May close · row 12 · KES millions",
  },
  {
    name: "Chart",
    flag: "Value mismatch",
    draft: "The chart puts May sales at KES 9.6m.",
    problem: "The plotted value exceeds the ledger by KES 600,000.",
    evidence: "May close · row 12 · KES millions",
    fix: "Align the chart",
    checked: "The chart and the ledger now agree on May sales.",
    result: "May close · row 12 · KES millions",
  },
  {
    name: "Reason",
    flag: "Missing evidence",
    draft: "The advertising campaign drove the increase.",
    problem: "Sales totals show a change. They cannot tell us what caused it. Ask for a study or remove the attribution.",
    evidence: "May close · sales only · no campaign analysis",
    fix: "Remove the cause",
    checked: "Revenue rose from KES 8m in April to KES 9m in May.",
    result: "May close · row 12 · descriptive claim only",
  },
];

const label = "font-mono text-[11px] font-bold uppercase tracking-[0.1em]";

export default function AgentTrace() {
  const [selected, select] = useState(0);
  const [resolved, setResolved] = useState<number[]>([]);
  const item = steps[selected];
  const fixed = resolved.includes(selected);
  const remaining = steps.length - resolved.length;
  const next = steps.findIndex((_, i) => !resolved.includes(i));

  function reset() {
    setResolved([]);
    select(0);
  }

  return (
    <section id="demo" aria-label="Interactive agent review" className="min-w-0 scroll-mt-24 border border-white/25 bg-slate-dark">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
        <h2 className={label}>Agent activity</h2>
        <span className="font-mono text-xs text-neutral-300">Fictional replay</span>
      </div>
      <div role="group" aria-label="Choose a step to review" className="grid grid-cols-4 gap-px border-t border-white/20 bg-white/20">
        {steps.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === selected}
            onClick={() => select(i)}
            className="cursor-pointer bg-slate-dark px-1 py-3 text-[13px] font-semibold hover:bg-jungle focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-jungle-light aria-pressed:bg-signal aria-pressed:text-slate-dark sm:text-sm"
          >
            <span className="mb-1 block font-mono text-xs" aria-hidden="true">{resolved.includes(i) ? "✓" : `0${i + 1}`}</span>
            {name}
            {resolved.includes(i) && <span className="sr-only"> corrected</span>}
          </button>
        ))}
      </div>
      <div className="bg-neutral-50 p-5 text-slate-dark sm:p-7">
        <div aria-live="polite" aria-atomic="true">
          <div className={label + (fixed ? " text-jungle" : " text-amber-900")}>
            {fixed ? "Revised" : item.flag} · {remaining === 0 ? "Ready for review" : remaining + " open"}
          </div>
          <h3 className="mt-3 text-2xl font-semibold leading-[1.15] tracking-[-0.04em] sm:text-[1.75rem]">
            {fixed ? item.checked : item.draft}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            {fixed ? "Original draft — " + item.draft : item.problem}
          </p>
          {item.name === "Chart" && (
            <dl className="mt-4 space-y-2 text-xs tabular-nums">
              {["Chart", "Ledger"].map((name, i) => {
                const value = i === 0 && !fixed ? 9.6 : may;
                return (
                  <div key={name} className="grid grid-cols-[3rem_1fr] items-center gap-2">
                    <dt>{name}</dt>
                    <dd className="flex items-center gap-2">
                      <span aria-hidden="true" className="flex-1 bg-neutral-200">
                        <span className={`block h-3 ${value === may ? "bg-jungle" : "bg-amber-800"}`} style={{width: `${10 * value}%`}} />
                      </span>
                      <span className="w-16 text-right">KES {value}m</span>
                    </dd>
                  </div>
                );
              })}
            </dl>
          )}
          <p className="mt-5 border-y border-dashed border-neutral-300 py-3 font-mono text-xs leading-relaxed text-neutral-700">
            {fixed ? item.result : item.evidence}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            className="cursor-pointer bg-jungle px-4 py-3 text-sm font-semibold text-white hover:bg-jungle-dark"
            onClick={() => {
              if (!fixed) setResolved([...resolved, selected]);
              else if (remaining) select(next);
              else reset();
            }}
          >
            {!fixed ? item.fix : remaining ? "Next open step" : "Replay example"} <span aria-hidden="true">→</span>
          </button>
          <button type="button" onClick={reset} disabled={!resolved.length && !selected} className="cursor-pointer py-2 text-sm font-semibold text-jungle underline underline-offset-4 disabled:invisible">
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
