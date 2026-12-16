import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import { reviewPages, type Fragment } from "./checks";

GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

export async function checkPdf(file: File, progress: (text: string) => void, signal: AbortSignal) {
  const data = new Uint8Array(await file.arrayBuffer());
  signal.throwIfAborted();
  if (!new TextDecoder().decode(data.subarray(0, 1024)).includes("%PDF-")) {
    throw new Error("Choose a valid PDF file.");
  }
  const task = getDocument({ data, useWorkerFetch: false, useWasm: false, disableFontFace: true });
  const stop = () => {
    void task.destroy();
  };
  signal.addEventListener("abort", stop, { once: true });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 200) throw new Error("Choose a PDF of 200 pages or fewer.");
    const pages: Fragment[][] = [];
    let count = 0;
    for (let n = 1; n <= pdf.numPages; n++) {
      signal.throwIfAborted();
      progress(`Reading page ${n} of ${pdf.numPages}`);
      const page = await pdf.getPage(n);
      const { items } = await page.getTextContent();
      const fragments: Fragment[] = [];
      for (const item of items) {
        if (!("str" in item) || !item.str.trim()) continue;
        count += item.str.length + 10;
        if (count > 3500000 || fragments.length > 15000)
          throw new Error("This PDF is too complex. Try a shorter extract.");
        fragments.push({ str: item.str, x: item.transform[4], y: item.transform[5], width: item.width });
      }
      pages.push(fragments);
      page.cleanup();
    }
    return reviewPages(file.name, pages);
  } finally {
    signal.removeEventListener("abort", stop);
    if (!signal.aborted) await task.destroy();
  }
}
