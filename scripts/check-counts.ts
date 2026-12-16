// Checks that the figure of Copper's sources on How Copper is built counts the same components as the README: the
// figure's count comes from content/site/counts.ts; the README's is the line check:readme keeps equal to
// componentSummary() ("36 components: Controls (6), …"). Both read definitions/components.ts, so they agree unless one
// of them stops counting the same way. When the site is built (site/how-its-built/index.html), the count the page shows
// is checked too: the counts figure's left-hand "N components" box. Prints what it compared and exits 1 on a mismatch. Run with tsx (Foundry's dependency), at the root.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { componentSummary } from "../definitions/components";
import { copperCounts } from "../content/site/counts";

const root = resolve(import.meta.dirname, "..");
const figure = copperCounts(root).components;
// check:readme's count: the number its line starts with, as the README holds it (lines wrapped, read with spaces).
const line = `${componentSummary()}.`;
const readme = readFileSync(resolve(root, "README.md"), "utf8").replace(/\r\n/g, "\n").replace(/\n(?!\n)/g, " ");
const failures: string[] = [];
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
console.log("check:counts passed");
