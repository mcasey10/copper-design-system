// Four components up close (deep-dives/<component>/index.html): Fund row, Summary banner, Scenario card and Account
// group, the four whose Figma library pages carry annotations. Each is an article page (@mcasey10/foundry/format/
// article.ts) whose first section holds the live block: the component's story, framed from the built Storybook, beside
// the notes the Figma library's annotation shows (definitions/docs.ts's `annotations`, read when the site builds), as a
// numbered list. The two components wider than the story's column (Fund row, Summary banner) take the full width, and
// their notes are the next section, beside Key settings. On every page Do and don't sits beside Accessibility, and
// Wording beside Who designed it; everything side by side stacks in a window narrower than Foundry's STACK_WIDTH. The
// Fund row's eight files come after, full width: each box opens its file's excerpt, and a closed line opens all eight.
// The article format has no frame block, so the page writes a placeholder paragraph and puts the live block in its place
// (exactly once, or the build stops), and the notes in theirs.
// The framed story follows the page's color theme through Storybook's globals (the story's address names the theme);
// without JavaScript it shows the default theme, Patina. In the menu, the four are the third group, Up close
// (foundry.config.json's site.nav, its item ids the pages' folder names); Start here and How Copper is built link to them too.
// Page modules (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import {
  ACCOUNT_GROUP_URL, BUILT_URL, COPPER_SITE_URL, FUND_ROW_URL, REPOSITORY_URL, SCENARIO_CARD_URL, STORYBOOK_URL, SUMMARY_BANNER_URL,
} from "../../definitions/addresses";
import { COMPONENT_DOCS, storybookDocsId } from "../../definitions/docs";
import { STACK_WIDTH, type ArticlePage, type ArticleSection } from "@mcasey10/foundry/format/article";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { ARTICLE_SCRIPT, articleCss, articleHtml } from "@mcasey10/foundry/site/render/article";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { EXCERPT_CSS } from "@mcasey10/foundry/site/render/excerpt";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { FUND_ROW_EXCERPTS, excerptBlock, excerptProblems } from "./excerpts";
import { fundRowFilesFigure } from "./figures";

/** One deep dive: the component, its page, the story that shows the Figma library's example, and who designed it. */
interface DeepDive {
  /** The component's Figma name, as definitions/docs.ts keys it. */
  name: string;
  /** The page's title. */
  title: string;
  /** The page's address (definitions/addresses.ts). */
  url: string;
  /** The story that shows the annotation's example, and its name in Storybook. */
  story: { id: string; name: string };
  /**
   * The frame's height, in px: the story's own height with Storybook's padding (16 each side), and room for the
   * sideways scroll bar where the story is wider than the frame, at its tallest between 375 and 1280.
   */
  height: number;
  /**
   * A component wider than the story's column beside the notes (the Fund row, the Summary banner): its story takes the
   * full width at every width, and its notes are the next section, beside Key settings. Set by hand; nothing measures it.
   */
  wide?: boolean;
  /** Who designed it, in plain words. */
  credit: string;
  /** Its files: a section after the credit, full width, whose boxes open excerpts read from the repository (`root`). */
  files?: (root: string) => ArticleSection;
}

const DEEP_DIVES: DeepDive[] = [
  {
    name: "Data/Fund row",
    title: "Fund row",
    url: FUND_ROW_URL,
    story: { id: "components-data-fund-row--active", name: "Active" },
    height: 148,
    wide: true,
    credit:
      "I designed the Fund row's structure in an earlier project: three modes, with an on or off setting for everything " +
      "else. I rebuilt it by hand in Figma after Claude Code's versions kept adding variants. Its basic fields followed a " +
      "public investor portal's trade screen; the gains, tax and impact fields, and the row's read-only and editable " +
      "forms, are mine. Claude Code built Copper's version from a written specification, and I set how its labels and " +
      "values line up. The notes under the story are Claude Code's drafts, which I accepted, except the first, which is " +
      "in my words.",
    files: (root) => ({
      id: "files",
      heading: "Its eight files",
      blocks: [
        {
          kind: "paragraph",
          text:
            "The Fund row passes through eight files, from its definition to its entry in the files for AI tools. Each box " +
            "opens an excerpt read from its file when the site is built; the line under the figure opens all eight.",
        },
        fundRowFilesFigure("The Fund row's eight files, numbered in the order How Copper is built follows them. Each box opens its file's excerpt."),
        { kind: "closed", label: "The Fund row through its files", blocks: FUND_ROW_EXCERPTS.map((e, i) => excerptBlock(e(root), i + 1)) },
      ],
    }),
  },
  {
    name: "Data/Summary banner",
    title: "Summary banner",
    url: SUMMARY_BANNER_URL,
    story: { id: "components-data-summary-banner--default", name: "Taxable (default)" },
    height: 156,
    wide: true,
    credit:
      "The Summary banner began as a mockup Claude made in an earlier project, with suggestions about which figures to " +
      "show. I redesigned it, including how each part lays out its values, and the links that open pop-ups. For Copper's " +
      "version, Claude Code drafted the component from my earlier project work, and I reviewed the draft. The notes " +
      "under the story are Claude Code's drafts, which I accepted.",
  },
  {
    name: "Data/Scenario card",
    title: "Scenario card",
    url: SCENARIO_CARD_URL,
    story: { id: "components-data-scenario-card--default", name: "System recommendation (default)" },
    height: 1072,
    credit:
      "I wrote the Scenario card's brief from a design settled over my earlier projects, and Claude Code built it from " +
      "that brief alone, in Angular and as Figma drawing code. In three rounds of review I changed several parts, among " +
      "them the account line under the name, the dots before the mix table's headings, and the fund symbols as links. " +
      "The notes beside the story are Claude Code's drafts, which I accepted; I pointed out that the side notes all " +
      "opened the same way, and accepted Claude Code's rewrite.",
  },
  {
    name: "Data/Account group",
    title: "Account group",
    url: ACCOUNT_GROUP_URL,
    story: { id: "components-data-account-group--traditional-ira-selected", name: "Traditional IRA, selected" },
    height: 124,
    credit:
      "The accordion is mine: in an earlier project I redesigned the sale to start from the amount and opened each " +
      "account's funds in place, where the investor portal I had followed used separate screens. One active account at " +
      "a time, because each account type is taxed differently, and the traditional IRA's badge for its remaining RMD " +
      "were my decisions too. For Copper, Claude Code proposed how the radio, the chevron and the keyboard behave, and " +
      "I chose; the setting that hides the chevron on sale pages is mine. The notes beside the story are Claude Code's " +
      "drafts, which I accepted.",
  },
];

/** The placeholder paragraphs the live block replaces, and the notes on a wide component's page. */
const LIVE = "@@live-story@@";
const NOTES = "@@notes@@";

/** A theme's mode name (Storybook's global) for each value of the page's color attribute. */
function themeNames(ctx: SiteContext): Record<string, string> {
  const modes = (ctx.config.css as { groups: { color: { modes: Record<string, { attribute: { value: string } }> } } }).groups.color.modes;
  return Object.fromEntries(Object.entries(modes).map(([mode, m]) => [m.attribute.value, mode]));
}

/** The numbered notes, as the Figma library's annotation shows them. */
function notesList(d: DeepDive): string {
  const a = COMPONENT_DOCS[d.name].annotations!;
  const note = (n: { note: string }) => `<li>${esc(n.note)}</li>`;
  return a.sideMarkers?.length
    ? `<p class="deep-dive__label">Along the top</p><ol>${a.markers.map(note).join("")}</ol>` +
        `<p class="deep-dive__label">Down the side</p><ol start="${a.markers.length + 1}">${a.sideMarkers.map(note).join("")}</ol>`
    : `<ol>${a.markers.map(note).join("")}</ol>`;
}

/** The live block: the framed story and its caption, beside the numbered notes unless the component is wide. */
function liveBlock(d: DeepDive, base: string, defaultMode: string): string {
  const a = COMPONENT_DOCS[d.name].annotations!;
  const src = `${local(STORYBOOK_URL, base)}iframe.html?id=${d.story.id}&viewMode=story`;
  const notes = `
  <section class="deep-dive__notes" aria-labelledby="notes-title">
    <h3 id="notes-title">The notes</h3>
    ${notesList(d)}
  </section>`;
  return `<div class="deep-dive${d.wide ? " deep-dive--wide" : ""}">
  <figure class="deep-dive__story">
    <div class="deep-dive__frame"><iframe src="${esc(src)}" title="${esc(`${d.title}, ${d.story.name}: the story from Copper's Storybook`)}" height="${d.height}"></iframe></div>
    <figcaption>From Copper's Storybook: the story ${esc(d.story.name)}, which shows what the Figma library's example shows (${esc(a.example)}). It follows this page's color theme; without JavaScript it shows ${esc(defaultMode)}.</figcaption>
  </figure>${d.wide ? "" : notes}
</div>`;
}

function article(d: DeepDive, root: string): ArticlePage {
  const doc = COMPONENT_DOCS[d.name];
  const a = doc.annotations!;
  return {
    title: d.title,
    lead: a.summary,
    sections: [
      {
        id: "live",
        heading: "Live, with its notes",
        blocks: [
          {
            kind: "paragraph",
            text:
              `Status: ${a.status}. The notes are the ones the Figma library's annotation shows beside its example, ` +
              "numbered as its markers are. Each says why a part is the way it is.",
          },
          { kind: "paragraph", text: LIVE },
        ],
      },
      ...(d.wide ? [{ id: "notes", heading: "The notes", blocks: [{ kind: "paragraph" as const, text: NOTES }] }] : []),
      { id: "settings", heading: "Key settings", beside: d.wide, blocks: [{ kind: "list", items: a.settings.map((s) => `${s.property}: ${s.note}`) }] },
      { id: "do-and-dont", heading: "Do and don't", blocks: [{ kind: "list", items: [`Do: ${a.pair.do.note}`, `Don't: ${a.pair.dont.note}`] }] },
      { id: "accessibility", heading: "Accessibility", beside: true, blocks: [{ kind: "list", items: a.accessibility }] },
      { id: "wording", heading: "Wording", blocks: [{ kind: "list", items: a.wording }] },
      { id: "credit", heading: "Who designed it", beside: true, blocks: [{ kind: "paragraph", text: d.credit }] },
      ...(d.files ? [d.files(root)] : []),
      {
        id: "more",
        heading: "More",
        blocks: [
          {
            kind: "links",
            links: [
              { label: `${d.title} in Storybook`, url: `${STORYBOOK_URL}?path=/docs/${storybookDocsId(d.name)}`, note: "Its Docs page and every story, with the toolbar's theme and density." },
              { label: "How Copper is built", url: BUILT_URL, note: "The build that makes Copper, a product team building a screen with it, and the Fund row followed through its files." },
            ],
          },
        ],
      },
    ],
  };
}

/** Follows the page's color theme in the framed story: its address names the theme as Storybook's global. */
const followTheme = (names: Record<string, string>, defaultMode: string) => `
(() => {
  const frame = document.querySelector(".deep-dive iframe");
  if (!frame) return;
  const plain = frame.getAttribute("src");
  const names = ${JSON.stringify(names)};
  const follow = () => {
    const mode = names[document.documentElement.getAttribute("data-theme")] ?? ${JSON.stringify(defaultMode)};
    const src = mode === ${JSON.stringify(defaultMode)} ? plain : plain + "&globals=theme:" + mode;
    if (frame.getAttribute("src") !== src) frame.setAttribute("src", src);
  };
  document.addEventListener("themechange", follow);
  follow();
})();
`;

const DEEP_DIVE_CSS = `
.deep-dive { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 24px; align-items: start; margin: 0 0 24px; }
.deep-dive__story { margin: 0; min-width: 0; }
.deep-dive__frame { border: 1px solid role(border); border-radius: role(radiusMd); background: role(panel); overflow: hidden; }
.deep-dive__frame iframe { display: block; width: 100%; border: 0; }
.deep-dive__story figcaption { margin-top: 8px; font-size: 13px; color: role(textMuted); }
.deep-dive__notes h3 { margin: 0 0 8px; font-size: 16px; line-height: 24px; }
.deep-dive__notes ol { margin: 0 0 12px; padding-left: 24px; }
.deep-dive__notes li { margin: 0 0 8px; }
.deep-dive__label { margin: 0 0 4px; font-size: 13px; color: role(textMuted); }
.article-sections .deep-dive__notes > :last-child { margin-bottom: 0; }
.deep-dive--wide { grid-template-columns: minmax(0, 1fr); }
@media (max-width: ${STACK_WIDTH - 1}px) { .deep-dive { grid-template-columns: minmax(0, 1fr); } }
`;

function deepDivePage(d: DeepDive, ctx: SiteContext): string {
  const base = "../../";
  const names = themeNames(ctx);
  const defaultMode = Object.values(names)[0];
  const doc = COMPONENT_DOCS[d.name];
  if (!doc?.annotations) throw new Error(`deep dives: ${d.name} has no annotations in definitions/docs.ts`);
  const page = article(d, ctx.root);
  let main = articleHtml(page, { base });
  const put = (placeholder: string, html: string) => {
    const parts = main.split(`<p>${placeholder}</p>`);
    if (parts.length !== 2) throw new Error(`deep dives: ${d.title}: the placeholder ${placeholder} isn't there exactly once`);
    main = parts.join(html);
  };
  put(LIVE, liveBlock(d, base, defaultMode));
  if (d.wide) put(NOTES, `<div class="deep-dive__notes">${notesList(d)}</div>`);
  return renderPage({
    title: `${d.title}, up close: Copper`,
    description: `${d.title}, up close: ${doc.description}`,
    base,
    current: menuId(d),
    main,
    // articleCss adds the kinds, the linked boxes and the closed line only where a page uses them (the Fund row's files).
    css: cssRules(articleCss(page), ...(d.files ? [EXCERPT_CSS] : []), DEEP_DIVE_CSS),
    // A box of the Fund row's drawing opens its excerpt in a pop-up (without JavaScript, it goes to the excerpt).
    script: (d.files ? ARTICLE_SCRIPT : "") + followTheme(names, defaultMode),
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

/** A deep dive's menu item id in the Up close group: its folder's name (deep-dives/<id>/). */
const menuId = (d: DeepDive) => d.url.slice(COPPER_SITE_URL.length).split("/")[1];

/** The page modules, in DEEP_DIVES's order. `id` is the page's item in the menu's Up close group. */
export const deepDivePages: PageModule[] = DEEP_DIVES.map((d) => ({
  id: menuId(d),
  out: `${d.url.slice(COPPER_SITE_URL.length)}index.html`,
  build: (ctx: SiteContext) => deepDivePage(d, ctx),
  ...(d.files ? { excerpts: { what: `${d.title}, up close: its files' excerpts (each selector matches once)`, problems: (ctx: SiteContext) => excerptProblems(ctx.root) } } : {}),
}));

/** The four pages' links, for Start here and How Copper is built: each with its component's one-sentence description. */
export const DEEP_DIVE_LINKS = DEEP_DIVES.map((d) => ({ label: `${d.title}, up close`, url: d.url, note: COMPONENT_DOCS[d.name].description }));
