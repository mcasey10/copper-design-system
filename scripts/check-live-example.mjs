// The website's Live example (example/) keeps what a visitor did when they switch the site's theme. On the built site, in
// headless Chrome, with a real mouse and keyboard: Compact chosen in the app's Demo settings, a sale built by hand with its
// first fund's amount typed over; then the page's own switch, to each theme and back. After each, the app shows the theme, and
// the amount and the density are still there. It fails if the page's script (Foundry's FRAME_THEME_JS, with inPlace) is gone,
// since the app then keeps its first theme, or opens the app again, since the sale is then lost.
// check:site changes the theme of the same page too, but the app it changes has nothing in it to lose.
//
// Usage: npm run check:live-example   (needs the built site: npm run site first)
// Chrome: CHROME_PATH, or the usual install location. Needs Node 22 or later (it uses Node's own WebSocket).
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { startChrome } from "@mcasey10/foundry/lib/chrome.mjs";

const SITE = resolve(import.meta.dirname, "../site");
const TYPED = "$12,000.00";
if (!existsSync(join(SITE, "example/index.html"))) {
  console.error("site/example/ is missing. Run `npm run site` first.");
  process.exit(1);
}

// ------------------------------------------------------------ a static server for the built site

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^[/\\]+/, "");
  const file = join(SITE, /(^|[/\\])$/.test(path) ? join(path, "index.html") : path);
  try {
    const body = readFileSync(file);
    response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));

// ------------------------------------------------------------ Chrome, driven over the DevTools protocol

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const chrome = startChrome({ name: "live", width: 1440, height: 1000 });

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
    const { result } = await send("Runtime.evaluate", { expression, returnByValue: true });
    if (result?.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? "evaluation failed");
    return result?.result?.value;
  };
  return { send, evaluate };
}

// In the page: the app's document, and the middle of a control by what it is and its name, in the page's own pixels.
const HELPERS = `
  window.app = () => document.querySelector(".frame-main iframe")?.contentDocument;
  window.middleOf = (kind, name) => {
    const inPage = kind === "switch";
    const doc = inPage ? document : app();
    const shown = (e) => e.checkVisibility() && e.getClientRects().length > 0;
    const named = (e) => (e.getAttribute("aria-label") ?? [...(e.labels ?? [])].map((l) => l.textContent).join(" ") ?? "").trim();
    const el =
      kind === "field" ? [...doc.querySelectorAll("input")].find((e) => shown(e) && named(e).startsWith(name)) :
      kind === "radio" ? [...doc.querySelectorAll("label")].find((e) => shown(e) && e.querySelector("input[type=radio]") && e.textContent.trim() === name) :
      [...doc.querySelectorAll("button")].find((e) => shown(e) && (e.getAttribute("aria-label") ?? e.textContent).trim() === name);
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    const r = el.getBoundingClientRect(), f = inPage ? { left: 0, top: 0 } : document.querySelector(".frame-main iframe").getBoundingClientRect();
    return { x: f.left + r.left + r.width / 2, y: f.top + r.top + r.height / 2 };
  };
  window.state = () => {
    const doc = app(), root = doc?.documentElement;
    return {
      theme: root?.getAttribute("data-theme") ?? "patina",
      density: root?.classList.contains("cu-density-compact") ? "Compact" : "Default",
      amount: [...(doc?.querySelectorAll("input") ?? [])].some((i) => i.value === ${JSON.stringify(TYPED)}),
    };
  };
`;

const problems = [];
let switched = 0;
try {
  const tab = await openTab();
  await tab.send("Page.enable");
  await tab.send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await tab.send("Page.addScriptToEvaluateOnNewDocument", { source: HELPERS });
  await tab.send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/example/` });

  const until = async (what, read, limit = 10000) => {
    for (const end = Date.now() + limit; Date.now() < end; await sleep(100)) {
      const value = await read().catch(() => null);
      if (value) return value;
    }
    throw new Error(`${what} in ${limit / 1000} seconds`);
  };
  const press = async (kind, name, limit) => {
    const find = () => tab.evaluate(`middleOf(${JSON.stringify(kind)}, ${JSON.stringify(name)})`);
    await until(`no ${kind} "${name}" to press`, find, limit);
    await sleep(150); // what the last press opened or closed has settled, and the control is where it stays
    const { x, y } = await until(`no ${kind} "${name}" to press`, find);
    const mouse = { x, y, button: "left", clickCount: 1 };
    await tab.send("Input.dispatchMouseEvent", { type: "mousePressed", ...mouse });
    await tab.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...mouse });
  };
  const enter = async () => {
    const k = { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 };
    await tab.send("Input.dispatchKeyEvent", { type: "keyDown", ...k, text: "\r" });
    await tab.send("Input.dispatchKeyEvent", { type: "keyUp", ...k });
  };
  const fill = async (name, value) => {
    await press("field", name);
    await until(`"${name}" doesn't take the focus`, () => tab.evaluate(`app().activeElement?.tagName === "INPUT" && (app().activeElement.select(), true)`));
    await tab.send("Input.insertText", { text: value });
  };

  // What the visitor does.
  await press("button", "Demo settings", 30000);
  await press("radio", "Compact");
  await press("button", "Done");
  await fill("How much would you like to sell?", "25000");
  await press("button", "Get recommendation");
  await press("radio", "Manual");
  await fill("Sell amount,", TYPED.replace(/\D/g, "").slice(0, -2));
  await enter();
  const before = await until(`the sale by hand doesn't show ${TYPED} in Compact`, async () => {
    const s = await tab.evaluate("state()");
    return s.amount && s.density === "Compact" ? s : null;
  });
  if (before.theme !== "patina") problems.push(`the app opens in ${before.theme}, not in the default theme, patina`);

  // The page's own switch, to the other theme, back, and once more.
  for (const theme of ["Reference", "Patina", "Reference"]) {
    await press("switch", theme);
    await sleep(1500); // an app that was opened again has drawn its first screen by now
    const s = await tab.evaluate("state()");
    const lost = [
      s.theme === theme.toLowerCase() ? "" : `the app shows ${s.theme}`,
      s.amount ? "" : "the sale in progress is gone",
      s.density === "Compact" ? "" : "the density chosen in Demo settings is gone",
    ].filter(Boolean);
    if (lost.length) problems.push(`after the page's switch to ${theme}, ${lost.join(", and ")}`);
    else switched++;
  }
} catch (error) {
  problems.push(String(error.message ?? error).split("\n")[0]);
} finally {
  chrome.kill();
  server.close();
}

for (const problem of problems) console.error(`  ✗ ${problem}`);
console.log(`Live example: a sale in progress and the Compact density, through ${switched} of 3 theme switches on the page — ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
