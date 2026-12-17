// Copper and AI tools (ai-tools/index.html): the two ways an AI tool reads Copper, how the AI layer is built and used
// (a drawing, figures.ts, in the order of Sterling's diagram on its page), the MCP server's setup block
// (definitions/setup.ts, with a first prompt), the files for AI tools and what a tool keeps to. The files' notes and the
// rules are read from the committed export (ai/index.json: llms.txt's sections and guidance), so this page and
// llms.txt say the same. A page module (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { mcpServer } from "../../definitions/setup";
import { AI_FILES_URL, LLMS_TXT_URL, REPOSITORY_URL } from "../../definitions/addresses";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { PROMPT_CSS, SETUP_CSS, setupHtml } from "@mcasey10/foundry/site/render/setup";
import { inlineText, local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { FIGURE_SIZE_CSS, aiLayerFigure, figureOutsideArticle } from "./figures";

interface LlmsTxt {
  intro: string;
  guidance: string[];
  sections: { title: string; links: { title: string; url: string; note?: string }[] }[];
}

function aiToolsPage(ctx: SiteContext): string {
  const base = "../";
  const link = (url: string, label: string) => `<a href="${esc(local(url, base))}">${esc(label)}</a>`;
  const llms: LlmsTxt = JSON.parse(readFileSync(resolve(ctx.root, ctx.config.ai!.out, "index.json"), "utf8")).llmsTxt;
  const files = llms.sections
    .map(
      (s) => `<h3>${esc(s.title)}</h3>
  <ul class="files">${s.links.map((l) => `<li>${link(l.url, l.title)}${l.note ? `<span class="files__note">${inlineText(l.note, base)}</span>` : ""}</li>`).join("")}</ul>`
    )
    .join("\n  ");
  // The figure, written by Foundry's article renderer (this page isn't an article), with the CSS its kinds need.
  const figure = figureOutsideArticle(aiLayerFigure(ctx.version), base);
  const main = `<div class="column">
<h1>Copper and AI tools</h1>
<p class="lead">An AI tool builds better screens with Copper when it can look things up: which components exist, what each
is for, which token to use, and the rules that apply. Copper gives AI tools the same information in two ways.</p>
<ul class="routes">
  <li><strong>An MCP server.</strong> One file, registered once with your AI tool for the project that uses Copper. The tool
  calls it while it works. <a href="#set-up">Set it up</a>.</li>
  <li><strong>Files read by URL.</strong> ${link(LLMS_TXT_URL, "llms.txt")} describes Copper and links to
  ${link(`${AI_FILES_URL}index.json`, "the files for AI tools")} (components, tokens, guidelines). Any tool that can fetch a
  web page can read them.</li>
</ul>
<p>Both routes lead to the same files: the server carries a copy of them. An MCP client doesn't read llms.txt, and a tool
reading llms.txt doesn't use the server. Use whichever your tool supports.</p>
${figure.html}
${setupHtml(mcpServer(ctx.version), 2, base)}

<section class="panel" id="files" aria-labelledby="files-title">
  <h2 id="files-title">The files</h2>
  <p>Foundry's <code>export:ai</code> writes the files for AI tools from Copper's definitions and token file, and
  <code>check:ai</code> checks them against both on every push; the same files are in the repository's <code>ai/</code>
  folder. Below is everything llms.txt links, grouped as it
  groups them.</p>
  ${files}
</section>

<section class="panel" id="rules" aria-labelledby="rules-title">
  <h2 id="rules-title">What an AI tool keeps to</h2>
  <p>${inlineText(llms.intro, base)}</p>
  <ul>${llms.guidance.map((g) => `<li>${inlineText(g, base)}</li>`).join("")}</ul>
  <p>The MCP server's instructions say the same to every tool that connects.</p>
</section>
</div>`;
  return renderPage({
    title: "Copper and AI tools",
    description: "How AI tools read Copper: the copper MCP server, with its setup and a first prompt, and the files for AI tools, read by URL.",
    base,
    current: "ai-tools",
    main,
    css: cssRules(SETUP_CSS, PROMPT_CSS, AI_PAGE_CSS, figure.css, FIGURE_SIZE_CSS),
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

/** The page's own rules: one content column, the two routes, and the list of files with a line under each. */
const AI_PAGE_CSS = `
.column p { max-width: 72ch; }
.routes { padding-left: 20px; display: grid; gap: 8px; margin: 0 0 16px; max-width: 72ch; }
.panel h3 { font-size: 14px; margin: 16px 0 8px; }
.files { list-style: none; padding-left: 0; margin: 0 0 12px; }
.files li { margin: 0 0 8px; }
.files__note { display: block; font-size: 13px; color: role(textMuted); }
`;

const page: PageModule = { id: "ai-tools", out: "ai-tools/index.html", build: aiToolsPage };
export default page;
