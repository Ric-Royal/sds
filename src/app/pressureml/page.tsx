import type { Metadata } from "next";
import Link from "next/link";
import ReviewReceipt from "./ReviewReceipt";

const title = "PressureML Verify | Financial report checks";
const description =
  "Check figures in AI-drafted reports against approved records. See the source, calculation and reason for each correction in a supervised SDS pilot.";
const pilotLink = "/contact/?interest=pressureml#brief";
const shareImage = "/pressureml-verify.png";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pressureml/" },
  openGraph: {
    type: "website",
    siteName: "SDS",
    title,
    description,
    url: "/pressureml/",
    images: [{ url: shareImage, width: 1200, height: 630, alt: "PressureML Verify by SDS" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage] },
};

const pilotSteps = [
  {
    title: "Agree on the source",
    detail: "Choose a recurring report, such as a monthly board pack. Your finance team approves the table, version, periods, units and rules for the figures you want to check.",
  },
  {
    title: "Review each figure",
    detail: "Verify recalculates each agreed figure independently. A receipt shows the source row, the working and a recommendation to keep, correct or hold the figure. Your reviewer decides what goes into the report.",
  },
  {
    title: "Compare the results",
    detail: "SDS runs the pilot alongside your usual checks. You get a comparison of review time, errors and unnecessary holds so you can decide whether to expand.",
  },
];

const questions = [
  {
    question: "Which calculations can we try?",
    answer: "Start with a calculation your team repeats every month. Examples include revenue growth, operating margins and currency conversions. For a conversion, we agree on the rate source, effective date and currency units before checking the draft.",
  },
  {
    question: "We already use spreadsheets. What does Verify add?",
    answer: "Your formulas may already give the right answer. Verify brings the draft figure, the source row and the calculation together so a reviewer can investigate a mismatch without retracing the report author’s steps. The pilot tests whether that helps your team.",
  },
  {
    question: "Can Verify check the whole narrative?",
    answer: "Verify covers agreed calculations and fields. A sales ledger can show how much revenue rose. It cannot establish whether a new campaign caused the increase. Your team reviews explanations and signs off on the final report.",
  },
  {
    question: "What do we need to start?",
    answer: "For the first conversation, describe your report and one recurring check. Keep confidential data out of the enquiry. Before any pilot, we agree on data access, usage rights and an approved environment with you. Verify is a supervised research pilot with no automatic publishing.",
  },
];

export default function PressureMLPage() {
  return (
    <>
      <section className="system-grid border-b border-slate-dark bg-slate-dark text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-14 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-signal sm:text-[11px] sm:tracking-[0.14em]">
              Finance &amp; reporting <span className="sm:mx-3">/</span> Supervised pilot
            </p>
            <h1 className="mt-7 text-[clamp(3rem,15.5vw,7.5rem)] font-semibold leading-[0.9] tracking-[-0.055em] lg:text-[clamp(5rem,8.4vw,7.5rem)]">
              PressureML <span className="block text-signal">Verify</span>
            </h1>
            <p className="mt-8 text-2xl font-semibold leading-tight tracking-[-0.035em] text-balance sm:text-3xl">
              Check the figures before you sign off.
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              PressureML Verify recalculates figures in AI-drafted reports using
              records your finance team approves. Review the source, the calculation
              and the reason for each suggested change.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-7">
              <Link href={pilotLink} className="inline-flex items-center gap-3 bg-signal px-4 py-4 text-xs font-bold uppercase tracking-wider text-slate-dark transition-colors hover:bg-white sm:gap-10 sm:px-5 sm:tracking-widest">
                Discuss a pilot <span aria-hidden>↗</span>
              </Link>
              <a href="/pressureml-verify-brief.pdf" download className="inline-flex items-center gap-2 border-b border-white/50 py-2 text-xs font-semibold uppercase tracking-wider hover:text-signal sm:gap-3 sm:tracking-widest">
                Pilot brief (PDF) <span aria-hidden>↓</span>
              </a>
            </div>
          </div>
          <ReviewReceipt />
        </div>
      </section>

      <section className="border-b border-neutral-300 bg-neutral-50">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-jungle">
              How the pilot works
            </p>
            <h2 className="mt-5 max-w-lg text-4xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl">
              Start with one recurring report.
            </h2>
          </div>
          <ol className="border-t border-jungle lg:col-span-7">
            {pilotSteps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[auto_1fr] gap-5 border-b border-neutral-300 py-7 sm:gap-10">
                <span aria-hidden className="pt-1 font-mono text-sm text-jungle">0{index + 1}</span>
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 max-w-2xl leading-relaxed text-neutral-600">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:py-24 lg:grid-cols-12 lg:px-8">
        <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] sm:text-5xl lg:col-span-5">
          Is it a fit?
        </h2>
        <div className="border-t border-neutral-300 lg:col-span-7">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group border-b border-neutral-300">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-lg font-semibold tracking-tight hover:text-jungle [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden className="text-2xl font-normal leading-none text-jungle group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-2xl pb-6 leading-relaxed text-neutral-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-signal">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-8 px-5 py-16 lg:px-8 lg:py-20">
          <div>
            <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] sm:text-5xl">
              Which figure do you double-check?
            </h2>
            <p className="mt-5 max-w-xl leading-relaxed">
              Tell us about the report and who reviews it. SDS will quote for a
              pilot once we agree on scope, data access and usage rights.
            </p>
          </div>
          <Link href={pilotLink} className="inline-flex items-center gap-12 bg-slate-dark px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-jungle">
            Discuss a pilot <span aria-hidden>↗</span>
          </Link>
        </div>
      </section>
    </>
  );
}
