// Checks the counts figure on How Copper is built. Every pair the figure shows (content/site/counts.ts's countPairs: the
// components, the variants, the text styles and the colors with their themes) is compared, the two sides of each
// counted from their own files: on the left the specifications (definitions/components.ts, tokens/tokens.json), on the
// right the Figma drawing code's component files, the Angular sources' @Component classes and the committed files for
// AI tools. Then the figure's component count against the README's: the line check:readme keeps equal to
// componentSummary() ("36 components: Controls (6), …"). When the site is built (site/how-its-built/index.html), the
// count the page shows is checked too: the counts figure's left-hand "N components" box. Prints what it compared and
// exits 1 on a mismatch. Run with tsx (Foundry's dependency), at the root.
// `--root <folder>` reads the files from another folder holding the same paths (the specifications' definitions are
// always this repository's): a copy with one count changed shows the check failing.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { componentSummary } from "../definitions/components";
import { copperCounts, countPairProblems, countPairs } from "../content/site/counts";

const at = process.argv.indexOf("--root");
const root = at > 0 ? resolve(process.argv[at + 1]) : resolve(import.meta.dirname, "..");
const counts = copperCounts(root);
const pairs = countPairs(counts);
const failures: string[] = countPairProblems(pairs);
for (const p of pairs) console.log(`${p.what}: ${p.left.shown} (${p.left.file}); ${p.right.map((r) => `${r.shown} (${r.file})`).join("; ")}`);
const figure = counts.components;
// check:readme's count: the number its line starts with, as the README holds it (lines wrapped, read with spaces).
const line = `${componentSummary()}.`;
const readme = readFileSync(resolve(root, "README.md"), "utf8").replace(/\r\n/g, "\n").replace(/\n(?!\n)/g, " ");
if (!readme.includes(line)) failures.push(`the README doesn't hold check:readme's line "${line}" (run npm run check:readme)`);
const readmeCount = Number(line.split(" ")[0]);
if (figure !== readmeCount) failures.push(`the figure counts ${figure} components; check:readme's line says ${readmeCount}`);
const page = resolve(root, "site/how-its-built/index.html");
let shown = "not built";
if (existsSync(page)) {
  const html = readFileSync(page, "utf8");
  const found = [...html.matchAll(/>(\d+) components</g)].map((m) => Number(m[1]));
  shown = found.length ? found.join(", ") : "none";
  if (found.length !== 1) failures.push(`site/how-its-built/index.html shows "N components" ${found.length} times in its figure, not once`);
  else if (found[0] !== readmeCount) failures.push(`site/how-its-built/index.html's figure shows ${found[0]} components; check:readme's line says ${readmeCount}`);
}
console.log(`figure (content/site/counts.ts): ${figure} components; check:readme's line: ${readmeCount}; the built page's figure: ${shown}`);
if (failures.length) {
  for (const f of failures) console.log(`FAIL ${f}`);
  process.exit(1);
}
console.log(`check:counts passed: ${pairs.reduce((n, p) => n + p.right.length, 0)} pairs in ${pairs.length} rows, and the README's count`);
