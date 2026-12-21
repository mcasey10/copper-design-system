// Data/Scenario card's stories. The Docs text, controls, defaults and the actions come from the definitions, the contract
// and the documentation registry, through Foundry's Angular story helpers. Every figure is fictional, from
// definitions/sample.ts (scenarioCard): the three sample scenarios, three ways to raise the same amount from the taxable
// account: the system's recommendation, tax-first (Scenario 1), and two custom ones (Scenarios 2 and 3). Each card's
// Breakdown opens its own breakdown, placed in its breakdown slot as the Summary banner's stories place the banner's.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor, within } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { scenarioCard, scenarioValues, type ScenarioKey } from "../../../definitions/sample";
import {
  ACTIONS, BREAKDOWN_LABEL, FUND_COLUMNS, MIX_COLUMNS, PRIORITIES, SCENARIO_ACTIONS, SECTION_TITLES, SUMMARY_LINES, badgeOf, menuLabel, scenarioBreakdown,
  type ScenarioSummary,
} from "../../../definitions/scenario";
import { breakdownLines, EFFECTIVE_RATE_LABEL } from "../../../definitions/words";
import { breakdownSpans } from "../stories/breakdown";
import { ScenarioCard } from "./scenario-card";

const NAME = "Data/Scenario card";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const KEYS: ScenarioKey[] = ["recommended", "stocksOnly", "withReserves"];
const CARDS = KEYS.map((k) => scenarioCard(k));
/** A card's whole account as the card writes it: its name, a space, its masked number. */
const ACCOUNTS = CARDS.map((c) => `${c.accountName} ${c.accountNumber}`);
const [DUPLICATE, DELETE] = SCENARIO_ACTIONS;

/** What a card's Breakdown opens, placed in its breakdown slot: its breakdown's lines, the tax in bold, the rate last, muted. */
const breakdownOf = (summary: ScenarioSummary) => `<div breakdown class="cu-story-breakdown">${breakdownSpans(scenarioBreakdown(summary))}</div>`;

/** A card's inputs bound from the story's props (`cards[i]`). */
const bind = (i: number) =>
  `[mode]="cards[${i}].mode" [name]="cards[${i}].name" [accountName]="cards[${i}].accountName" [accountNumber]="cards[${i}].accountNumber" [priority]="cards[${i}].priority ?? 'Tax-first'" ` +
  `[funds]="cards[${i}].funds" [summary]="cards[${i}].summary" [mix]="cards[${i}].mix" [narrative]="cards[${i}].narrative"`;
/** Card i, with what its Breakdown opens. */
const card = (i: number) => `<cu-scenario-card ${bind(i)}>${breakdownOf(CARDS[i].summary)}</cu-scenario-card>`;

const meta: Meta<ScenarioCard> = {
  title: "Components/Data/Scenario card",
  component: ScenarioCard,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ScenarioCard] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: {
    ...angularArgTypes(def, CONTRACT[NAME]),
    // A choice, like Mode, shown only when Mode is automated: the priority applies to an automated scenario only.
    priority: {
      control: "select",
      options: [...PRIORITIES],
      if: { arg: "mode", eq: "automated" },
      description: "The optimization priority, in the badge. Applies only when mode is automated.",
      table: { type: { summary: PRIORITIES.map((p) => `"${p}"`).join(" | ") } },
    },
  },
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    ...CARDS[0],
    duplicate: fn(),
    remove: fn(),
    edit: fn(),
    reviewOrder: fn(),
    fundPress: fn(),
  },
  // The card alone fills the canvas's width, its tables, words and bars with it.
  render: (args) => ({ props: args, template: `<cu-scenario-card ${argsToTemplate(args)}>${breakdownOf(args.summary)}</cu-scenario-card>` }),
};
export default meta;
type Story = StoryObj<ScenarioCard>;

/** Scenario 1, the system's recommendation (tax-first), filling the canvas's width. */
export const Default: Story = { name: "System recommendation (default)" };

/** Scenario 2, custom: two funds by Spec ID, every gain long-term, the most tax, the mix closest to the target. */
export const StocksOnly: Story = { name: "Custom: stocks only", args: { ...CARDS[1] } };

/** Scenario 3, custom: the reserves fund's loss offsets part of the growth fund's gain. */
export const WithReserves: Story = { name: "Custom: with reserves", args: { ...CARDS[2] } };

/** The other priority in the badge: Scenario 1's figures with Balance-first, to show the words. Only the badge changes. */
export const BalanceFirst: Story = { name: "Balance-first badge", args: { priority: "Balance-first" } };

/** Up to three side by side, as Scenario Analysis compares them, in a 1440 frame: each takes a third. */
export const SideBySide: Story = {
  name: "Side by side",
  render: () => ({
    props: { cards: CARDS },
    template: `<div class="cu-story-canvas-1440 cu-story-cards">${CARDS.map((_, i) => card(i)).join("")}</div>`,
  }),
};

/**
 * The card fills the width it's given, its tables, words and bars with it: at 800 and at 448, its Figma width and its
 * minimum. Given less (320 here), it keeps its 448 and its container scrolls sideways.
 */
export const FillsItsWidth: Story = {
  name: "Fills its width",
  render: () => ({
    props: { cards: CARDS },
    template:
      `<div class="cu-story-stack">` +
      `<div class="cu-story-width-800">${card(0)}</div>` +
      `<div class="cu-story-width-448">${card(0)}</div>` +
      `<div class="cu-story-width-320 cu-story-scroll" tabindex="0" role="region" aria-label="A card given less than its minimum width">${card(0)}</div>` +
      `</div>`,
  }),
};

/** Scenario 1 at the Default and the Compact density, side by side: Compact's rows are shorter, so the card is too. */
export const Densities: Story = {
  render: () => ({
    props: { cards: CARDS },
    template:
      `<div class="cu-story-cards cu-story-cards--two cu-story-canvas-1440">` +
      `<div>${card(0)}</div>` +
      `<div class="cu-density-compact">${card(0)}</div></div>`,
  }),
};

/**
 * Every variant, laid out like the Figma variant set: Mode (automated / manual). As in Figma, both show Scenario 1's
 * figures (the Allocation stacked bar's Figma pictures are its mixes); the badge is the difference.
 */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-scenario-card",
      inputs: (props) => ({ ...CARDS[0], ...props }),
      className: "cu-variants cu-story-card-grid",
      captionClass: "cu-text-caption",
    }),
};

// ---- tests ----

const texts = (els: Iterable<Element>) => [...els].map((e) => e.textContent?.trim() ?? "");

/**
 * Each scenario's card shows its own figures, from sample.ts: the heading names the article; the badge by mode; the
 * column headings; one row per fund, headed by its symbol and name, its cells in order; the tax summary's lines and
 * figures; the mix table's shares and gaps as scenarioValues writes them (so the card's formatting agrees with the
 * sample's); the narrative; the buttons.
 */
export const Contents: Story = {
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll("cu-scenario-card")];
    await expect(cards.length).toBe(3);
    for (const [i, el] of cards.entries()) {
      const card = CARDS[i];
      const v = scenarioValues(KEYS[i]);
      const c = within(el as HTMLElement);
      const article = c.getByRole("article", { name: card.name });
      await expect(article).toBeTruthy();
      await expect(el.querySelector(".cu-scenario-card__account")?.textContent?.trim()).toBe(ACCOUNTS[i]);
      await expect(el.querySelector("cu-badge")?.textContent?.trim()).toBe(badgeOf(card.mode, card.priority ?? "Tax-first").label);
      await expect(c.getByRole("button", { name: menuLabel(card.name) })).toBeTruthy();
      const [funds, mix] = c.getAllByRole("table");
      await expect(texts(funds.querySelectorAll("thead th"))).toEqual(FUND_COLUMNS.map((x) => x.label));
      const rows = [...funds.querySelectorAll("tbody tr")];
      await expect(rows.length).toBe(card.funds.length);
      for (const [j, row] of rows.entries()) {
        const f = card.funds[j];
        await expect(texts(row.querySelectorAll("th > cu-link, th > span"))).toEqual([f.symbol, f.fundName]);
        await expect(texts(row.querySelectorAll("td"))).toEqual([f.amount, f.method, f.shortTerm, f.longTerm, f.estTax]);
      }
      await expect(texts(el.querySelectorAll("dt"))).toEqual(SUMMARY_LINES.map((l) => l.label));
      await expect(texts(el.querySelectorAll("dd:not(.cu-scenario-card__breakdown)"))).toEqual(SUMMARY_LINES.map((l) => card.summary[l.key]));
      await expect(c.getByRole("button", { name: BREAKDOWN_LABEL })).toBeTruthy();
      await expect(texts(mix.querySelectorAll("thead th"))).toEqual([...MIX_COLUMNS]);
      await expect(el.querySelector(".cu-expandable__panel")?.textContent).toContain(scenarioBreakdown(card.summary).slice(-1)[0].figure);
      const cells = [...mix.querySelectorAll("tbody tr")].map((r) => texts(r.querySelectorAll("td")));
      const by = (o: Record<string, string>) => MIX_COLUMNS.map((k) => o[k]);
      await expect(cells).toEqual([by(v.current), by(v.target), by(v.after), by(v.gap)]);
      await expect(el.querySelector("cu-notice")?.textContent).toContain(card.narrative);
      await expect(texts(el.querySelectorAll("cu-button"))).toEqual([ACTIONS.edit, ACTIONS.review]);
    }
  },
};

/**
 * Color is never the only sign: every gain or loss carries its sign and takes the color of it (a zero none), the gap is
 * away from the target unless it is 0.0%, and the amount, the tax, the net taxable gain and the total tax are bold.
 */
export const FiguresBySign: Story = {
  name: "Figures by sign",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    const toneOf = (e: Element) => (["gain", "loss", "away"].find((t) => e.classList.contains(`cu-scenario-card__figure--${t}`)) ?? "none");
    const signed = (t: string) => (t.startsWith("+") ? "gain" : t.startsWith("−") ? "loss" : "none");
    for (const el of canvasElement.querySelectorAll("cu-scenario-card")) {
      const [funds, mix] = [...el.querySelectorAll("table")];
      for (const row of funds.querySelectorAll("tbody tr")) {
        const td = [...row.querySelectorAll("td")];
        for (const k of [2, 3]) await expect(toneOf(td[k])).toBe(signed(td[k].textContent?.trim() ?? ""));
        for (const k of [0, 4]) await expect(td[k].classList.contains("cu-text-label-strong-numeric")).toBe(true);
      }
      const dd = [...el.querySelectorAll("dd:not(.cu-scenario-card__breakdown)")];
      for (const [k, line] of SUMMARY_LINES.entries()) {
        if (line.signed) await expect(toneOf(dd[k])).toBe(signed(dd[k].textContent?.trim() ?? ""));
        await expect(dd[k].classList.contains("cu-text-body-strong-numeric")).toBe(!!line.strong);
      }
      const gaps = [...mix.querySelectorAll("tbody tr:last-child td")];
      for (const g of gaps) await expect(toneOf(g)).toBe(g.textContent?.trim() === "0.0%" ? "none" : "away");
    }
  },
};

/**
 * The card under the heading it belongs to, one level above its name's: the headings then go down one level at a time (the
 * heading over it, the name, the two section titles), which the accessibility check reads too. The name still names the
 * article, and the headings look the same at every level: the name's and the titles' text styles, with no margin.
 */
const underItsHeading = (level: 2 | 3 | 4): Story => ({
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { cards: CARDS },
    template:
      `<div class="cu-story-stack cu-story-width-448"><h${level - 1} class="cu-text-heading">Saved scenarios</h${level - 1}>` +
      // Level 3 is the default: the card isn't given one.
      `<cu-scenario-card ${level === 3 ? "" : `[headingLevel]="${level}" `}${bind(0)}>${breakdownOf(CARDS[0].summary)}</cu-scenario-card></div>`,
  }),
  play: async ({ canvasElement }) => {
    const headings = [...canvasElement.querySelectorAll("h1, h2, h3, h4, h5, h6")] as HTMLElement[];
    await expect(headings.map((h) => `${h.tagName} ${h.textContent?.trim()}`)).toEqual([
      `H${level - 1} Saved scenarios`, `H${level} ${CARDS[0].name}`, `H${level + 1} ${SECTION_TITLES.summary}`, `H${level + 1} ${SECTION_TITLES.mix}`,
    ]);
    const [, name, ...titles] = headings;
    await expect(canvasElement.querySelector("article")?.getAttribute("aria-labelledby")).toBe(name.id);
    await expect(name.matches(".cu-scenario-card__name.cu-text-body-strong")).toBe(true);
    for (const t of titles) await expect(t.matches(".cu-scenario-card__title.cu-text-body-strong")).toBe(true);
    for (const h of [name, ...titles]) await expect(getComputedStyle(h).margin).toBe("0px");
  },
});

/** headingLevel 2: cards right under the page's title, as on Vantage's Scenario Analysis. */
export const HeadingLevel2: Story = { name: "Heading level 2", tags: ["play-fn"], ...underItsHeading(2) };

/** headingLevel 3, the default: cards in a section with a heading of its own. */
export const HeadingLevel3: Story = { name: "Heading level 3 (default)", tags: ["play-fn"], ...underItsHeading(3) };

/** headingLevel 4: cards a level deeper. */
export const HeadingLevel4: Story = { name: "Heading level 4", tags: ["play-fn"], ...underItsHeading(4) };

/** Duplicate and Delete in the kebab menu are reported as duplicate and remove; the buttons as edit and reviewOrder. */
export const Actions: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const kebab = canvas.getByRole("button", { name: menuLabel(CARDS[0].name) });
    const menu = () => document.getElementById(kebab.getAttribute("aria-controls") ?? "") as HTMLElement;
    for (const [word, event] of [[DUPLICATE, args.duplicate], [DELETE, args.remove]] as const) {
      await userEvent.click(kebab);
      await waitFor(() => expect(menu().matches(":popover-open")).toBe(true));
      await userEvent.click(within(menu()).getByRole("menuitem", { name: word }));
      await expect(event).toHaveBeenCalledTimes(1);
      await waitFor(() => expect(menu().matches(":popover-open")).toBe(false));
    }
    await userEvent.click(canvas.getByRole("button", { name: ACTIONS.edit }));
    await expect(args.edit).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Tab}");
    await expect(canvas.getByRole("button", { name: ACTIONS.review })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.reviewOrder).toHaveBeenCalledTimes(1);
  },
};

/** Compact is shorter than Default (its rows are), and only the rows' heights change: the widths are the same. */
export const CompactIsShorter: Story = {
  name: "Compact is shorter",
  tags: ["play-fn"],
  render: Densities.render,
  play: async ({ canvasElement }) => {
    const [normal, compact] = [...canvasElement.querySelectorAll(".cu-scenario-card")].map((e) => e.getBoundingClientRect());
    await expect(compact.height).toBeLessThan(normal.height);
    await expect(compact.width).toBe(normal.width);
    const fundRow = (i: number) => (canvasElement.querySelectorAll(".cu-scenario-card__fund")[i] as HTMLElement).getBoundingClientRect().height;
    await expect(fundRow(0)).toBe(48);
    await expect(fundRow(2)).toBe(40);
  },
};

/**
 * Nothing in a card overflows it, and no figure, heading, label, symbol, name, account number, badge or button is cut.
 * The account's name may be: beside the long automated badge, at 448, the account has less room than its words need, so
 * its name truncates, the account keeping its full text in its title.
 */
const NOT_CUT =
  "td, thead th, dt, dd, .cu-scenario-card__symbol, .cu-scenario-card__name, .cu-scenario-card__account, .cu-scenario-card__account-number, cu-badge span, cu-button button";
async function nothingCut(card: Element) {
  await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  const cut = [...card.querySelectorAll(NOT_CUT)].filter((e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 0.5);
  await expect(texts(cut)).toEqual([]);
  const account = card.querySelector(".cu-scenario-card__account") as HTMLElement;
  const name = account.querySelector(".cu-scenario-card__account-name") as HTMLElement;
  if (name.scrollWidth > name.clientWidth + 0.5) {
    await expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
    await expect(account.getAttribute("title")).toBe(account.textContent?.trim());
  }
}

/**
 * With too little room for the account (Scenario 1's long automated badge beside it, at 448: a third of 1440 and the
 * card's minimum), only its name truncates: the masked number, which tells accounts apart, stays whole and inside the
 * heading's name-and-account block; the account's full text is in its title. With room (800), nothing truncates.
 */
export const AccountKeepsItsNumber: Story = {
  name: "Account keeps its number",
  tags: ["play-fn"],
  render: FillsItsWidth.render,
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll("cu-scenario-card")];
    for (const [i, el] of cards.entries()) {
      const account = el.querySelector(".cu-scenario-card__account") as HTMLElement;
      const [name, number] = [".cu-scenario-card__account-name", ".cu-scenario-card__account-number"].map((s) => account.querySelector(s) as HTMLElement);
      const titles = (el.querySelector(".cu-scenario-card__titles") as HTMLElement).getBoundingClientRect();
      await expect(account.textContent?.replace(/\s+/g, " ").trim()).toBe(ACCOUNTS[0]);
      await expect(account.getAttribute("title")).toBe(ACCOUNTS[0]);
      await expect([name.textContent?.trim(), number.textContent?.trim()]).toEqual([CARDS[0].accountName, CARDS[0].accountNumber]);
      await expect(number.textContent?.trim()).toMatch(/^\.\.\.\d{4}$/);
      await expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth + 0.5);
      await expect(number.getBoundingClientRect().right).toBeLessThanOrEqual(titles.right + 0.5);
      await expect(name.scrollWidth > name.clientWidth + 0.5).toBe(i > 0);
    }
  },
};

/**
 * Side by side, a third of a 1440 frame each: nothing in a card overflows it; a long fund name truncates (its full name
 * in its title); no figure, heading or label is cut.
 */
export const FitsAThird: Story = {
  name: "Fits a third",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll(".cu-scenario-card")) await nothingCut(card);
    const long = [...canvasElement.querySelectorAll(".cu-scenario-card__fund-name")].find((e) => e.textContent?.includes("Long Name")) as HTMLElement;
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(long.getAttribute("title")).toBe(long.textContent?.trim());
  },
};

/**
 * The priority is a choice on the Docs page, like Mode (a select of Tax-first and Balance-first, not free text), shown
 * only when Mode is automated; and it applies only then: a manual card's badge says Custom whatever the priority.
 */
export const PriorityIsAChoice: Story = {
  name: "Priority is a choice",
  tags: ["play-fn"],
  args: { mode: "manual", priority: "Balance-first" },
  play: async ({ canvasElement }) => {
    // The argTypes this file gives Storybook (a play function's context no longer carries them).
    const argTypes = meta.argTypes as Record<"priority" | "mode", { control?: unknown; options?: readonly unknown[]; if?: unknown }>;
    const type = (t: { control?: unknown }) => (typeof t.control === "string" ? t.control : (t.control as { type?: string } | undefined)?.type);
    await expect(type(argTypes.priority)).toBe("select");
    await expect(type(argTypes.priority)).toBe(type(argTypes.mode));
    await expect(argTypes.priority.options).toEqual([...PRIORITIES]);
    await expect(argTypes.priority.if).toEqual({ arg: "mode", eq: "automated" });
    await expect(canvasElement.querySelector("cu-badge")?.textContent?.trim()).toBe(badgeOf("manual", "Balance-first").label);
  },
};

/**
 * It fills the width it's given, down to its minimum: the card, its tables and its narrative take the width (less its
 * paddings), the bars' tracks grow with it, and nothing is cut, at 800 and at 448. Given 320, it keeps 448 (nothing cut)
 * and its container scrolls.
 */
export const FillsItsWidthTest: Story = {
  name: "Fills its width (test)",
  tags: ["play-fn"],
  render: FillsItsWidth.render,
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll(".cu-scenario-card")] as HTMLElement[];
    const width = (e: Element | null) => (e as HTMLElement).getBoundingClientRect().width;
    const tracks: number[] = [];
    for (const [i, want] of [800, 448].entries()) {
      const card = cards[i];
      await expect(width(card)).toBe(want);
      const inner = want - 2 - 32; // its 1px edges and space/16 at each side
      for (const t of card.querySelectorAll("table")) await expect(Math.abs(width(t) - inner)).toBeLessThan(0.5);
      await expect(Math.abs(width(card.querySelector("cu-notice")) - inner)).toBeLessThan(0.5);
      tracks.push(width(card.querySelector(".cu-allocation-bar__track")));
      await nothingCut(card);
    }
    await expect(tracks[0]).toBeGreaterThan(tracks[1]);
    const narrow = canvasElement.querySelector(".cu-story-scroll") as HTMLElement;
    await expect(width(narrow)).toBe(320);
    await expect(width(cards[2])).toBe(448);
    await expect(narrow.scrollWidth).toBeGreaterThan(narrow.clientWidth);
    await nothingCut(cards[2]);
  },
};

/**
 * Each class's heading in the mix table follows its legend dot: a size/8 dot in the legend's color for that class, then
 * the words in the normal text color (the card's text/primary, not muted, not the chart color).
 */
export const MixHeadingDots: Story = {
  name: "Mix heading dots",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    for (const el of canvasElement.querySelectorAll("cu-scenario-card")) {
      const heads = [...el.querySelectorAll(".cu-scenario-card__mix thead th")];
      await expect(heads.length).toBe(MIX_COLUMNS.length);
      for (const [i, th] of heads.entries()) {
        const dot = th.querySelector(".cu-scenario-card__dot") as HTMLElement;
        const legendDot = el.querySelector(`.cu-allocation-bar__legend .cu-allocation-bar__dot--${MIX_COLUMNS[i].toLowerCase()}`) as HTMLElement;
        await expect(dot).toBeTruthy();
        await expect(dot.compareDocumentPosition(th.querySelector(".cu-scenario-card__mix-heading")?.lastChild as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
        await expect(getComputedStyle(dot).backgroundColor).toBe(getComputedStyle(legendDot).backgroundColor);
        await expect([dot.getBoundingClientRect().width, dot.getBoundingClientRect().height]).toEqual([8, 8]);
        await expect(getComputedStyle(th).color).toBe(getComputedStyle(el.querySelector(".cu-scenario-card") as Element).color);
      }
    }
  },
};

/**
 * Breakdown sits under the estimated total tax, its right edge on the figure's, as on the Summary banner (an Expandable
 * detail); it opens the card's own breakdown, the system recommendation's being the Summary banner's own; the panel stays
 * on the screen, even in the right-hand card.
 */
export const BreakdownUnderTheTotal: Story = {
  name: "Breakdown under the total",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement, userEvent }) => {
    for (const [i, el] of [...canvasElement.querySelectorAll("cu-scenario-card")].entries()) {
      const total = [...el.querySelectorAll("dt")].find((d) => d.textContent?.trim() === "Est. total tax")?.parentElement as HTMLElement;
      const figure = total.querySelector("dd") as HTMLElement;
      const trigger = within(total).getByRole("button", { name: BREAKDOWN_LABEL });
      const [f, t] = [figure.getBoundingClientRect(), trigger.getBoundingClientRect()];
      await expect(Math.abs(t.right - f.right)).toBeLessThan(0.5);
      await expect(t.top).toBeGreaterThanOrEqual(f.bottom - 0.5);
      await userEvent.click(trigger);
      const panel = document.getElementById(trigger.getAttribute("aria-controls") ?? "") as HTMLElement;
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
      const lines = scenarioBreakdown(CARDS[i].summary);
      await expect(texts(panel.querySelectorAll("span"))).toEqual(lines.map((l) => `${l.label}: ${l.figure}`));
      if (i === 0) await expect(lines).toEqual(breakdownLines());
      const p = panel.getBoundingClientRect();
      await expect(p.left).toBeGreaterThanOrEqual(0);
      await expect(p.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
      await userEvent.click(trigger);
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(false));
    }
  },
};

/**
 * Each fund's symbol is a Link, as the Fund row's: one cu-link per fund cell, md (Body-link, underlined, the link
 * color), with no address, so a button named by the symbol. Pressing it reports fundPress with that fund's symbol and
 * nothing else: no other event, no pop-up, no navigation.
 */
export const SymbolIsALink: Story = {
  name: "Symbol is a link",
  tags: ["play-fn"],
  play: async ({ canvasElement, args, userEvent }) => {
    const cells = [...canvasElement.querySelectorAll(".cu-scenario-card__fund-cell")] as HTMLElement[];
    await expect(cells.length).toBe(CARDS[0].funds.length);
    const link = getComputedStyle(canvasElement.querySelector(".cu-scenario-card") as Element).getPropertyValue("--cu-color-text-link").trim();
    const probe = document.createElement("span");
    probe.style.color = link;
    document.body.append(probe);
    const linkColor = getComputedStyle(probe).color;
    probe.remove();
    for (const [i, cell] of cells.entries()) {
      const symbol = CARDS[0].funds[i].symbol;
      await expect(cell.querySelectorAll("cu-link").length).toBe(1);
      await expect(cell.querySelectorAll("a[href]").length).toBe(0);
      const button = within(cell).getByRole("button", { name: symbol });
      await expect(button.matches(".cu-link.cu-link--md.cu-text-body-link")).toBe(true);
      await expect(getComputedStyle(button).textDecorationLine).toContain("underline");
      await expect(getComputedStyle(button).color).toBe(linkColor);
      await userEvent.click(button);
      await expect(args.fundPress).toHaveBeenLastCalledWith(symbol);
    }
    await expect(args.fundPress).toHaveBeenCalledTimes(cells.length);
    for (const other of [args.duplicate, args.remove, args.edit, args.reviewOrder]) await expect(other).not.toHaveBeenCalled();
    await expect(document.querySelectorAll(":popover-open").length).toBe(0);
  },
};

/**
 * The heading: the name over the account on the left, then the badge and the kebab menu, each centered on the
 * two lines: their middles on the middle of the name-and-account block (and of the heading), within 0.5px, in every card,
 * at the Default and the Compact density.
 */
export const HeadingCentered: Story = {
  name: "Heading centered",
  tags: ["play-fn"],
  render: () => ({
    props: { cards: CARDS },
    template:
      `<div class="cu-story-stack">` +
      `<div class="cu-story-canvas-1440 cu-story-cards">${CARDS.map((_, i) => card(i)).join("")}</div>` +
      `<div class="cu-story-canvas-1440 cu-story-cards cu-density-compact">${CARDS.map((_, i) => card(i)).join("")}</div>` +
      `</div>`,
  }),
  play: async ({ canvasElement }) => {
    const middle = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (r.top + r.bottom) / 2;
    };
    const cards = [...canvasElement.querySelectorAll("cu-scenario-card")];
    await expect(cards.length).toBe(6);
    for (const el of cards) {
      const header = el.querySelector(".cu-scenario-card__header") as HTMLElement;
      const titles = header.querySelector(".cu-scenario-card__titles") as HTMLElement;
      const name = titles.querySelector(".cu-scenario-card__name") as HTMLElement;
      const account = titles.querySelector(".cu-scenario-card__account") as HTMLElement;
      const badge = header.querySelector("cu-badge .cu-badge") as HTMLElement;
      const kebab = header.querySelector(".cu-kebab__button") as HTMLElement;
      await expect(account.getBoundingClientRect().top).toBeGreaterThanOrEqual(name.getBoundingClientRect().bottom - 0.5);
      await expect(badge.getBoundingClientRect().left).toBeGreaterThanOrEqual(titles.getBoundingClientRect().right - 0.5);
      await expect(kebab.getBoundingClientRect().left).toBeGreaterThanOrEqual(badge.getBoundingClientRect().right - 0.5);
      const off = [["titles", titles], ["badge", badge], ["kebab menu", kebab]]
        .map(([what, e]) => [what, Math.round((middle(e as Element) - middle(header)) * 100) / 100] as const)
        .filter(([, d]) => Math.abs(d) > 0.5);
      await expect(off).toEqual([]);
    }
  },
};

/**
 * The card has no Effective rate line: the tax summary's last line is the estimated total tax with
 * Breakdown under its figure, and nothing follows Breakdown in the summary. Breakdown's panel ends with "Effective rate
 * (for reference)" and the scenario's own rate, in the muted text color, the tax before it.
 */
export const RateInTheBreakdown: Story = {
  name: "Rate in the breakdown",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement, userEvent }) => {
    for (const [i, el] of [...canvasElement.querySelectorAll("cu-scenario-card")].entries()) {
      const summary = el.querySelector(".cu-scenario-card__summary") as HTMLElement;
      await expect(texts(summary.querySelectorAll("dt")).filter((t) => /rate/i.test(t))).toEqual([]);
      const last = summary.lastElementChild as HTMLElement;
      await expect(texts(last.querySelectorAll("dt"))).toEqual(["Est. total tax"]);
      await expect(last.lastElementChild?.classList.contains("cu-scenario-card__breakdown")).toBe(true);
      const trigger = within(last).getByRole("button", { name: BREAKDOWN_LABEL });
      const below = (last.lastElementChild as HTMLElement).getBoundingClientRect().top;
      await expect([...summary.querySelectorAll("dt, dd:not(.cu-scenario-card__breakdown)")].filter((e) => e.getBoundingClientRect().bottom > below + 0.5).length).toBe(0);
      await userEvent.click(trigger);
      const panel = document.getElementById(trigger.getAttribute("aria-controls") ?? "") as HTMLElement;
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
      const spans = [...panel.querySelectorAll("span")];
      const rate = spans[spans.length - 1];
      await expect(rate.textContent?.trim()).toBe(`${EFFECTIVE_RATE_LABEL}: ${CARDS[i].summary.effectiveRate}`);
      await expect(rate.classList.contains("cu-story-breakdown__reference")).toBe(true);
      await expect(getComputedStyle(rate).color).toBe(getComputedStyle(el.querySelector(".cu-scenario-card__fund-name") as Element).color);
      await expect(spans[spans.length - 2].textContent?.trim()).toBe(`Est. federal tax: ${CARDS[i].summary.federalTax}`);
      await userEvent.click(trigger);
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(false));
    }
  },
};

/** The account sits under the scenario's name, left edges aligned, in its name-and-masked-number format; each card its own. */
export const AccountUnderTheName: Story = {
  name: "Account under the name",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    for (const [i, el] of [...canvasElement.querySelectorAll("cu-scenario-card")].entries()) {
      const name = (el.querySelector(".cu-scenario-card__name") as HTMLElement).getBoundingClientRect();
      const account = el.querySelector(".cu-scenario-card__account") as HTMLElement;
      const a = account.getBoundingClientRect();
      await expect(account.textContent?.trim()).toBe(ACCOUNTS[i]);
      await expect(account.textContent?.trim()).toMatch(/^.+ \.\.\.\d{4}$/);
      await expect(a.top).toBeGreaterThanOrEqual(name.bottom - 0.5);
      await expect(Math.abs(a.left - name.left)).toBeLessThan(0.5);
      await expect(el.querySelector(".cu-scenario-card__header")?.contains(account)).toBe(true);
    }
  },
};
