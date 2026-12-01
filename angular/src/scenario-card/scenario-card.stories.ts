// Data/Scenario card's stories. The Docs text, controls, defaults and the actions come from the definitions, the contract
// and the documentation registry, through Foundry's Angular story helpers. Every figure is fictional, from
// definitions/sample.ts (scenarioCard): the three sample scenarios, three ways to raise the same amount from the taxable
// account: the system's recommendation, tax-first (Scenario 1), and two custom ones (Scenarios 2 and 3).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor, within } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { scenarioCard, scenarioValues, type ScenarioKey } from "../../../definitions/sample";
import { ACTIONS, FUND_COLUMNS, MIX_COLUMNS, SCENARIO_ACTIONS, SUMMARY_LINES, badgeOf, menuLabel } from "../../../definitions/scenario";
import { ScenarioCard } from "./scenario-card";

const NAME = "Data/Scenario card";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const KEYS: ScenarioKey[] = ["recommended", "stocksOnly", "withReserves"];
const CARDS = KEYS.map((k) => scenarioCard(k));
const [DUPLICATE, DELETE] = SCENARIO_ACTIONS;

/** A card's inputs bound from the story's props (`cards[i]`), its events from `on`. */
const bind = (i: number) =>
  `[mode]="cards[${i}].mode" [name]="cards[${i}].name" [priority]="cards[${i}].priority ?? 'Tax-first'" [funds]="cards[${i}].funds" ` +
  `[summary]="cards[${i}].summary" [mix]="cards[${i}].mix" [narrative]="cards[${i}].narrative"`;

const meta: Meta<ScenarioCard> = {
  title: "Components/Data/Scenario card",
  component: ScenarioCard,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ScenarioCard] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    ...CARDS[0],
    duplicate: fn(),
    remove: fn(),
    edit: fn(),
    reviewOrder: fn(),
  },
  render: (args) => ({ props: args, template: `<div class="cu-story-card"><cu-scenario-card ${argsToTemplate(args)}></cu-scenario-card></div>` }),
};
export default meta;
type Story = StoryObj<ScenarioCard>;

/** Scenario 1, the system's recommendation (tax-first), at the card's Figma width. */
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
    template: `<div class="cu-story-canvas-1440 cu-story-cards">${CARDS.map((_, i) => `<cu-scenario-card ${bind(i)}></cu-scenario-card>`).join("")}</div>`,
  }),
};

/** Scenario 1 at the Default and the Compact density, side by side: Compact's rows are shorter, so the card is too. */
export const Densities: Story = {
  render: () => ({
    props: { cards: CARDS },
    template:
      `<div class="cu-story-cards cu-story-cards--two cu-story-canvas-1440">` +
      `<div><cu-scenario-card ${bind(0)}></cu-scenario-card></div>` +
      `<div class="cu-density-compact"><cu-scenario-card ${bind(0)}></cu-scenario-card></div></div>`,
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
      await expect(el.querySelector("cu-badge")?.textContent?.trim()).toBe(badgeOf(card.mode, card.priority ?? "Tax-first").label);
      await expect(c.getByRole("button", { name: menuLabel(card.name) })).toBeTruthy();
      const [funds, mix] = c.getAllByRole("table");
      await expect(texts(funds.querySelectorAll("thead th"))).toEqual(FUND_COLUMNS.map((x) => x.label));
      const rows = [...funds.querySelectorAll("tbody tr")];
      await expect(rows.length).toBe(card.funds.length);
      for (const [j, row] of rows.entries()) {
        const f = card.funds[j];
        await expect(texts(row.querySelectorAll("th > span"))).toEqual([f.symbol, f.fundName]);
        await expect(texts(row.querySelectorAll("td"))).toEqual([f.amount, f.method, f.shortTerm, f.longTerm, f.estTax]);
      }
      await expect(texts(el.querySelectorAll("dt"))).toEqual(SUMMARY_LINES.map((l) => l.label));
      await expect(texts(el.querySelectorAll("dd"))).toEqual(SUMMARY_LINES.map((l) => card.summary[l.key]));
      await expect(texts(mix.querySelectorAll("thead th"))).toEqual([...MIX_COLUMNS]);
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
      const dd = [...el.querySelectorAll("dd")];
      for (const [k, line] of SUMMARY_LINES.entries()) {
        if (line.signed) await expect(toneOf(dd[k])).toBe(signed(dd[k].textContent?.trim() ?? ""));
        await expect(dd[k].classList.contains("cu-text-body-strong-numeric")).toBe(!!line.strong);
      }
      const gaps = [...mix.querySelectorAll("tbody tr:last-child td")];
      for (const g of gaps) await expect(toneOf(g)).toBe(g.textContent?.trim() === "0.0%" ? "none" : "away");
    }
  },
};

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
 * Side by side, a third of a 1440 frame each: nothing in a card overflows it; a long fund name truncates (its full name
 * in its title); no figure, heading or label is cut.
 */
export const FitsAThird: Story = {
  name: "Fits a third",
  tags: ["play-fn"],
  render: SideBySide.render,
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll(".cu-scenario-card")) {
      await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
      const cut = [...card.querySelectorAll("td, thead th, dt, dd, .cu-scenario-card__symbol, cu-badge span, cu-button button")].filter(
        (e) => (e as HTMLElement).scrollWidth > (e as HTMLElement).clientWidth + 0.5
      );
      await expect(texts(cut)).toEqual([]);
    }
    const long = [...canvasElement.querySelectorAll(".cu-scenario-card__fund-name")].find((e) => e.textContent?.includes("Long Name")) as HTMLElement;
    await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
    await expect(long.getAttribute("title")).toBe(long.textContent?.trim());
  },
};
