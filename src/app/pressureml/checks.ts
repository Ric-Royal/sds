import Decimal from "decimal.js";

const Exact = Decimal.clone({ precision: 40 });

export type Fragment = { x: number; y: number; str: string; width: number };
export type Finding = {
  page: number;
  title: string;
  printed: string;
  expected: string;
  evidence: string;
  status: "Match" | "Review" | "Conflict";
};
export type Review = { name: string; pages: number; unreadable: number[]; checks: Finding[] };
type Line = { y: number; cells: Fragment[]; text: string };
const number = String.raw`(?:\d{1,3}(?:,\d{3}){1,5}|\d{1,16})(?:\.\d{1,6})?`;
const amount = new RegExp(`^(?:[$£€]|KES|USD)?\\s*(-?${number}|\\(${number}\\))$`, "i");
const total = /^(?:grand\s+)?total(?:s)?$/i;
const format = (n: Decimal) =>
  n
    .toFixed()
    .replace(/\B(?=(?:\d{3})+(?!\d))/g, (s, pos, text) => (text.slice(0, pos).includes(".") ? "" : ","));
const decimal = (s: string) => new Exact(s.replace(/[,)]/g, "").replace("(", "-"));

function lines(items: Fragment[]) {
  const rows: Line[] = [];
  for (const item of items.sort((a, b) => b.y - a.y)) {
    const str = item.str.trim().replace(/−/g, "-");
    if (!str) continue;
    let row = rows[rows.length - 1];
    if (!row || row.y - item.y > 2.5) {
      row = { y: item.y, cells: [], text: "" };
      rows.push(row);
    }

    row.cells.push({ ...item, str });
  }
  for (const row of rows) {
    row.cells.sort((a, b) => a.x - b.x);
    row.text = row.cells
      .map((c) => c.str)
      .join(" ")
      .replace(/\s+/g, " ");
    // Some producers emit the whole row in a single text run.
    if (row.cells.length === 1) {
      if (row.text.length > 300) continue;
      const m = row.text.match(/^([A-Za-z][A-Za-z &-]{0,45}|\d{4})\s+((?:-?[\d,.]+\s+)*-?[\d,.]+)$/);
      if (m && !/[.,]$/.test(row.text)) {
        row.cells = [m[1], ...m[2].split(" ")].map((str, i) => ({
          x: row.cells[0].x + i * 60,
          width: 0,
          y: row.y,
          str,
        }));
      }
    }
  }
  return rows;
}

function sumColumns(rows: Line[], end: number, page: number): Finding[] {
  const last = rows[end];
  const label = last.cells[0];
  if (!total.test(label.str.replace(/:$/, "")) || last.cells.length > 20) return [];
  const columns = last.cells.slice(1).filter((c) => amount.test(c.str));
  if (!columns.length) return [];
  const inputs: Fragment[][] = [];
  let header = "";
  for (let k = end - 1; k >= 0; k--) {
    const row = rows[k];
    if (last.y + 800 < row.y || row.y - rows[k + 1].y > 45 || row.cells.length > 40) return [];
    const first = row.cells[0];
    // Ignore continuations of a notes column, never silently skip a missing amount.
    if (first.x > columns[columns.length - 1].x + columns[columns.length - 1].width + 10) continue;
    if (/\b(?:sub\s*total|total|balance|average)\b/i.test(first.str)) return [];
    if (Math.abs(first.x - label.x) > 18 || !row.cells.slice(1).some((c) => amount.test(c.str))) {
      if (row.cells.length > 1 && row.cells.slice(1).some((c) => /^[\d,().%-]+$/.test(c.str))) return [];
      break;
    }
    const data = row.cells.slice(1);
    if (
      data.every((c) => /^(?:19|20)\d{2}$/.test(c.str)) &&
      (data.length > 1 || /year|period|category|type|item|sector|agency/i.test(first.str))
    )
      break;
    const matched = columns.map((column) =>
      data.find((c) => {
        if (!amount.test(c.str)) return false;
        return [0, 0.5, 1].some((f) => Math.abs(c.x + f * c.width - column.x - f * column.width) <= 7);
      }),
    );
    if (matched.some((c) => !c) || new Set(matched).size !== columns.length) return [];
    inputs.unshift(matched as Fragment[]);
  }
  if (inputs.length < 2 || inputs.length > 40) return [];
  for (let k = end - 1; k >= Math.max(0, end - 55); k--) {
    if (/^table\s+\d+/i.test(rows[k].text)) {
      header = rows[k].text.slice(0, 75);
      break;
    }
  }
  return columns.flatMap((col, i): Finding | Finding[] => {
    const units = [col, ...inputs.map((row) => row[i])].map((cell) =>
      cell.str.match(/^(?:[$£€]|KES|USD)/i)?.[0]?.toUpperCase(),
    );
    if (new Set(units).size > 1) return [];
    const values = inputs.map((row) => decimal(amount.exec(row[i].str)![1]));
    const sum = values.reduce((a, b) => a.plus(b));
    const printed = decimal(amount.exec(col.str)![1]);
    return {
      page,
      title: (header || "Table total") + " · column " + (last.cells.indexOf(col) + 1),
      printed: format(printed),
      expected: format(sum),
      evidence: values.map(format).join(" + ") + " = " + format(sum),
      status: printed.eq(sum) ? "Match" : "Review",
    };
  });
}

// Accept only an explicit percentage and a paired base and end value.
const growth = new RegExp(
  String.raw`\b(increased|rose|grew|decreased|fell|declined)\s+(?:by\s+)?(${number})\s*%\s+from\s+(?:(KES|USD|[$£€])\s*)?(${number})\s*(million|billion|thousand)?\s+to\s+(?:(KES|USD|[$£€])\s*)?(${number})\s*(million|billion|thousand)?(?=\s|[.,;]|$)`,
  "gi",
);
const keyValue = new RegExp(
  String.raw`^([A-Za-z0-9][A-Za-z0-9 /()&-]{2,75}):\s*(?:(KES|USD|[$£€])\s*)?(${number})\s*(%|million|billion|thousand)?\.?$`,
  "i",
);

export function reviewPages(name: string, pages: Fragment[][]): Review {
  const checks: Finding[] = [];
  const unreadable: number[] = [];
  const seen = new Map<string, { page: number; value: string }>();
  pages.forEach((items, index) => {
    const page = index + 1;
    const rows = lines(items);
    if (!rows.length) unreadable.push(page);
    rows.forEach((row, i) => {
      checks.push(...sumColumns(rows, i, page));
      if (row.text.length > 180) return;
      const pair = keyValue.exec(row.text);
      if (!pair || !/\b(?:19|20)\d{2}\b/.test(pair[1])) return;
      const key = [pair[1], pair[2], pair[4]].join(" ").toLowerCase();
      const before = seen.get(key);
      if (before && before.page !== page && !decimal(pair[3]).eq(decimal(before.value))) {
        checks.push({
          page,
          title: pair[1],
          status: "Conflict",
          printed: pair[3],
          expected: before.value,
          evidence: `Page ${before.page} shows ${before.value}. Page ${page} shows ${pair[3]}. Check the scope and source for ${row.text}`,
        });
      } else if (!before) seen.set(key, { page, value: pair[3] });
    });
    const text = rows.map((r) => r.text).join(" ");
    checks.push(...breakdowns(text, page));
    for (const m of text.matchAll(growth)) {
      const [, verb, rate, u, x, scale, v, y, otherScale] = m;
      if (u?.toLowerCase() !== v?.toLowerCase() || scale?.toLowerCase() !== otherScale?.toLowerCase())
        continue;
      const a = decimal(x),
        b = decimal(y);
      if (!a.isPositive() || a.isZero()) continue;
      const direction = /decreased|fell|declined/i.test(verb) ? -1 : 1;
      const stated = decimal(rate).times(direction);
      const actual = b.minus(a).times(100).div(a);
      const places = rate.split(".")[1]?.length ?? 0;
      const shown = format(actual.toDecimalPlaces(Math.max(places, 2))) + "%";
      checks.push({
        page,
        title: "Percentage change",
        status: b.cmp(a) === direction && stated.eq(actual.toDecimalPlaces(places)) ? "Match" : "Review",
        printed: format(stated) + "%",
        expected: shown,
        evidence: `${m[0].trim()} · (${y} - ${x}) / ${x} × 100 = ${shown}`,
      });
    }
  });
  checks.sort((a, b) => Number(a.status === "Match") - Number(b.status === "Match") || a.page - b.page);
  return { name, pages: pages.length, unreadable, checks };
}

const money = new RegExp(
  String.raw`\b(KES|Kshs?\.?|USD|EUR|GBP)\s*(${number})\s+(thousand|million|billion|trillion)\b`,
  "gi",
);
const scale: Record<string, number> = { thousand: 3, million: 6, billion: 9, trillion: 12 };
function breakdowns(text: string, page: number): Finding[] {
  const results: Finding[] = [];
  for (const match of text.matchAll(money)) {
    const rest = text.slice(match.index! + match[0].length, match.index! + match[0].length + 700);
    const lead = rest.match(
      /^[.,: ]{1,4}(?:[a-z ]{0,45}\s)?(?:compris(?:ed|es|ing)|consist(?:ed|s|ing) of|made up of)\b/i,
    );
    if (!lead) continue;
    const body = rest.slice(lead[0].length).replace(/Kshs?\./gi, "KES");
    const end = body.search(/\.(?:\s|$)/);
    if (end < 0) continue;
    const parts = [...body.slice(0, end).matchAll(money)];
    if (parts.length < 2 || parts.length > 12) continue;
    const currency = (unit: string) => unit.toUpperCase().replace(/^KSHS?\.?$/, "KES");
    if (parts.some((p) => currency(p[1]) !== currency(match[1]))) continue;
    const unit = match[3].toLowerCase();
    const sum = parts.reduce(
      (n, p) => n.plus(decimal(p[2]).times(new Exact(10).pow(scale[p[3].toLowerCase()] - scale[unit]))),
      new Exact(0),
    );
    const rounded = sum.toDecimalPlaces(match[2].split(".")[1]?.length ?? 0);
    results.push({
      page,
      title: "Currency breakdown",
      printed: match[0],
      expected: `${currency(match[1])} ${format(rounded)} ${unit}`,
      evidence: parts.map((p) => p[0]).join(" + ") + ` = ${format(sum)} ${unit} before rounding`,
      status: decimal(match[2]).eq(rounded) ? "Match" : "Review",
    });
  }
  return results;
}
