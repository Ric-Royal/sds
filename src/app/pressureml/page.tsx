import type { Metadata } from "next";
import Link from "next/link";
import AgentTrace from "./AgentTrace";
import PdfChecker from "./PdfChecker";
import ReviewReceipt from "./ReviewReceipt";
const title = "PressureML Verify | AI agent oversight and PDF checks";
const description =
  "Check an AI agent’s sources, calculations and stated reasons before acting. Try a review example, check a PDF locally or request a private pilot.";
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

const questions = [
  [
    "Who chooses the formula and writes the code?",
    "SDS writes each calculation once. The browser uses rules to recognise patterns, such as a Total row under an aligned column. For a percentage change, it subtracts the starting value from the final value, divides by the starting value and multiplies by 100. Nobody writes a script for your PDF.",
  ],
  [
    "What can the browser check?",
    "It looks for selected English-language patterns in selectable text. These include column totals, changes phrased like “rose by 15% from 80 to 92”, some currency breakdowns and repeated labels like “2025 revenue: KES 500” on different pages. A conflict means the figures deserve a closer look. They may cover different populations or reporting periods.",
  ],
  [
    "What can it miss?",
    "Scans, charts, complex tables, unusual wording and changes in units can be missed or misread. A match only means the extracted numbers agree under the selected rule. A PDF alone cannot establish that a source ledger is accurate or explain why revenue rose.",
  ],
  [
    "Where does my PDF go?",
    "The browser opens the file and creates the review on your device. The checker sends no document content to SDS or an AI provider. Clear the review when you finish. Any report you download stays in your downloads folder.",
  ],
  [
    "How would our local language model fit in?",
    "In a private pilot, your model could identify a claim and suggest the source fields and an approved formula. A separate calculator would check the figures. Your team would define the records, permitted calculations and cases that require sign-off. The public checker runs independently of your systems.",
  ],
];

const plans = [
  ["Free", "$0", "Try the browser PDF checker and agent replay."],
  ["Personal", "$9", "Check individual drafts and citations."],
  ["Pro", "$29", "Review recurring reports and chart data."],
  ["Developer", "$79", "Add checks to your own agent workflow."],
  ["Business", "$299", "Coordinate review across a team."],
  ["Enterprise", "$1,500+", "Scope private deployment and review rules."],
];

const wrapper = "mx-auto max-w-[1440px] px-5 lg:px-8";
const eyebrow = "font-mono text-[11px] font-bold uppercase tracking-[0.15em]";
const heading = "text-4xl font-semibold leading-[1.04] tracking-[-0.05em] sm:text-5xl";
const primary = "inline-flex items-center gap-4 bg-signal px-5 py-4 text-sm font-bold text-slate-dark hover:bg-white";
const underlined = "border-b border-current pb-1 text-sm font-semibold hover:text-signal";

export default function PressureMLPage() {
  return (
    <>
      <section className="system-grid bg-slate-dark text-white">
        <div className={wrapper + " grid items-start gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-20"}>
          <div className="min-w-0">
            <p className={eyebrow + " text-signal"}>AI agent oversight &nbsp; / &nbsp; Private pilot</p>
            <h1 className="mt-6 text-[clamp(2.75rem,13.5vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.065em] lg:text-[clamp(4rem,7.5vw,6.5rem)]">
              PressureML <span className="block text-signal">Verify</span>
            </h1>
            <p className="mt-7 max-w-lg text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl">
              Catch a wrong turn before your AI agent acts on it.
            </p>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-neutral-300 sm:text-lg">
              A real citation can point to the wrong month. A correct total can lead to the wrong conclusion.
              Check the evidence as your agent works and see which step needs a second look.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5 sm:gap-7">
              <Link href={pilotLink} className={primary}>Request a pilot <span aria-hidden="true">↗</span></Link>
              <a href="#pdf" className={underlined}>Check a PDF for free ↓</a>
            </div>
            <nav aria-label="PressureML sections" className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-neutral-300">
              <a href="#integrations" className="hover:text-signal">ChatGPT &amp; Claude</a>
              <a href="#plans" className="hover:text-signal">Plans</a>
              <a href="#on-premises" className="hover:text-signal">On-premises</a>
              <a href="#support" className="hover:text-signal">Support</a>
            </nav>
          </div>
          <div className="min-w-0">
            <AgentTrace />
            <p className="mt-3 text-sm leading-relaxed text-neutral-300">
              Try the four checks in this monthly sales report. The example runs in your browser without a connected agent.
            </p>
          </div>
        </div>
      </section>
      <section id="integrations" className="scroll-mt-16 bg-neutral-50">
        <div className={wrapper + " grid gap-9 py-14 sm:py-20 lg:grid-cols-12 lg:gap-14"}>
          <div className="lg:col-span-5">
            <p className={eyebrow + " text-jungle"}>Live checks &nbsp; / &nbsp; Pilot scope</p>
            <h2 className={heading + " mt-5 max-w-lg"}>What can an agent show its reviewer?</h2>
            <p className="mt-5 max-w-lg leading-relaxed text-neutral-600">
              Your application chooses which steps to share. PressureML can check a stated goal, a tool result,
              a citation or a written justification. It cannot read private reasoning or watch other conversations.
            </p>
          </div>
          <div className="border-t border-jungle lg:col-span-7">
            {[
              ["01", "Check relevance", "Compare the task with the action the agent proposes. Flag a missing reason, an unrelated step or a source that covers the wrong period."],
              ["02", "Follow the evidence", "Match a claim to a source entry and repeat the calculation. For a chart, compare the values used to plot it with the source table. Supply the data behind the image."],
              ["03", "Decide what happens next", "The host application can request a correction, gather another source or pause for a person to review. A check alone cannot block an action. Your application must enforce that decision."],
            ].map(([number, title, copy]) => (
              <div key={number} className="grid grid-cols-[2rem_1fr] gap-3 border-b border-neutral-300 py-5 sm:grid-cols-[3rem_1fr]">
                <span className="mt-1 font-mono text-sm text-jungle">{number}</span>
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 leading-relaxed text-neutral-600">{copy}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="border-y border-neutral-300 bg-white">
          <div className={wrapper + " grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-14"}>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">ChatGPT and Claude</h3>
              <p className="mt-3 leading-relaxed text-neutral-600">
                Ask SDS about private testing for your workspace. A plugin can package a skill that tells the
                assistant when to check a claim. There is no public listing to install today.
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Your own agents</h3>
              <p className="mt-3 leading-relaxed text-neutral-600">
                The Model Context Protocol (MCP) lets a compatible agent call a verification tool.
                For continuous checks, connect the application at each step you want reviewed.
              </p>
            </div>
            <div>
              <h3 className="text-2xl font-semibold tracking-tight">Start with one task</h3>
              <p className="mt-3 leading-relaxed text-neutral-600">
                Tell us which assistant you use, where the evidence lives and what could go wrong.
                Keep customer data and credentials out of the enquiry.
              </p>
              <Link href={pilotLink} className="mt-4 inline-block border-b border-jungle font-semibold text-jungle hover:text-jungle-dark">
                Discuss your workflow ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section id="plans" className="scroll-mt-16">
        <div className={wrapper + " py-14 sm:py-20"}>
          <p className={eyebrow + " text-jungle"}>Proposed plans &nbsp; / &nbsp; USD per month</p>
          <h2 className={heading + " mt-4"}>Plan for your workload.</h2>
          <dl className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 xl:grid-cols-6">
            {plans.map(([name, amount, copy]) => (
              <div key={name} className="border-t border-jungle pt-4">
                <dt className="font-semibold">{name}</dt>
                <dd className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">{amount}</dd>
                <dd className="mt-3 text-sm leading-relaxed text-neutral-600">{copy}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-4xl border-l-2 border-jungle pl-4 text-sm leading-relaxed text-neutral-700">
            Prices and features are indicative. SDS quotes private pilots separately. Paystack billing is planned
            for a separate account portal. This page takes no payments. Trying a check or requesting a pilot
            creates no subscription or automatic charge.
          </p>
        </div>
      </section>
      <section id="pdf" className="system-grid scroll-mt-16 bg-slate-dark text-white">
        <div className={wrapper + " grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20"}>
          <div>
            <p className={eyebrow + " text-signal"}>Free PDF checker &nbsp; / &nbsp; Public beta</p>
            <h2 className={heading + " mt-5 max-w-xl"}>Check a report on this device.</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-neutral-300">
              Choose a PDF to check selected totals, percentage changes and repeated figures.
              Download the page references and calculations behind each finding.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-300">
              The PDF checker runs separately from the agent pilot. It needs selectable text and can miss charts,
              scans and complex tables.
            </p>
          </div>
          <PdfChecker />
        </div>
      </section>
      <section className="border-b border-neutral-300 bg-neutral-50">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:py-20 lg:grid-cols-12 lg:px-8">
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] sm:text-5xl lg:col-span-5">
            How PDF checks work
          </h2>
          <div className="border-t border-jungle lg:col-span-7">
            {questions.map(([q, a]) => (
              <details key={q} className="group border-b border-neutral-300">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-lg font-semibold tracking-tight hover:text-jungle">
                  {q}
                  <span aria-hidden className="text-2xl font-normal text-jungle group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="max-w-2xl pb-6 leading-relaxed text-neutral-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section id="on-premises" className="scroll-mt-16 bg-slate-dark text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal">
              For organisations &nbsp; / &nbsp; On-premises pilot
            </p>
            <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-5xl">
              Check your local LLM’s drafts against your own records.
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-300">
              If your organisation hosts its own language model, SDS can scope a private pilot inside your
              environment. Start with one recurring report, such as a monthly board pack, and the records your
              team trusts.
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-neutral-300">
              We agree which formulas to allow, show reviewers where each figure came from and flag missing
              evidence for sign-off. Measure time saved, discrepancies found and false alarms alongside your
              current process.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href={pilotLink}
                className="bg-signal px-5 py-4 text-sm font-bold text-slate-dark hover:bg-white"
              >
                Discuss an on-premises pilot ↗
              </Link>
              <a
                href="/pressureml-verify-brief.pdf"
                download
                className="border-b border-white/60 py-1 text-sm font-semibold hover:text-signal"
              >
                Pilot brief (PDF) ↓
              </a>
            </div>
            <p className="mt-4 text-sm text-neutral-300">
              SDS quotes each pilot after reviewing scope and data access.
            </p>
          </div>
          <ReviewReceipt />
        </div>
      </section>
      <section id="support" className="scroll-mt-16 bg-neutral-50">
        <div className={wrapper + " grid gap-7 py-12 lg:grid-cols-2 lg:items-center"}>
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">PressureML support</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-neutral-600">
              For product help or a security concern, email <a className="font-semibold text-jungle underline underline-offset-4" href="mailto:contact@datasds.org">contact@datasds.org</a>.
              Describe the issue without attaching private documents or keys.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm font-semibold text-jungle underline underline-offset-4 lg:justify-end">
            <Link href="/pressureml/privacy/">Privacy notice</Link>
            <Link href="/pressureml/terms/">Terms of use</Link>
            <a href="mailto:accounts@datasds.org">Billing enquiries ↗</a>
          </div>
        </div>
      </section>
    </>
  );
}
