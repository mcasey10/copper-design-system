// Four components up close (deep-dives/<component>/index.html): Fund row, Summary banner, Scenario card and Account
// group, the four whose Figma library pages carry annotations. Each is an article page (@mcasey10/foundry/format/
// article.ts) whose first section holds the live block: the component's story, framed from the built Storybook, beside
// the notes the Figma library's annotation shows (definitions/docs.ts's `annotations`, read when the site builds), as a
// numbered list; side by side at wide widths, one above the other under 900px. The two components wider than the
// story's column (Fund row, Summary banner) take the full width at every width, their notes below. The article format
// has no frame block, so the page writes a placeholder paragraph and puts the live block in its place (exactly once, or the build stops).
// The framed story follows the page's color theme through Storybook's globals (the story's address names the theme);
// without JavaScript it shows the default theme, Patina. In the menu, the four are the third group, Up close
// (foundry.config.json's site.nav, its item ids the pages' folder names); Start here and How Copper is built link to them too.
// Page modules (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import {
  ACCOUNT_GROUP_URL, BUILT_URL, COPPER_SITE_URL, FUND_ROW_URL, REPOSITORY_URL, SCENARIO_CARD_URL, STORYBOOK_URL, SUMMARY_BANNER_URL,
} from "../../definitions/addresses";
import { COMPONENT_DOCS, storybookDocsId } from "../../definitions/docs";
import type { ArticlePage, ArticleSection } from "@mcasey10/foundry/format/article";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { ARTICLE_CSS, articleHtml } from "@mcasey10/foundry/site/render/article";
import { cssRules } from "@mcasey10/foundry/site/render/css";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";
import { FIGURE_DETAIL_CSS, FIGURE_OUTLINE_CSS, FUND_ROW_FILES_ALT, fundRowFilesDrawing, outlineFigures } from "./figures";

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
   * full width at every width, its notes below, so the notes describe what's in view.
   */
  wide?: boolean;
  /** Who designed it, in plain words. */
  credit: string;
  /**
   * Sections after the notes' own, before the credit. A figure in them goes through `fig` (figures.ts's outlineFigures),
   * since its drawing marks its kinds of box by Copper's outline classes.
   */
  more?: (fig: ReturnType<typeof outlineFigures>) => ArticleSection[];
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
      "values line up. The notes beside the story are Claude Code's drafts, which I accepted, except the first, which is " +
      "in my words.",
    more: (fig) => [
      {
        id: "files",
        heading: "Its eight files",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The Fund row passes through eight files, from its definition to its entry in the files for AI tools. How " +
              "Copper is built shows each one, with an excerpt read from the file.",
          },
          fig.block({ svg: fundRowFilesDrawing(), caption: "The Fund row's eight files, numbered in the order How Copper is built follows them.", alt: FUND_ROW_FILES_ALT }),
          { kind: "links", links: [{ label: "The Fund row through its files", url: `${BUILT_URL}#fund-row`, note: "Each file, with an excerpt read from it when the site is built." }] },
        ],
      },
    ],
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
      "beside the story are Claude Code's drafts, which I accepted.",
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

/** The placeholder paragraph the live block replaces. */
const LIVE = "@@live-story@@";

/** A theme's mode name (Storybook's global) for each value of the page's color attribute. */
function themeNames(ctx: SiteContext): Record<string, string> {
  const modes = (ctx.config.css as { groups: { color: { modes: Record<string, { attribute: { value: string } }> } } }).groups.color.modes;
  return Object.fromEntries(Object.entries(modes).map(([mode, m]) => [m.attribute.value, mode]));
}

/** The live block: the framed story and its caption, beside the numbered notes. */
function liveBlock(d: DeepDive, base: string, defaultMode: string): string {
  const a = COMPONENT_DOCS[d.name].annotations!;
  const src = `${local(STORYBOOK_URL, base)}iframe.html?id=${d.story.id}&viewMode=story`;
  const note = (n: { note: string }) => `<li>${esc(n.note)}</li>`;
  const notes = a.sideMarkers?.length
    ? `<p class="deep-dive__label">Along the top</p><ol>${a.markers.map(note).join("")}</ol>` +
      `<p class="deep-dive__label">Down the side</p><ol start="${a.markers.length + 1}">${a.sideMarkers.map(note).join("")}</ol>`
    : `<ol>${a.markers.map(note).join("")}</ol>`;
  return `<div class="deep-dive${d.wide ? " deep-dive--wide" : ""}">
  <figure class="deep-dive__story">
    <div class="deep-dive__frame"><iframe src="${esc(src)}" title="${esc(`${d.title}, ${d.story.name}: the story from Copper's Storybook`)}" height="${d.height}"></iframe></div>
    <figcaption>From Copper's Storybook: the story ${esc(d.story.name)}, which shows what the Figma library's example shows (${esc(a.example)}). It follows this page's color theme; without JavaScript it shows ${esc(defaultMode)}.</figcaption>
  </figure>
  <section class="deep-dive__notes" aria-labelledby="notes-title">
    <h3 id="notes-title">The notes</h3>
    ${notes}
  </section>
</div>`;
}

function article(d: DeepDive, fig: ReturnType<typeof outlineFigures>): ArticlePage {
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
      { id: "settings", heading: "Key settings", blocks: [{ kind: "list", items: a.settings.map((s) => `${s.property}: ${s.note}`) }] },
      { id: "do-and-dont", heading: "Do and don't", blocks: [{ kind: "list", items: [`Do: ${a.pair.do.note}`, `Don't: ${a.pair.dont.note}`] }] },
      { id: "accessibility", heading: "Accessibility", blocks: [{ kind: "list", items: a.accessibility }] },
      { id: "wording", heading: "Wording", blocks: [{ kind: "list", items: a.wording }] },
      ...(d.more?.(fig) ?? []),
      { id: "credit", heading: "Who designed it", blocks: [{ kind: "paragraph", text: d.credit }] },
      {
        id: "more",
        heading: "More",
        blocks: [
          {
            kind: "links",
            links: [
              { label: `${d.title} in Storybook`, url: `${STORYBOOK_URL}?path=/docs/${storybookDocsId(d.name)}`, note: "Its Docs page and every story, with the toolbar's theme and density." },
              { label: "How Copper is built", url: BUILT_URL, note: "Copper's two builds, and the Fund row followed through its files." },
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
.deep-dive__story figcaption { margin-top: 8px; font-size: 13px; color: role(textMuted); max-width: 72ch; }
.deep-dive__notes h3 { margin: 0 0 8px; font-size: 16px; line-height: 24px; }
.deep-dive__notes ol { margin: 0 0 12px; padding-left: 24px; }
.deep-dive__notes li { margin: 0 0 8px; }
.deep-dive__label { margin: 0 0 4px; font-size: 13px; color: role(textMuted); }
.deep-dive--wide { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 899px) { .deep-dive { grid-template-columns: minmax(0, 1fr); } }
`;

function deepDivePage(d: DeepDive, ctx: SiteContext): string {
  const base = "../../";
  const names = themeNames(ctx);
  const defaultMode = Object.values(names)[0];
  const doc = COMPONENT_DOCS[d.name];
  if (!doc?.annotations) throw new Error(`deep dives: ${d.name} has no annotations in definitions/docs.ts`);
  const fig = outlineFigures(base);
  const main = fig.fill(articleHtml(article(d, fig), { base }));
  const placeholder = `<p>${LIVE}</p>`;
  if (main.split(placeholder).length !== 2) throw new Error(`deep dives: ${d.title}: the live block's placeholder isn't there exactly once`);
  return renderPage({
    title: `${d.title}, up close: Copper`,
    description: `${d.title}, up close: ${doc.description}`,
    base,
    current: menuId(d),
    main: main.replace(placeholder, liveBlock(d, base, defaultMode)),
    // The outline colors only where a figure uses them (the Fund row's files), so the other pages are as they were.
    css: cssRules(ARTICLE_CSS, DEEP_DIVE_CSS, ...(d.more ? [FIGURE_OUTLINE_CSS, FIGURE_DETAIL_CSS] : [])),
    script: followTheme(names, defaultMode),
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
}));

/** The four pages' links, for Start here and How Copper is built: each with its component's one-sentence description. */
export const DEEP_DIVE_LINKS = DEEP_DIVES.map((d) => ({ label: `${d.title}, up close`, url: d.url, note: COMPONENT_DOCS[d.name].description }));
