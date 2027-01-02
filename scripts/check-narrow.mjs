// Narrow pages: opens every story tagged `narrow` on pages the size of a phone (320 × 568, 390 × 844, and 844 × 390 on its
// side), in both themes, in headless Chrome, and fails on
//   - a page that scrolls sideways;
//   - an accessibility violation: axe on the story, with the rules check:a11y turns off turned off here too
//     (targets.angular.storybook.a11y.disabledRules in foundry.config.json);
//   - a control at the touch size (Size `lg`) that is under 44 × 44 pixels;
//   - a story that doesn't render, or whose own test fails at that size.
// check:a11y opens every story in one window, 1024 wide, so none of this shows there: a story in a narrow box isn't a page.
//
// Then it taps: every control on those stories, and on the stories tagged `tap` (a component that isn't for a phone's page
// but moves focus after a tap), is tapped with a real touch on a phone's page, and it fails if a focus ring shows afterwards
// on anything but a field (angular/src/focus/move-focus.ts says why none should). Controls a tap brings up, such as a
// dialog's buttons, are tapped too.
//
// Which stories: the tag is in the story's file, `tags: ["narrow"]`, and the built Storybook lists it, so there is no list of
// stories to keep. Nor can one be forgotten: every component with a touch size must show a control of that size on a story
// tagged `narrow`, or the check fails and names it. A component has a touch size when its Size has `lg` and its
// documentation says "lg is the touch size" (ai/components.json, written from definitions/): Dialog's lg is only a width.
// Which controls: in each of those components drawn at lg (its class ends in --lg), every button, link and field is measured;
// a checkbox or radio with the label around it, since a tap anywhere on the label reaches it.
//
// Usage: npm run check:narrow                        (needs the built Storybook: npm run build-storybook in angular/ first)
//        npm run check:narrow -- --only <text>       stories whose id holds the text
//        npm run check:narrow -- --add "<css>"       adds CSS to every page, to see a fault being caught
// Chrome: CHROME_PATH, or the usual install location. Needs Node 22 or later (it uses Node's own WebSocket).
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize, resolve } from "node:path";
import { startChrome } from "@mcasey10/foundry/lib/chrome.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const PAGES = [[320, 568], [390, 844], [844, 390]];
const THEMES = ["Patina", "Reference"];
const TARGET = 44;
const TABS = 6;

const readJson = (file) => JSON.parse(readFileSync(resolve(ROOT, file), "utf8"));
const config = readJson("foundry.config.json");
const { storybook } = config.targets.angular;
const site = resolve(ROOT, storybook.static);
if (!existsSync(join(site, "index.json"))) {
  console.error(`${storybook.static}/ is missing. Run npm run build-storybook in ${config.targets.angular.folder}/ first.`);
  process.exit(1);
}
const option = (name) => {
  const at = process.argv.indexOf(name);
  return at < 0 ? "" : (process.argv[at + 1] ?? "");
};
const only = option("--only");
const added = option("--add");

const tagged = (...tags) => Object.values(readJson(join(storybook.static, "index.json")).entries).filter((e) => e.type === "story" && tags.some((tag) => e.tags?.includes(tag)) && e.id.includes(only));
const stories = tagged("narrow");
// The components with the touch size, and the selector each has in Angular.
const withTouch = readJson("ai/components.json").components.filter(
  (c) => c.figma.variantProperties.some((p) => p.name === "Size" && p.values.includes("lg")) && /\blg is the touch size\b/.test(c.details)
);
const jobs = [
  ...stories.flatMap((story) => PAGES.flatMap(([width, height]) => THEMES.map((theme) => ({ story, width, height, theme })))),
  ...tagged("narrow", "tap").map((story) => ({ story, width: 390, height: 844, theme: THEMES[0], taps: true })),
];
if (!jobs.length && !withTouch.length) {
  console.log("Narrow pages: no component has a touch size, and no story is tagged narrow. Nothing to check.");
  process.exit(0);
}

// ------------------------------------------------------------ a static server for the built Storybook

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff" };
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^[/\\]+/, "") || "index.html";
  try {
    const body = readFileSync(join(site, path));
    response.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream", "cache-control": "max-age=600" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;

// ------------------------------------------------------------ Chrome, driven over the DevTools protocol

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const chrome = startChrome({ name: "narrow", width: 1024, height: 900 });

// In the page before Storybook loads: how the story ends, its own test included (as Foundry's check:interactions reads it).
const LISTEN = `
  window.__end = null;
  (function listen() {
    const channel = window.__STORYBOOK_ADDONS_CHANNEL__;
    if (!channel) return setTimeout(listen, 5);
    const end = (how) => { window.__end ??= how; };
    channel.on("storyFinished", (e) => end(e?.status === "success" ? "ok" : "its test finished with status " + e?.status));
    for (const name of ["playFunctionThrewException", "storyThrewException", "storyErrored"])
      channel.on(name, (e) => end(String(e?.message ?? e?.title ?? e).split("\\n")[0]));
  })();
`;

// In the page: how far it scrolls sideways and what sticks out, and the size of each control at the touch size.
const MEASURE = `(() => {
  const root = document.documentElement, wide = Math.max(root.scrollWidth, document.body.scrollWidth) - innerWidth;
  const name = (e) => e.tagName.toLowerCase() + [...e.classList].map((c) => "." + c).join("");
  const out = wide > 0 ? [...document.querySelectorAll("#storybook-root *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5) : [];
  const controls = new Map();
  const HOSTS = ${JSON.stringify(withTouch.map((c) => c.angular.selector).join(", ") || "none")};
  for (const at of document.querySelectorAll("#storybook-root [class*='--lg']")) {
    const host = at.closest(HOSTS);
    if (!host || ![...at.classList].some((c) => /^${config.tokens.prefix}-[a-z-]+--lg$/.test(c))) continue;
    const KIND = "button, a[href], input, select, textarea, summary, [role=button], [role=link], [tabindex='0']";
    for (const e of [...(at.matches(KIND) ? [at] : []), ...at.querySelectorAll(KIND)]) {
      const wrap = e.matches("input[type=checkbox], input[type=radio]") ? e.closest("label") : null;
      const boxes = [e, wrap].filter(Boolean).filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect());
      if (!boxes.length) continue;
      controls.set(e, {
        of: host.tagName.toLowerCase(),
        what: name(wrap ?? e) + " \\"" + (e.getAttribute("aria-label") || [...(e.labels ?? [])].map((l) => l.textContent).join(" ") || e.textContent).trim().replace(/\\s+/g, " ").slice(0, 40) + "\\"",
        width: Math.max(...boxes.map((b) => b.width)),
        height: Math.max(...boxes.map((b) => b.height)),
      });
    }
  }
  return { page: innerWidth + " × " + innerHeight, wide, out: out.filter((e) => !out.some((o) => o !== e && e.contains(o))).slice(0, 3).map(name), controls: [...controls.values()] };
})()`;

// In the page: the next control to tap and where (one not tapped yet, that a finger reaches now), and, after a tap, the
// control that shows a focus ring, if it isn't one a person types in.
const NEXT = `(() => {
  const tapped = (window.__tapped ??= (addEventListener("click", (e) => { if (e.target.closest?.("a[href]")) e.preventDefault(); }, true), new Set()));
  for (const e of document.querySelectorAll("#storybook-root :is(button, a[href], input, select, textarea)")) {
    if (tapped.has(e) || e.disabled || !e.checkVisibility()) continue;
    const at = e.matches("input[type=checkbox], input[type=radio]") ? (e.closest("label") ?? e) : e;
    at.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
    const box = at.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    const hit = document.elementFromPoint(x, y);
    if (!hit || !(at.contains(hit) || hit.contains(at))) continue;
    tapped.add(e);
    return { x, y, what: (e.getAttribute("aria-label") || at.textContent).trim().replace(/\\s+/g, " ").slice(0, 40) };
  }
  return null;
})()`;
const RING = `(() => {
  const e = document.activeElement;
  if (!e || e === document.body || !e.matches(":focus-visible") || e.matches("textarea, select, [contenteditable], input:not([type=checkbox]):not([type=radio])")) return "";
  return e.tagName.toLowerCase() + " \\"" + (e.getAttribute("aria-label") || e.labels?.[0]?.textContent || e.textContent).trim().replace(/\\s+/g, " ").slice(0, 40) + "\\"";
})()`;
const MOST_TAPS = 40;

const axeSource =readFileSync(createRequire(createRequire(import.meta.url).resolve("@mcasey10/foundry/package.json")).resolve("axe-core/axe.min.js"), "utf8");
const AXE = `axe.run(document.getElementById("storybook-root"), { rules: ${JSON.stringify(Object.fromEntries(storybook.a11y.disabledRules.map((rule) => [rule, { enabled: false }])))} })
  .then((results) => results.violations.map((v) => v.id + " [" + v.impact + "]: " + v.help + ", at " + v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join("; ")))`;

async function openTab() {
  const target = await (await fetch(`${await chrome.devtools()}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => (socket.addEventListener("open", done, { once: true }), socket.addEventListener("error", () => fail(new Error("Chrome's DevTools didn't answer")), { once: true })));
  let id = 0;
  const waiting = new Map();
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    waiting.get(message.id)?.(message);
    waiting.delete(message.id);
  });
  const send = (method, params = {}) => new Promise((done) => (waiting.set(++id, done), socket.send(JSON.stringify({ id, method, params }))));
  const evaluate = async (expression) => {
    const { result } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result?.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? "evaluation failed");
    return result?.result?.value;
  };
  await send("Page.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: LISTEN });
  return { send, evaluate, close: () => socket.close() };
}

const measured = new Map(); // selector → how many of its controls were measured
let taps = 0;

/** Taps the story's controls one after another with a finger and returns where a focus ring showed, in words. */
async function tapAll(tab) {
  if (await tab.evaluate(`matchMedia("(hover: hover) and (pointer: fine)").matches`)) return ["the page isn't a phone's: its pointer can hover"];
  const found = [];
  for (let i = 0; ; i++) {
    const at = await tab.evaluate(NEXT);
    if (!at) return found;
    if (i === MOST_TAPS) return [...found, `more than ${MOST_TAPS} controls to tap: raise MOST_TAPS`];
    await tab.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x, y: at.y }] });
    await tab.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    // A menu moves focus a frame after it opens, and a dialog's close event comes a moment after it closes.
    await sleep(150);
    taps++;
    const ring = await tab.evaluate(RING);
    if (ring) found.push(`a focus ring shows after a tap on "${at.what}": on ${ring}`);
  }
}

/** Opens one story on one page in one theme and returns what is wrong, in words. */
async function check(tab, { story, width, height, theme, taps: tapped = false }) {
  await tab.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: tapped });
  await tab.send("Emulation.setTouchEmulationEnabled", { enabled: tapped });
  await tab.send("Page.navigate", { url: `${origin}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}` });
  let end = null;
  for (const limit = Date.now() + 30000; !end && Date.now() < limit; await sleep(100)) {
    end = await tab.evaluate(`location.search.includes(${JSON.stringify(`id=${story.id}&`)}) ? window.__end : null`).catch(() => null);
  }
  if (end !== "ok") return [end ?? "it didn't finish in 30 seconds"];
  if (added) await tab.evaluate(`{ const s = document.createElement("style"); s.textContent = ${JSON.stringify(added)}; document.head.append(s); }`);
  // Fonts, and the forced focus and hover states, settle just after the story renders.
  await tab.evaluate("document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 350)))");
  const shown = await tab.evaluate(`document.documentElement.getAttribute("data-theme")`);
  if (shown !== theme.toLowerCase()) return [`it shows the theme ${shown}, not ${theme}`];
  if (tapped) return tapAll(tab);

  const found = [];
  const page = await tab.evaluate(MEASURE);
  if (page.page !== `${width} × ${height}`) found.push(`the page is ${page.page}`);
  if (page.wide > 0) found.push(`the page scrolls sideways, by ${page.wide} px (${page.out.join("; ")})`);
  for (const c of page.controls) {
    measured.set(c.of, (measured.get(c.of) ?? 0) + 1);
    if (c.width < TARGET - 0.01 || c.height < TARGET - 0.01) found.push(`a touch target is ${+c.width.toFixed(1)} × ${+c.height.toFixed(1)}, under ${TARGET} × ${TARGET}: ${c.what} in ${c.of}`);
  }
  await tab.evaluate(axeSource);
  // Storybook's own Accessibility panel runs axe when a story renders, and axe runs one check at a time.
  for (let attempt = 0; ; attempt++) {
    try {
      return [...found, ...(await tab.evaluate(AXE))];
    } catch (error) {
      if (attempt >= 40 || !String(error.message).includes("already running")) throw error;
      await sleep(250);
    }
  }
}

const problems = [];
let clean = 0;
try {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: Math.min(TABS, queue.length) }, async () => {
      const tab = await openTab();
      for (let job = queue.shift(); job; job = queue.shift()) {
        const found = await check(tab, job).catch((error) => [String(error.message ?? error).split("\n")[0]]);
        if (!found.length) clean++;
        for (const what of found) problems.push(`${job.story.title} › ${job.story.name} (${job.taps ? "tapped" : `${job.width} × ${job.height}`}, ${job.theme}): ${what}`);
      }
      tab.close();
    })
  );
} finally {
  chrome.kill();
  server.close();
}

if (!only) {
  for (const { name, angular } of withTouch) {
    if (!measured.has(angular.selector)) problems.push(`${name} has a touch size (lg), and no story tagged narrow shows it: give one that does tags: ["narrow"]`);
  }
}
for (const problem of problems.sort()) console.error(`  ✗ ${problem}`);
const controls = [...measured].map(([selector, count]) => `${selector} ${count}`).sort().join(", ");
console.log(`Narrow pages: ${stories.length} stories × ${PAGES.map((p) => p.join(" × ")).join(", ")} × ${THEMES.length} themes, and ${jobs.filter((job) => job.taps).length} tapped: ${clean} of ${jobs.length} clean — ${problems.length} problem(s). Touch targets measured: ${controls || "none"}. Taps: ${taps}.`);
if (!taps && !only) {
  console.error("  ✗ nothing was tapped");
  process.exit(1);
}
process.exit(problems.length ? 1 : 0);
