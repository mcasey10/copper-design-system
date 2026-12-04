// Checks that the README's component counts are the ones definitions/components.ts gives: the line componentSummary()
// writes ("36 components: Controls (6), Input (2), … and Navigation (6)"), which the Figma file's Read me draws from the
// same function. The README holds it once, ending in a period; any other "N components" line with another count, or a
// category the definitions don't have, fails too. Prints what it found and exits 1 on a mismatch.
// Needs Node 22.18+ (it imports components.ts with type stripping).
import { readFileSync } from "node:fs";

const { componentSummary, componentCategories } = await import(new URL("../definitions/components.ts", import.meta.url).href);
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
// The README wraps its lines: compare its text with each line break read as a space.
const text = readme.replace(/\n(?!\n)/g, " ");
const want = `${componentSummary()}.`;
const failures = [];
const found = text.split(want).length - 1;
if (found !== 1) failures.push(`the README holds "${want}" ${found} times, not once`);
// Every "<N> components" in the README is the definitions' count.
const total = Number(want.split(" ")[0]);
for (const m of text.matchAll(/\b(\d+) components\b/g)) if (Number(m[1]) !== total) failures.push(`the README says "${m[0]}"; the definitions have ${total}`);
// Every category the README counts, "Name (N)", is one of the definitions', with the same count.
const counts = new Map(componentCategories().map(({ category, count }) => [category, count]));
for (const m of text.matchAll(/\b([A-Z][a-z]+) \((\d+)\)/g)) {
  if (!counts.has(m[1])) failures.push(`the README counts "${m[1]}", which isn't a category in definitions/components.ts`);
  else if (counts.get(m[1]) !== Number(m[2])) failures.push(`the README says ${m[1]} (${m[2]}); the definitions have ${counts.get(m[1])}`);
}
console.log(`definitions/components.ts: ${want}`);
if (failures.length) {
  for (const f of failures) console.log(`FAIL ${f}`);
  process.exit(1);
}
console.log("README.md: the same line, once; check:readme passed");
