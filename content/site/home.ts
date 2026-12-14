// Copper's home page (index.html): what Copper is, in the README's words, its components counted from the definitions,
// its status from the changelog, then where to go by reader. An article page (@mcasey10/foundry/format/article.ts); a
// page module (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { componentSummary } from "../../definitions/components";
import {
  AI_PAGE_URL, BUILT_URL, FIGMA_LIBRARY_URL, FOUNDRY_SITE_URL, INSTALL_URL, LLMS_TXT_URL, REPOSITORY_URL, STORYBOOK_URL, TOKENS_URL,
} from "../../definitions/addresses";
import type { ArticlePage } from "@mcasey10/foundry/format/article";
import { renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { ARTICLE_CSS, articleHtml } from "@mcasey10/foundry/site/render/article";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { DEEP_DIVE_LINKS } from "./deep-dives";

/** The version's line, from the changelog: released with its date, or not yet (its heading says "Unreleased"). */
function status(ctx: SiteContext): string {
  const changelog = readFileSync(resolve(ctx.root, "CHANGELOG.md"), "utf8");
  const heading = new RegExp(`^## \\[${ctx.version.replace(/\./g, "\\.")}\\] - (.+)$`, "m").exec(changelog);
  if (!heading) throw new Error(`home: CHANGELOG.md has no heading for ${ctx.version}`);
  const placeholder = ctx.config.release?.placeholder ?? "Unreleased";
  return heading[1].trim() === placeholder
    ? `Version ${ctx.version} isn't released yet. Until it is, nothing is published: the package, the MCP server and the ` +
        "Figma library are built from the repository."
    : `Version ${ctx.version}, released ${heading[1].trim()}.`;
}

function article(ctx: SiteContext): ArticlePage {
  return {
    title: "Copper",
    lead:
      "A design system for investment account screens, in two color themes: design tokens, a Figma library, the same " +
      "components in Angular, and files and an MCP server for AI tools, all from one set of definitions.",
    sections: [
      {
        id: "what-copper-is",
        heading: "What Copper is",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Copper is a design system built with Foundry. Its two light themes share one type scale, one spacing " +
              "scale and one set of sizes, and differ only in color. Reference is modeled on a public investor " +
              "portal's visual language, as measured from a working prototype, with a few colors adjusted where they " +
              "fell short of WCAG contrast. Patina, the default, is Copper's own theme: Claude proposed its palette, " +
              "and I accepted it unchanged. Every text and background pair the color roles define is checked for " +
              "contrast in both themes.",
          },
          { kind: "paragraph", text: `It has ${componentSummary()}.` },
          { kind: "paragraph", text: status(ctx) },
        ],
      },
      {
        id: "design",
        heading: "If you design screens",
        blocks: [
          {
            kind: "links",
            links: [
              { label: "Components", url: STORYBOOK_URL, note: "Every component running in the browser, with its Docs page: what it is for, when to use it and when not, and every variant, in both themes." },
              { label: "Tokens", url: TOKENS_URL, note: "Every color in both themes, every space, size and text style, and the contrast of every text and background pair." },
              { label: "The Figma library", url: FIGMA_LIBRARY_URL, note: "Built in Figma by Copper's plugin, from the same definitions. Not on Figma Community yet: the plugin is in the repository." },
            ],
          },
        ],
      },
      {
        id: "engineer",
        heading: "If you build screens in Angular",
        blocks: [
          {
            kind: "links",
            links: [
              { label: "Install copper-angular", url: INSTALL_URL, note: "The package in your Angular application: install it, add its two stylesheets, use a component." },
              { label: "Components", url: STORYBOOK_URL, note: "Each component's inputs, outputs and stories, with the toolbar's theme and density." },
              { label: "Tokens", url: TOKENS_URL, note: "The custom property behind every token, and the class for every text style: the only styling that's public." },
            ],
          },
        ],
      },
      {
        id: "ai",
        heading: "If you use an AI coding tool",
        blocks: [
          {
            kind: "links",
            links: [
              { label: "Copper and AI tools", url: AI_PAGE_URL, note: "Set up the copper MCP server for your project, try a first prompt, and see the files AI tools read." },
              { label: "llms.txt", url: LLMS_TXT_URL, note: "The plain-text entry point, for a tool that reads by URL." },
            ],
          },
        ],
      },
      {
        id: "how-its-made",
        heading: "If you want to know how it's made",
        blocks: [
          {
            kind: "links",
            links: [
              { label: "How Copper is built", url: BUILT_URL, note: "Copper's two builds, what each one makes, and one component followed through its files." },
              { label: "Foundry's site", url: FOUNDRY_SITE_URL, note: "The method Copper is built with, and how a team keeps a design system with it. Not published yet." },
              { label: "The repository", url: REPOSITORY_URL, note: "Every source file, the checks, and the changelog." },
            ],
          },
          { kind: "paragraph", text: "Four components up close, each running live beside the notes on why it is the way it is:" },
          { kind: "links", links: DEEP_DIVE_LINKS },
        ],
      },
    ],
  };
}

function homePage(ctx: SiteContext): string {
  return renderPage({
    title: "Copper",
    description: "Copper, a design system for investment account screens, in two color themes, from one set of definitions.",
    base: "",
    current: "home",
    main: articleHtml(article(ctx), { base: "" }),
    css: ARTICLE_CSS,
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

const page: PageModule = { id: "home", out: "index.html", build: homePage };
export default page;
