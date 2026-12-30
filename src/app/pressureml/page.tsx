import type { Metadata } from "next";
import Link from "next/link";
import PdfChecker from "./PdfChecker";
import ReviewReceipt from "./ReviewReceipt";
const title = "PressureML Verify | Check AI answers and PDF figures";
const description =
  "Review claims, citations and explanations from ChatGPT or Claude against selected evidence, or check PDF figures in your browser.";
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
    "Can PressureML check a ChatGPT or Claude answer?",
    "Paste the answer and numbered sources into Verify, or connect your assistant and ask it to review the draft before replying. The hosted tools check selected text, quotations and percentage changes. Use only material you can share. Keep confidential documents offline. PressureML only sees what you submit. It cannot monitor other chats or read hidden reasoning.",
  ],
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

export default function PressureMLPage() {
  return (
    <>
      <section className="system-grid bg-slate-dark text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-12 sm:py-20 lg:grid-cols-[1.06fr_1fr] lg:gap-16 lg:px-8 lg:py-24">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal">
              AI answers &amp; documents &nbsp; / &nbsp; Public beta
            </p>
            <h1 className="mt-6 text-[clamp(3rem,14vw,6.8rem)] font-semibold leading-[0.9] tracking-[-0.06em] lg:text-[clamp(4rem,7.5vw,6.8rem)]">
              PressureML <span className="block text-signal">Verify</span>
            </h1>
            <p className="mt-7 max-w-lg text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-3xl">
              Check the evidence behind an AI answer.
            </p>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-neutral-300 sm:text-lg">
              Compare claims, citations and explanations with selected passages. Use only non-sensitive
              data with the public tools. The PDF checker on this page runs on your device.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5 text-sm font-semibold">
              <a href="https://verify.datasds.org/" className="bg-signal px-5 py-3 text-slate-dark hover:bg-white">
                Open PressureML Verify <span aria-hidden>↗</span>
              </a>
              <a href="#on-premises" className="border-b border-signal pb-1 text-signal">
                Explore a private pilot ↓
              </a>
            </div>
          </div>
          <div id="pdf" className="min-w-0 scroll-mt-20">
            <PdfChecker />
          </div>
        </div>
      </section>
      <section className="border-b border-neutral-300 bg-neutral-50">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-16 sm:py-20 lg:grid-cols-12 lg:px-8">
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.05em] sm:text-5xl lg:col-span-5">
            How the checks work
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
    </>
  );
}
