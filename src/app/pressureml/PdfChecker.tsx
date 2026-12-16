"use client";

import { useEffect, useRef, useState } from "react";
import type { Review } from "./checks";

const primary =
  "inline-flex cursor-pointer items-center justify-center gap-4 bg-jungle px-6 py-3.5 text-sm font-semibold text-white hover:bg-jungle-dark disabled:opacity-60";
const secondary =
  "cursor-pointer border-b border-jungle pb-0.5 text-sm font-semibold text-jungle hover:text-jungle-dark";

export default function PdfChecker() {
  const picker = useRef<HTMLInputElement>(null);
  const active = useRef<AbortController | null>(null);
  const [review, setReview] = useState<Review>();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => () => active.current?.abort(), []);

  async function scan(file?: File) {
    if (active.current) return;
    setError("");
    if (file && (!/\.pdf$/i.test(file.name) || !file.size || file.size > 25 * 1024 * 1024)) {
      setError("Choose a non-empty PDF up to 25 MB.");
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setBusy("Opening PDF…");
    try {
      const { checkPdf } = await import("./readPdf");
      const source = file ?? (await (await import("./report")).samplePdf());
      const result = await checkPdf(source, setBusy, controller.signal);
      if (!controller.signal.aborted) setReview(result);
    } catch (e) {
      if (!controller.signal.aborted) {
        const message = e instanceof Error ? e.message : "";
        setError(
          e instanceof Error && e.name === "PasswordException"
            ? "This PDF is password protected. Choose an unlocked copy."
            : /^(Choose a|This PDF is too complex)/.test(message)
              ? message
              : "Unable to read this PDF. Try an unlocked PDF with selectable text in a current browser.",
        );
      }
    } finally {
      active.current = null;
      setBusy("");
    }
  }
  async function save() {
    if (!review) return;
    setSaving(true);
    setError("");
    try {
      await (await import("./report")).downloadReport(review);
    } catch {
      setError("Could not create the report. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  const flagged = review?.checks.filter((c) => c.status !== "Match").length ?? 0;
  return (
    <section aria-label="PDF checker" className="min-w-0 bg-neutral-50 p-5 text-slate-dark sm:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{review ? "Your review" : "Check a PDF"}</h2>
        <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-jungle">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="5" y="10" width="14" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 018 0v3" />
          </svg>
          On this device
        </span>
      </div>
      <div aria-live="polite" role="status">
        {busy && (
          <div className="py-16 text-center">
            <p className="mb-5 font-semibold">{busy}</p>
            <button className={secondary} onClick={() => active.current?.abort()}>
              Cancel
            </button>
          </div>
        )}
        {error && <p className="mb-4 text-sm font-semibold text-red-800">{error}</p>}
      </div>
      {!busy && !review && (
        <>
          <input
            ref={picker}
            type="file"
            accept=".pdf,application/pdf"
            aria-label="Choose a PDF"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void scan(file);
            }}
          />
          <div
            className={`flex flex-col items-center border border-dashed px-4 py-8 text-center ${drag ? "border-jungle bg-green-100" : "border-neutral-400 bg-white"}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (e.dataTransfer.files.length === 1) void scan(e.dataTransfer.files[0]);
              else setError("Choose one PDF at a time.");
            }}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 56 60"
              className="mb-4 w-12 text-jungle"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path fill="#e7f4df" d="M9 3h25l13 13v40H9z" />
              <path d="M34 3v14h13M28 45V25m-8 8 8-8 8 8" />
            </svg>
            <button className={primary} onClick={() => picker.current?.click()}>
              Choose PDF <span aria-hidden>↑</span>
            </button>
            <p className="mt-3 text-sm text-neutral-600">or drop a file here</p>
            <p className="mt-4 text-xs text-neutral-600">Selectable text · Up to 25 MB and 200 pages</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-neutral-600">Your file stays in this browser.</p>
            <button className={secondary} onClick={() => scan()}>
              Try a sample PDF ↗
            </button>
          </div>
        </>
      )}
      {review && (
        <>
          <p className="break-all text-sm text-neutral-600">
            {review.name} · {review.pages} {review.pages === 1 ? "page" : "pages"}
          </p>
          <p role="status" className="mt-3 text-lg font-semibold">
            {review.checks.length
              ? `${flagged} for review · ${review.checks.length - flagged} ${review.checks.length - flagged === 1 ? "match" : "matches"}`
              : "No supported checks found"}
          </p>
          {review.unreadable.length > 0 && (
            <p className="mt-2 text-sm text-amber-900">
              No readable text on {review.unreadable.length} of {review.pages}{" "}
              {review.pages === 1 ? "page" : "pages"}. Scanned images need text recognition first.
            </p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Only recognised patterns are checked. Compare each finding with the original before editing.
          </p>
          <div className="my-5 flex flex-wrap items-center gap-4">
            <button disabled={saving} className={primary} onClick={save}>
              {saving ? "Preparing…" : "Download report (PDF) ↓"}
            </button>
            <button
              className={secondary}
              disabled={saving}
              onClick={() => {
                setReview(undefined);
                setError("");
              }}
            >
              Clear &amp; start again
            </button>
          </div>
          {review.checks.length > 0 && (
            <div
              className="max-h-80 overflow-auto border-t border-neutral-300 pr-2"
              tabIndex={0}
              aria-label="Findings"
            >
              {review.checks.map((c, i) => (
                <article key={i} className="break-words border-b border-neutral-300 py-4 text-sm">
                  <p
                    className={`font-mono text-xs font-bold uppercase tracking-wider ${c.status === "Match" ? "text-jungle" : "text-amber-800"}`}
                  >
                    {c.status} · PDF page {c.page}
                  </p>
                  <h3 className="mt-1 font-semibold">{c.title}</h3>
                  <p className="mt-2">
                    Printed <b>{c.printed}</b> · {c.status === "Conflict" ? "Earlier page" : "Calculated"}{" "}
                    <b>{c.expected}</b>
                  </p>
                  <p className="mt-1 text-neutral-600">{c.evidence}</p>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
