import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewPages } from "../src/app/pressureml/checks.ts";

function page(...rows) {
  return rows.flatMap((row, i) =>
    row.split("|").map((str, j) => ({ str, x: 60 + j * 90, y: 760 - i * 20, width: 30 })),
  );
}
function check(...pages) {
  return reviewPages("test.pdf", pages).checks;
}

test("year headers are excluded from column totals", () => {
  const result = check(page("Offence|2023|2024", "A|120|200", "B|77|37", "Total|197|237"));
  assert.deepEqual(
    result.map((r) => r.status),
    ["Match", "Match"],
  );
});
test("finds a wrong column across multi-line notes", () => {
  const result = check(
    page(
      "Agency|Year|Notes",
      "A|66|open",
      "||continued",
      "B|71|closed",
      "C|154|open",
      "D|83|closed",
      "E|84|open",
      "Total|457",
    ),
  );
  assert.equal(result[0].expected, "458");
  assert.equal(result[0].status, "Review");
});
test("separates years from data and ranks mismatches first", () => {
  const result = check(
    page(
      "Period|Reports|Analysed",
      "2022|10,159|459",
      "2023|11,079|301",
      "2024|7,802|398",
      "Total|29,040|1,098",
    ),
  );
  assert.deepEqual(
    result.map((r) => r.expected),
    ["1,158", "29,040"],
  );
});
test("handles decimal amounts and negatives without floating point drift", () => {
  assert.equal(check(page("A|0.1", "B|0.2", "C|(0.05)", "Total|0.25"))[0].status, "Match");
});
test("does not combine currencies, missing amounts or subtotals", () => {
  assert.equal(check(page("A|USD 10", "B|KES 20", "Total|KES 30")).length, 0);
  assert.equal(check(page("A|10", "B|-", "C|20", "D|30", "Total|60")).length, 0);
  assert.equal(check(page("A|10", "Subtotal|10", "C|20", "D|30", "Total|60")).length, 0);
});
test("uses the printed precision to compare changes and shows the calculation", () => {
  const r = check(
    page(
      "Sales increased by 15% from KES 8 million to KES 9 million.",
      "Orders declined by 29.6% from 11,079 to 7,802.",
    ),
  );
  assert.equal(r[0].expected, "12.5%");
  assert.equal(r[1].status, "Match");
  assert.equal(
    check(page("Sales rose by 2% from 0 to 10.", "Sales fell 4% from USD 20 to KES 19.")).length,
    0,
  );
});
test("holds conflicting dated labels across pages only in identical units", () => {
  const result = check(page("2024 income: USD 2"), page("2024 income: USD 3"), page("2024 income: KES 4"));
  assert.equal(result.length, 1);
  assert.equal(result[0].status, "Conflict");
  assert.equal(result[0].page, 2);
});
test("normalises a currency breakdown and rounds only the sum", () => {
  const r = check(
    page(
      "The total was Kshs. 7.016 trillion. These reports comprised Kshs. 6.976 trillion, Kshs. 997.03 million and Kshs. 39.30 billion.",
    ),
  );
  assert.equal(r[0].status, "Match");
  assert.match(r[0].evidence, /7.01629703/);
});
test("unsupported pages do not become successful checks", () => {
  const result = reviewPages("scan.pdf", [[], page("No table here.")]);
  assert.deepEqual(result.unreadable, [1]);
  assert.deepEqual(result.checks, []);
});

for (const [caption, status] of [
  [
    "Average rent fell by 0% from 4,238.37 to 4,242.11.",
    "Review"
  ],
  [
    "Average rent rose by 0% from 4,238.37 to 4,242.11.",
    "Match"
  ],
  [
    "Fuel fell by 0.0% from 227.85 to 227.85.",
    "Review"
  ],
  [
    "Onions fell by 0.82% from 122.37 to 123.37.",
    "Review"
  ],
  [
    "Onions rose by 0.8% from 122.37 to 123.37.",
    "Match"
  ],
  [
    "Prices rose by 0.00% from 100 to 99.998.",
    "Review"
  ],
  [
    "Prices fell by 0.00% from 100 to 99.998.",
    "Match"
  ],
  [
    "Prices rose by 0.5% from 100 to 99.5.",
    "Review"
  ],
  [
    "Prices fell by 0.5% from 100 to 99.5.",
    "Match"
  ],
  [
    "Prices rose by 50% from 20 to 30.",
    "Match"
  ],
  [
    "Prices rose by 1% from 100 to 100.",
    "Review"
  ]
]) {
  test(caption, () => {
    const result = check(page(caption));
    assert.equal(result.length, 1);
    assert.equal(result[0].status, status);
  });
}
