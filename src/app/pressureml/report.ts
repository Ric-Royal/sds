import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Review } from "./checks";

const ink = rgb(0.06, 0.13, 0.1);
const green = rgb(0.1, 0.41, 0.28);
const muted = rgb(0.28, 0.33, 0.3);
const rust = rgb(0.65, 0.22, 0.08);
const safe = (text: string) => text.replace(/[^\x20-\x7e\xa0-\xff]/g, "?");

export async function samplePdf() {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  page.drawText("May board report", { x: 50, y: 750, font: bold, size: 24, color: ink });
  page.drawText("Fictional example  /  SDS", { x: 50, y: 718, size: 12 });
  page.drawText("Table 1: Orders by branch", { x: 50, y: 660, size: 14, font: bold });
  [
    ["Branch", "Orders", "Returns"],
    ["Central", "230", "15"],
    ["West", "130", "8"],
    ["Total", "380", "23"],
  ].forEach((row, i) =>
    row.forEach((s, j) => page.drawText(s, { x: 50 + j * 130, y: 620 - i * 26, size: 13 })),
  );
  page.drawText("Revenue increased by 15% from KES 8 million to KES 9 million.", { x: 50, y: 470, size: 13 });
  page.drawText("May 2025 deliveries: 340", { x: 50, y: 440, size: 13 });
  const summary = doc.addPage();
  summary.drawText("Operations summary", { x: 50, y: 750, font: bold, size: 24, color: ink });
  summary.drawText("May 2025 deliveries: 304", { x: 50, y: 700, size: 13 });
  return new File([new Uint8Array(await doc.save())], "Example-board-report.pdf", {
    type: "application/pdf",
  });
}

export async function downloadReport(review: Review) {
  const doc = await PDFDocument.create();
  doc.setTitle("PressureML Verify | Numerical review");
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([595, 842]);
  let y = 0;
  function draw(text: string, size = 11, font = normal, color = ink) {
    page.drawText(safe(text), { x: 42, y, font, size, color });
  }
  function header() {
    page.drawRectangle({ x: 0, y: 780, width: 595, height: 62, color: ink });
    y = 803;
    draw("SDS    /    PressureML Verify", 16, bold, rgb(0.87, 1, 0.33));
    y = 29;
    draw(
      "Numerical review    /    Check source pages before publication                                           Page " +
        doc.getPageCount(),
      9,
      normal,
      muted,
    );
    y = 751;
    draw(safe(review.name).slice(0, 46), 11, bold);
    y -= 24;
  }
  function wrap(text: string) {
    const lines: string[] = [];
    let line = "";
    for (const word of safe(text).split(/\s+/)) {
      if (normal.widthOfTextAtSize(line + " " + word, 10) > 480 && line) {
        lines.push(line);
        line = "";
      }
      line = line ? line + " " + word : word;
      while (normal.widthOfTextAtSize(line, 10) > 480) {
        lines.push(line.slice(0, 45));
        line = line.slice(45);
      }
    }
    lines.push(line);
    return lines;
  }
  header();
  const flagged = review.checks.filter((c) => c.status !== "Match").length;
  draw(
    `${review.pages} ${review.pages === 1 ? "page" : "pages"}   /   ${review.checks.length} checks   /   ${flagged} for review   /   ${review.checks.length - flagged} ${review.checks.length - flagged === 1 ? "match" : "matches"}`,
    14,
    bold,
    green,
  );
  y -= 24;
  const notes = [
    "Selected totals, percentage changes, currency breakdowns and repeated dated figures in selectable text only. Unrecognised layouts and images may be missed. No underlying records were checked.",
    review.unreadable.length ? "Pages without readable text: " + review.unreadable.join(", ") : "",
    !review.checks.length
      ? "No supported checks found. Review the original document manually."
      : "Review means the arithmetic differs. Conflict means two figures may refer to the same item. Check definitions, periods and rounding before making edits.",
  ];
  for (const note of notes.filter(Boolean)) {
    for (const line of wrap(note)) {
      draw(line, 10, normal, muted);
      y -= 14;
    }
    y -= 6;
  }
  for (const c of review.checks) {
    const evidence = wrap(c.evidence);
    if (y - 116 - evidence.length * 14 < 54) {
      page = doc.addPage([595, 842]);
      header();
    }
    page.drawLine({ start: { x: 42, y }, end: { x: 553, y }, color: rgb(0.82, 0.85, 0.83) });
    y -= 18;
    draw(
      `${c.status.toUpperCase()}    /    PDF PAGE ${c.page}`,
      10,
      bold,
      c.status === "Match" ? green : rust,
    );
    y -= 18;
    for (const line of wrap(c.title)) {
      draw(line, 10, normal, ink);
      y -= 15;
    }
    for (const line of wrap(
      `Printed: ${c.printed}      ${c.status === "Conflict" ? "Earlier page" : "Calculated"}: ${c.expected}`,
    )) {
      draw(line, 10, bold);
      y -= 16;
    }
    for (const line of evidence) {
      draw(line, 10, normal, muted);
      y -= 14;
    }
    y -= 12;
  }
  const url = URL.createObjectURL(new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "PressureML-" + review.name.replace(/\.pdf$/i, "") + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
