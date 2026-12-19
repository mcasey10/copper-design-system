// check:a11y in parts, for CI's parallel jobs (the a11y jobs in .github/workflows/ci.yml). Each part is Foundry's
// check:a11y as it is, run once for each component's stories (or each page of the examples' and Foundations') the part
// holds; the parts come from the built Storybook's own index, so a new story is in one without a list to keep.
//
//   node scripts/a11y-parts.mjs <k>/<n>    runs part k of n, and writes what it ran, from each run's report:
//                                          dist/a11y/part-<k>.json (every story, theme and density)
//   node scripts/a11y-parts.mjs compare    reads every part's file and fails unless, together, they ran every story of the
//                                          built Storybook in every theme and density exactly once. Lists each part's stories
//
// How the stories are dealt out: those of one component (the story id up to "--") stay together; the largest group goes first,
// each to the part with the fewest stories so far. Every part works out the same deal, since they read the same index.
// On one computer `npm run check:a11y` runs every story at once, and is all you need.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (file) => JSON.parse(readFileSync(resolve(root, file), "utf8"));
const { storybook, folder } = read("foundry.config.json").targets.angular;
const index = join(storybook.static, "index.json");
const OUT = resolve(root, "dist/a11y");

if (!existsSync(resolve(root, index))) {
  console.error(`${index} is missing. Run npm run build-storybook in ${folder}/ first.`);
  process.exit(1);
}
const stories = Object.values(read(index).entries).filter((e) => e.type === "story").map((e) => e.id).sort();
const groupOf = (id) => id.slice(0, id.indexOf("--") + 2);

/** The groups of part k of n (from 1). Throws if a group's name would also run another group's stories. */
function groupsOf(k, n) {
  const groups = new Map();
  for (const id of stories) groups.set(groupOf(id), [...(groups.get(groupOf(id)) ?? []), id]);
  for (const [group, ids] of groups) {
    const runs = stories.filter((id) => id.includes(group)).length;
    if (runs !== ids.length) throw new Error(`"${group}" is also in other stories' ids (${runs} stories, not ${ids.length}): check:a11y would run them twice`);
  }
  const parts = Array.from({ length: n }, () => ({ size: 0, groups: [] }));
  for (const [group, ids] of [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))) {
    const least = parts.reduce((a, b) => (b.size < a.size ? b : a));
    least.groups.push(group);
    least.size += ids.length;
  }
  return parts[k - 1].groups;
}

function runPart(k, n) {
  const groups = groupsOf(k, n);
  const report = resolve(root, storybook.a11y.report);
  const foundry = join(dirname(createRequire(import.meta.url).resolve("@mcasey10/foundry/package.json")), "bin/foundry.mjs");
  const ran = [];
  const failed = [];
  for (const group of groups) {
    console.log(`\n${group.slice(0, -2)} (part ${k} of ${n})`);
    rmSync(report, { force: true });
    const { status } = spawnSync(process.execPath, [foundry, "check:a11y", group], { cwd: resolve(root, folder), stdio: "inherit" });
    if (status !== 0) failed.push(group.slice(0, -2));
    if (existsSync(report)) for (const { story, theme, density } of read(storybook.a11y.report)) ran.push({ story, theme, density });
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, `part-${k}.json`), JSON.stringify({ part: k, of: n, ran }, null, 1) + "\n");
  console.log(`\nPart ${k} of ${n}: ${new Set(ran.map((r) => r.story)).size} stories of ${groups.length} components and pages, ${ran.length} runs${failed.length ? `; NOT CLEAN: ${failed.join(", ")}` : ", all clean"}`);
  return failed.length || !ran.length ? 1 : 0;
}

function compare() {
  const files = existsSync(OUT) ? readdirSync(OUT).filter((f) => /^part-\d+\.json$/.test(f)) : [];
  const parts = files.map((f) => JSON.parse(readFileSync(join(OUT, f), "utf8"))).sort((a, b) => a.part - b.part);
  const problems = [];
  const n = parts[0]?.of ?? 0;
  if (!n) problems.push("no part's file in dist/a11y/");
  for (let k = 1; k <= n; k++) if (!parts.some((p) => p.part === k)) problems.push(`part ${k} of ${n} is missing`);
  for (const p of parts) if (p.of !== n) problems.push(`part ${p.part} is one of ${p.of}, not of ${n}`);

  const tokens = read("tokens/tokens.json");
  const key = (r) => `${r.story} (${r.theme}, ${r.density})`;
  const want = new Set(stories.flatMap((story) => tokens.color.$modes.flatMap((theme) => tokens.density.$modes.map((density) => key({ story, theme, density })))));
  const times = new Map();
  for (const p of parts) {
    const ids = [...new Set(p.ran.map((r) => r.story))].sort();
    console.log(`Part ${p.part} of ${p.of}: ${ids.length} stories, ${p.ran.length} runs`);
    for (const group of new Set(ids.map(groupOf))) console.log(`  ${group.slice(0, -2)}: ${ids.filter((id) => groupOf(id) === group).map((id) => id.slice(group.length)).join(", ")}`);
    for (const r of p.ran) times.set(key(r), [...(times.get(key(r)) ?? []), p.part]);
  }
  for (const run of want) if (!times.has(run)) problems.push(`no part ran ${run}`);
  for (const [run, by] of times) {
    if (!want.has(run)) problems.push(`part ${by.join(", ")} ran ${run}, which isn't in the built Storybook`);
    else if (by.length > 1) problems.push(`${run} ran ${by.length} times (parts ${by.join(", ")})`);
  }
  for (const p of problems.slice(0, 40)) console.error(`  ✗ ${p}`);
  console.log(`${stories.length} stories in the built Storybook, ${want.size} runs wanted (every theme and density); ${parts.length} parts ran ${times.size} of them: ${problems.length ? `${problems.length} problem(s)` : "each exactly once"}.`);
  return problems.length ? 1 : 0;
}

const what = process.argv[2] ?? "";
const part = /^(\d+)\/(\d+)$/.exec(what);
if (what === "compare") process.exit(compare());
if (!part || Number(part[1]) < 1 || Number(part[1]) > Number(part[2])) {
  console.error("Usage: node scripts/a11y-parts.mjs <k>/<n> | compare");
  process.exit(2);
}
process.exit(runPart(Number(part[1]), Number(part[2])));
