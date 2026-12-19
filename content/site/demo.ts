// Watch it build (demo/index.html), in the form of Sterling's: the session in which an AI tool built Vantage's screens, from
// docs/demo/session.json (the request's opening, each call to the copper MCP server with its answer shortened, the session's
// notes; npm run demo:extract writes it from the transcript, which is never committed, and check:demo-session checks it). In
// order: the request, the session step by step in Copper's phases, the draft as delivered, and what its review changed, a
// commit each, with whose each finding was. The counts and times are read from the record. The design pictures the session
// had are private, so the page says what they are and shows none; its two pictures are the draft's own screen, from the
// Storybook of the commit that delivered it. A page module (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  BUILT_URL, COPPER_SITE_URL, DEMO_PAGE_URL, EXAMPLE_PAGE_URL, REPOSITORY_URL, STORYBOOK_URL, commitUrl, historyUrl, repositoryFileUrl,
} from "../../definitions/addresses";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { REPLAY_CSS, demoEvent, phases, requestParagraph, withCode, type DemoEvent, type DemoSession } from "@mcasey10/foundry/site/render/replay";
import { STEPPER_CSS, STEPS_CSS, STEPS_JS, stepItem } from "@mcasey10/foundry/site/render/stepper";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { SCREENS_STORY_ID } from "./example";

const RECORD = "docs/demo/session.json";
/** Vantage's folder, and the commit that holds the AI's draft as delivered. */
const VANTAGE_FOLDER = "angular/src/examples/vantage";
const DELIVERED = "bbbd74a";

/** The date is written by hand: check:sample-data allows no locale call in content/, part of which the Figma plugin bundles. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The phases the replay steps through, in order. A call to the MCP server goes to the phase for its tool. */
const PHASES = [
  { id: "app", title: "Looking at the app", text: "The empty app's files, and the package's README." },
  { id: "lists", title: "What Copper has", text: "The list of components, and the list of guidelines and patterns." },
  { id: "guidelines", title: "The guidelines", text: "Every guideline section: the rules that hold across the components." },
  { id: "patterns", title: "The patterns", text: "Every pattern: how the parts of a screen go together." },
  { id: "tokens", title: "The tokens", text: "What each collection of tokens holds." },
  { id: "components", title: "The components", text: "Each component: what it's for, and how it's used in Angular." },
  { id: "given", title: "What it was given", text: "The tax engine, the sample data and the design pictures, and the request again." },
  { id: "package", title: "Reading the package", text: "The installed package's types and built code, mostly through shell commands." },
  { id: "writing", title: "Writing the screens", text: "The wording, the sale and the app's state, the shared parts, then the screens and the dialogs. It wrote most of the files through the shell." },
  { id: "checking", title: "Checking them", text: "A build, then the app opened in a headless Chrome it started itself, its figures compared with the request's, and what it found corrected." },
] as const;
type PhaseId = (typeof PHASES)[number]["id"];

const mcpPhase = (tool: string): PhaseId =>
  tool.startsWith("list_") ? "lists" : tool === "get_pattern" ? "patterns" : tool === "get_guideline" ? "guidelines" : tool.startsWith("get_token") ? "tokens" : "components";

/**
 * Each event's phase, but a note's (which goes with what follows it): a call to the MCP server by its tool; another tool call
 * by when it happened, and, before the first file was written, by what it read: the package (its components, its sources and
 * the server's data) or what the session was given. The checking starts at the first rebuild, when every screen was written.
 */
function phaseOf(events: DemoEvent[]): (e: DemoEvent) => PhaseId {
  const first = (what: string, test: (e: DemoEvent) => boolean) => {
    const found = events.find(test);
    if (!found) throw new Error(`${RECORD}: no event ${what}, so the replay's phases don't fit it`);
    return found.at;
  };
  const firstMcp = first("calls the MCP server", (e) => e.kind === "mcp");
  const firstWrite = first("writes a file", (e) => e.kind === "tool" && /\bwrite\b/i.test(e.what ?? ""));
  const firstCheck = first("rebuilds the app", (e) => e.kind === "tool" && /\brebuild\b/i.test(e.what ?? ""));
  const ofPackage = /Copper|MCP|component|sources|exported/;
  return (e: DemoEvent): PhaseId =>
    e.kind === "mcp" ? mcpPhase(e.tool ?? "")
    : e.at < firstMcp ? "app"
    : e.at < firstWrite ? (ofPackage.test(e.what ?? "") ? "package" : "given")
    : e.at < firstCheck ? "writing"
    : "checking";
}

/** One change after the draft: what changed, what found it, whose the finding was and why, and its commit. */
interface Change {
  what: string;
  found: string;
  owner: string;
  commit: string;
}

/** What the review changed, in the order of the commits: every commit since the draft that changed the app for a finding. */
const CHANGES: Change[] = [
  { what: "Two comments in the code no longer quote the sample data.", found: "The sample data check", owner: "Copper: its kit didn't give the session that rule.", commit: "984b13f" },
  { what: "The app's styles no longer use custom properties of its own.", found: "The CSS check", owner: "Foundry, which Copper is built with: its check didn't know an app's own properties. It does now.", commit: "bb8d974" },
  { what: "Demo settings says which date the demo is set on.", found: "First look", owner: "The request: it didn't ask for it.", commit: "aff6627" },
  { what: "After Recalculate, the focus goes back to the amount.", found: "First look", owner: "Copper: its guidance doesn't say where the focus goes when a button disables itself.", commit: "e35bed3" },
  { what: "In Breakdown, the net taxable gain is its figure alone, not a sum.", found: "First look", owner: "The design: its pictures show the sum.", commit: "5aa4688" },
  { what: "A fund's sentence leaves out the whole sale's tax.", found: "First look", owner: "The design: its pictures have it.", commit: "be07a04" },
  { what: "The Sell & Rebalance tab and menu item lead back from \"Not in this example\" without losing the sale.", found: "First look", owner: "The request: it didn't say what they do from that page.", commit: "432598a" },
  { what: "Switch to Automated mode? has its three answers in one row.", found: "First look", owner: "Copper: its Dialog had no place for a third button. In code, it has one now.", commit: "07eac3c" },
  { what: "Wait & save shows only when the sale takes shares from a lot worth waiting for, with what waiting saves on those shares.", found: "First look", owner: "The request: it asked for the whole lot's saving.", commit: "8e7c053" },
  { what: "The sell amount's focus ring is whole in the Compact density.", found: "First look", owner: "Copper: its Fund row has no place for a coach mark, and the app's way round covered the ring.", commit: "02eb13c" },
  { what: "The Wait & save badge shows with a fund's lots closed too.", found: "Second look", owner: "The design: it had the badge on an open fund only.", commit: "75531ad" },
  { what: "Scenario Analysis's cards have a heading over them, for screen readers.", found: "The accessibility check", owner: "Copper: its Scenario card's heading was always level 3, and nothing said so. The app sets its level now, and needs no heading over the cards.", commit: "377a50a" },
  { what: "The sell amount's focus ring is clear of its label.", found: "A look at the live example", owner: "Copper: its Fund row drew the ring over the label, so the component changed.", commit: "a32a613" },
];

/** The session's report up to its examples: its first two sentences. */
function reportOpening(report: string): string {
  const [opening, rest] = report.split(/\s+For example:/);
  if (rest === undefined) throw new Error(`${RECORD}: the report's opening no longer ends before "For example:"`);
  return opening;
}

function demoPage(ctx: SiteContext): string {
  const base = "../";
  const data = JSON.parse(readFileSync(resolve(ctx.root, RECORD), "utf8")) as DemoSession;
  const link = (url: string, label: string) => `<a href="${esc(local(url, base))}">${esc(label)}</a>`;
  const s = data.session;
  const [year, month, day] = s.date.split("-").map(Number);
  const date = `${MONTHS[month - 1]} ${day}, ${year}`;
  const mcp = data.events.filter((e) => e.kind === "mcp");
  const others = data.events.filter((e) => e.kind === "tool").length;
  // The first run of calls to the server: up to the first one that asks again for something already answered.
  const answers = mcp.map((e) => `${e.tool} ${e.answer}`);
  const repeats = mcp.length - new Set(answers).size;
  const firstRun = mcp.slice(0, mcp.length - repeats);
  if (new Set(answers.slice(0, firstRun.length)).size !== firstRun.length) throw new Error(`${RECORD}: the repeated calls aren't the last ones, as the page says`);
  const byPhase = phases(data.events, PHASES.map((p) => p.id), phaseOf(data.events));
  const steps = PHASES.map((p, i) => {
    const events = byPhase.get(p.id)!;
    if (!events.length) throw new Error(`${RECORD}: the phase "${p.title}" has no events`);
    const calls = events.filter((e) => e.kind === "mcp").length;
    return stepItem({
      id: `step-${i + 1}`,
      title: p.title,
      text: `${esc(p.text)}${calls ? ` ${calls} ${calls === 1 ? "call" : "calls"} to the MCP server: open one to see its answer.` : ""}`,
      body: `<ol class="events">${events.map(demoEvent).join("\n")}</ol>`,
    });
  });
  const picture = (theme: string) => {
    const name = theme.toLowerCase();
    return (
      `<img class="for-${name}" src="delivered-${name}.png" width="1440" height="1000" alt="Vantage's Automated screen as delivered, in the ${esc(theme)} theme: the ` +
      "total to sell, the band that sums up the sale, the taxable account open with the two funds the tool recommends selling, the " +
      `two IRAs closed under it, and Review order.">`
    );
  };
  const fullSize = (theme: string) => `<a class="for-${theme.toLowerCase()}" href="delivered-${theme.toLowerCase()}.png">Open it full size</a>`;
  const main = `<div class="column">
<h1>Watch it build: an AI tool builds Vantage with Copper</h1>
<p class="lead">Vantage is Copper's sample product, a tool for selling from an investment account. Claude Code was asked to
build all of its screens in one session. Copper supplied the components and the guidance. The design, the sample data and the
tax engine came from the user's earlier app; Claude Code drafted the request from the user's product documents, and the user
reviewed it. Claude Code did the building.</p>
<p>This page replays the session: the request, what it looked up, what it built, and what the user's review changed
afterwards.</p>
<ul class="facts">
  <li>${esc(s.tool)}, ${esc(s.model)}, ${esc(s.mode)} mode, ${esc(date)}</li>
  <li>${(s.durationSeconds / 60).toFixed(1)} minutes from the request to the finished app</li>
  <li>${mcp.length + others} steps: ${mcp.length} calls to the copper MCP server, ${firstRun.length} of them in the first ${firstRun.at(-1)!.at} seconds, and ${others} with its other tools</li>
  <li>No replies from the user along the way</li>
</ul>
<p class="try-it"><a class="try-it__link" href="${esc(local(EXAMPLE_PAGE_URL, base))}">Try the live example</a></p>

<section class="panel" id="request" aria-labelledby="request-title">
  <h2 id="request-title">The request</h2>
  <blockquote class="request">${data.request.opening.split(/\n\s*\n/).map(requestParagraph).join("")}</blockquote>
  <p>${link(repositoryFileUrl(data.request.full), "The whole request")} goes on to every screen, dialog and state, the
  product's rules, and what the investor can do. It says what is on each screen and leaves the look, and how each control
  behaves, to Copper.</p>
  <p>With it, the session had an empty Angular app, the copper-angular package, the copper MCP server, the product's tax
  engine, the sample data (three accounts, seven holdings and 43 lots, all fictional) and 88 pictures of the design. The
  pictures are of the user's earlier app, and aren't published.</p>
</section>

<section class="panel" id="session" aria-labelledby="session-title">
  <h2 id="session-title">What it did</h2>
  <p>Step by step. Times are from the request. Quotations are the session's own notes. The answers are shown
  ${esc(data.answersLabel.replace(/^A/, "a"))}; they aren't regenerated from today's server. Of its calls to the server, the last ${repeats} repeat earlier ones: each is in the step
  for what it asked, at its own time.</p>
  <ol class="steps">
${steps.join("\n")}
  </ol>
</section>

<section class="panel" id="draft" aria-labelledby="draft-title">
  <h2 id="draft-title">What it built</h2>
  <p>Its report began:</p>
  <blockquote class="request report"><p>${withCode(reportOpening(data.report))}</p></blockquote>
  <p>The report went on to what the request asks for at the end: the Copper components it used, the MCP tools it found most
  useful, the gaps it found in Copper, and its guesses. It named one part that falls short of the request: with three
  scenarios saved, Duplicate can still be pressed, because Copper's menu can't disable an item.</p>
  <figure class="shot">
    <div class="shot-frame">${ctx.modes.map(picture).join("")}</div>
    <figcaption>The Automated screen as delivered, in commit ${link(commitUrl(DELIVERED), DELIVERED)}: the AI's files as they
    came, with one import path changed. One thing the review changed shows here: each fund's sentence ends with the whole
    sale's estimated tax. ${ctx.modes.map(fullSize).join("")}.</figcaption>
  </figure>
</section>

<section class="panel" id="review" aria-labelledby="review-title">
  <h2 id="review-title">What the review changed</h2>
  <p>The user reviewed the draft in the running app. The first look gave nine findings: three were the request's, two the
  design's and three Copper's, and one was no fault. None was the draft's: a finding counts as the draft's only when Copper's
  guidance clearly covers it and the session had read it.</p>
  <p>Three checks, a second look and a look at the live example found five more. Each change is a commit of its own,
  and the draft's commit stays as it was delivered.</p>
  <div class="table-wrap">
  <table class="changes">
    <thead><tr><th scope="col">What changed</th><th scope="col">Found by</th><th scope="col">Whose it was</th><th scope="col">Commit</th></tr></thead>
    <tbody>
${CHANGES.map((c) => `<tr><td>${esc(c.what)}</td><td>${esc(c.found)}</td><td>${esc(c.owner)}</td><td>${link(commitUrl(c.commit), c.commit)}</td></tr>`).join("\n")}
    </tbody>
  </table>
  </div>
</section>

<section class="panel" id="try" aria-labelledby="try-title">
  <h2 id="try-title">Try it</h2>
  <p>${link(EXAMPLE_PAGE_URL, "The live example")} is today's Vantage, with everything the review changed.
  ${link(`${STORYBOOK_URL}?path=/story/${SCREENS_STORY_ID}`, "Every screen in Storybook")} opens each one on its own.
  ${link(historyUrl(VANTAGE_FOLDER), "Vantage's history")} has every commit, and
  ${link(`${BUILT_URL}#build-2`, "How Copper is built")} shows where a build like this one fits.</p>
</section>
</div>`;
  return renderPage({
    title: "Watch it build: Copper",
    description: "An AI tool builds Vantage with Copper: the request, every call to the copper MCP server, the draft, and what its review changed.",
    base,
    current: "demo",
    main,
    css: cssRules(STEPS_CSS, STEPPER_CSS, DEMO_PAGE_CSS, REPLAY_CSS),
    script: STEPS_JS,
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

/** The page's own rules. A picture shows in its own theme; without a choice, or without JavaScript, the default, Patina. */
const DEMO_PAGE_CSS = `
.facts { display: flex; flex-wrap: wrap; gap: 4px 24px; padding: 0; margin: 0 0 8px; list-style: none; color: role(textMuted); font-size: 13px; }
.try-it { margin: 16px 0 0; }
.try-it__link { display: inline-block; font-weight: 600; padding: 6px 14px; border: 1px solid role(accent); border-radius: role(radiusSm); text-decoration: none; }
.try-it__link:hover { background: role(hover); }
.request { margin: 0 0 16px; padding: 12px 16px; border-left: 3px solid role(accent); background: role(hover); }
.request p { margin: 0 0 8px; }
.request p:last-child { margin: 0; }
.shot { margin: 16px 0 0; }
.shot-frame { border: 1px solid role(border); border-radius: role(radiusMd); overflow: hidden; }
.shot img { display: block; width: 100%; height: auto; }
.shot figcaption { margin-top: 8px; font-size: 13px; color: role(textMuted); }
.shot .for-reference { display: none; }
:root[data-theme="reference"] .shot .for-patina { display: none; }
:root[data-theme="reference"] .shot img.for-reference { display: block; }
:root[data-theme="reference"] .shot a.for-reference { display: inline; }
.changes { min-width: 680px; }
.changes th, .changes td { vertical-align: top; }
.changes th:last-child, .changes td:last-child { white-space: nowrap; }
`;

const page: PageModule = {
  id: "demo",
  out: `${DEMO_PAGE_URL.slice(COPPER_SITE_URL.length)}index.html`,
  build: demoPage,
  copies: (ctx) => ctx.modes.map((mode): [string, string] => [`docs/demo/delivered-${mode.toLowerCase()}.png`, `demo/delivered-${mode.toLowerCase()}.png`]),
};
export default page;
