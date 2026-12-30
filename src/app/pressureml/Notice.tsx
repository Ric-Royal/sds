import Link from "next/link";
import type { ReactNode } from "react";

export default function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="bg-neutral-50">
      <header className="system-grid bg-slate-dark text-white">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
          <Link href="/pressureml/" className="font-mono text-xs uppercase tracking-widest text-signal hover:underline">
            ← PressureML Verify
          </Link>
          <h1 className="mt-5 text-5xl font-semibold leading-none tracking-[-0.05em] sm:text-7xl">{title}</h1>
          <p className="mt-6 text-neutral-300">SDS · Nairobi, Kenya · 29 December 2026</p>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-5 py-12 leading-relaxed text-neutral-700 sm:px-8 sm:py-16 [&_a]:font-semibold [&_a]:text-jungle [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-slate-dark [&_p+p]:mt-4">
        {children}
        <nav aria-label="PressureML information" className="mt-10 flex flex-wrap gap-6 border-t border-neutral-300 pt-6 text-sm">
          <Link href="/pressureml/#support">Support</Link>
          <Link href="/pressureml/privacy/">Privacy notice</Link>
          <Link href="/pressureml/terms/">Terms of use</Link>
        </nav>
      </div>
    </article>
  );
}
