// Hover styles: fails on a `:hover` in Copper's CSS that isn't inside
//   @media (hover: hover) and (pointer: fine) { … }
// A phone's browser keeps :hover on what was tapped last, so a hover style without the condition stays on a control after
// the finger lifts. The condition is true only where the main way of pointing is a real pointer that can hover. It is
// written one way everywhere, so it can be found, and changed, in one go. Pressed (:active) needs no condition: it ends
// when the finger lifts.
//
// Reads every CSS file under angular/src. A `:hover` in a component's or a page's TypeScript fails too: styles live in the
// CSS file, where this check reads them (the stories force hover by class, so they never need it).
//
// Usage: npm run check:hover
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SOURCE = join(ROOT, "angular", "src");
const CONDITION = "@media (hover: hover) and (pointer: fine)";

const files = readdirSync(SOURCE, { recursive: true }).map(String).filter((file) => /\.(css|html|ts)$/.test(file) && !file.endsWith(".stories.ts")).sort();
/** The text with its comments blanked out, its lines kept, so a line number is the file's. */
const withoutComments = (text, css) => text.replace(css ? /\/\*[\s\S]*?\*\//g : /\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g, (comment) => comment.replace(/[^\n]/g, " "));
const lineOf = (text, at) => text.slice(0, at).split("\n").length;
const squash = (text) => text.replace(/\s+/g, " ").trim();

const problems = [];
let rules = 0;
for (const file of files) {
  const css = file.endsWith(".css");
  const text = withoutComments(readFileSync(join(SOURCE, file), "utf8"), css);
  const name = relative(ROOT, join(SOURCE, file)).replaceAll("\\", "/");
  if (!css) {
    for (const { index } of text.matchAll(/:hover\b/g)) problems.push(`${name}:${lineOf(text, index)}: write this hover style in the component's CSS file`);
    continue;
  }
  // The blocks open at each point, by what stands before their brace: a selector, or a condition.
  const open = [];
  let start = 0;
  for (const { 0: mark, index } of text.matchAll(/[{};]/g)) {
    const before = text.slice(start, index);
    if (mark === "{") {
      const at = before.search(/:hover\b/);
      if (at >= 0) {
        rules++;
        if (!open.includes(CONDITION)) problems.push(`${name}:${lineOf(text, start + at)}: this hover style stays after a tap: put it inside ${CONDITION}`);
      }
      open.push(squash(before));
    } else if (mark === "}") open.pop();
    start = index + 1;
  }
  if (open.length) problems.push(`${name}: its braces don't match, so its hover styles can't be read`);
}
for (const problem of problems) console.error(`  ✗ ${problem}`);
console.log(`Hover styles: ${rules} rules in ${files.filter((file) => file.endsWith(".css")).length} CSS files, each only for a pointer that can hover — ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
