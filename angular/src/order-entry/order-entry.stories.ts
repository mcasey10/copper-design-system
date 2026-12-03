// Data/Order entry's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words and figures are the sample history's entry
// (definitions/words.ts, from definitions/sample.ts). The application places the status (a cu-badge) in the status slot
// and the Order fund rows (a header row in a <thead>, the rows in a <tbody>) in the default slot.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
import {
  angularArgTypes,
  angularDefaultArgs,
  angularVariantGrid,
  docsText,
  variantsTemplate,
} from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { EFFECTIVE_WORD, ORDER_NUMBER_LABEL, ORDER_TOTALS_LABELS, orderEntries } from "../../../definitions/words";
import { Badge } from "../badge/badge";
import { OrderFundRow } from "../order-fund-row/order-fund-row";
import { SummaryCard } from "../summary-card/summary-card";
import { withContent } from "../stories/measure";
import { OrderEntry } from "./order-entry";

const NAME = "Data/Order entry";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const entry = orderEntries()[0];

/** The status badge, in the status slot. */
const STATUS = `<cu-badge status tone="${entry.status.tone}" icon="${entry.status.icon}" label="${entry.status.label}"></cu-badge>`;
/** The entry's funds: the headings, then a row per fund. */
const ROWS =
  `<thead><tr cu-order-fund-row kind="header"></tr></thead><tbody>` +
  entry.rows
    .map((r) => `<tr cu-order-fund-row kind="row" symbol="${r.symbol}" fundName="${r.fundName}" method="${r.method}" amount="${r.amount}" gainLoss="${r.gainLoss}" estTax="${r.estTax}"></tr>`)
    .join("") +
  `</tbody>`;
/** The entry's words, as attributes. */
const WORDS =
  `date="${entry.date}" orderNumber="${entry.reference}" totalSold="${entry.totals.totalSold}" netTaxableGain="${entry.totals.netTaxableGain}" ` +
  `estNetTax="${entry.totals.estNetTax}" effectiveRate="${entry.totals.effectiveRate}" settlement="${entry.settlement}"`;

const meta: Meta<OrderEntry> = {
  title: "Components/Data/Order entry",
  component: OrderEntry,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [OrderEntry, OrderFundRow, Badge, SummaryCard] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    date: entry.date, orderNumber: entry.reference, totalSold: entry.totals.totalSold, netTaxableGain: entry.totals.netTaxableGain,
    estNetTax: entry.totals.estNetTax, effectiveRate: entry.totals.effectiveRate, settlement: entry.settlement,
  },
  render: (args) => ({ props: args, template: `<div class="cu-story-width-800"><cu-order-entry ${argsToTemplate(args)}>${STATUS}${ROWS}</cu-order-entry></div>` }),
};
export default meta;
type Story = StoryObj<OrderEntry>;

/** The sample history's one order: executed, its two funds, its totals and where its proceeds settle. */
export const Default: Story = {};

/** In the history: the entry in a Summary card (its title and the count are the screen's words). */
export const InHistory: Story = {
  name: "In a Summary card",
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div class="cu-story-width-800"><cu-summary-card title="Transaction history" detail="1 transaction this session" [showDetail]="true">` +
      `<cu-order-entry [headingLevel]="3" ${WORDS}>${STATUS}${ROWS}</cu-order-entry></cu-summary-card></div>`,
  }),
};

/** Narrow (320): the totals wrap, the tax's pair at the left, and the funds scroll sideways. */
export const Narrow: Story = {
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-order-entry ${argsToTemplate(args)}>${STATUS}${ROWS}</cu-order-entry></div>` }),
};

/** Its one variant, as the Figma component (a single component), with the sample entry's funds and status. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: angularVariantGrid(def, CONTRACT[NAME]),
        selector: "cu-order-entry",
        className: "cu-variants cu-variants--stacked",
        captionClass: "cu-text-caption",
      }),
      "cu-order-entry",
      STATUS + ROWS
    ),
};

/**
 * An article named by its date and its order number: the date a heading (h3 by default; h2 or h4 by headingLevel), then
 * "Order number" and the number. The status sits in its slot at the right of the date. The funds are a table inside a
 * group the keyboard reaches (named "Funds sold, Order number …"; a group, not a region, so several entries don't fill
 * the landmark list), holding the rows placed in the default slot. The
 * totals are a description list: each label a term and its figure the description, the rate a second description of the
 * tax ("0.26% effective"). Last, the settlement.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<div class="cu-story-width-800 cu-story-stack"><cu-order-entry data-case="h3" ${WORDS}>${STATUS}${ROWS}</cu-order-entry>` +
      `<cu-order-entry data-case="h2" [headingLevel]="2" ${WORDS}>${STATUS}${ROWS}</cu-order-entry></div>`,
  }),
  play: async ({ canvasElement }) => {
    const host = (c: string) => canvasElement.querySelector(`cu-order-entry[data-case="${c}"]`) as HTMLElement;
    for (const [c, level] of [["h3", "H3"], ["h2", "H2"]]) {
      const article = host(c).querySelector("article") as HTMLElement;
      const heading = article.querySelector(".cu-order-entry__date") as HTMLElement;
      const number = article.querySelector(".cu-order-entry__number") as HTMLElement;
      await expect(heading.tagName).toBe(level);
      await expect(article.getAttribute("aria-labelledby")).toBe(`${heading.id} ${number.id}`);
      await expect(heading.textContent?.trim()).toBe(entry.date);
      await expect(number.textContent?.trim()).toBe(`${ORDER_NUMBER_LABEL} ${entry.reference}`);
    }
    const article = host("h3").querySelector("article") as HTMLElement;
    await expect(article.querySelector(".cu-order-entry__status cu-badge")?.textContent?.trim()).toBe(entry.status.label);
    const region = article.querySelector('[role="group"]') as HTMLElement;
    await expect(region.getAttribute("tabindex")).toBe("0");
    await expect(region.getAttribute("aria-label")).toBe(`Funds sold, ${ORDER_NUMBER_LABEL} ${entry.reference}`);
    const rows = [...region.querySelectorAll("table > thead > tr, table > tbody > tr")];
    await expect(rows.length).toBe(1 + entry.rows.length);
    const terms = [...article.querySelectorAll("dl dt")].map((x) => x.textContent?.trim());
    const descriptions = [...article.querySelectorAll("dl dd")].map((x) => x.textContent?.trim());
    await expect(terms).toEqual([ORDER_TOTALS_LABELS.totalSold, ORDER_TOTALS_LABELS.netTaxableGain, ORDER_TOTALS_LABELS.estNetTax]);
    await expect(descriptions).toEqual([entry.totals.totalSold, entry.totals.netTaxableGain, entry.totals.estNetTax, `${entry.totals.effectiveRate} ${EFFECTIVE_WORD}`]);
    await expect(article.querySelector(".cu-order-entry__settlement")?.textContent?.trim()).toBe(entry.settlement);
  },
};

/**
 * In both densities. At 800: the totals one line, row/totals-height tall (40, 36), the tax's pair at the right edge,
 * the funds' table filling the width with nothing to scroll. At 320: the funds scroll sideways (the table keeps 688),
 * the totals wrap, and the tax's pair starts at the left, under the others.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (d) =>
          `<div class="${d} cu-story-stack cu-story-layout">` +
          `<div class="cu-story-width-800"><cu-order-entry data-case="wide" ${WORDS}>${STATUS}${ROWS}</cu-order-entry></div>` +
          `<div class="cu-story-narrow"><cu-order-entry data-case="narrow" ${WORDS}>${STATUS}${ROWS}</cu-order-entry></div>` +
          `</div>`
      )
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    const box = (e: Element) => e.getBoundingClientRect();
    for (const block of [...canvasElement.querySelectorAll(".cu-story-layout")] as HTMLElement[]) {
      const compact = block.classList.contains("cu-density-compact");
      const part = (c: string, sel: string) => block.querySelector(`cu-order-entry[data-case="${c}"] ${sel}`) as HTMLElement;
      const pairs = (c: string) => [...block.querySelectorAll(`cu-order-entry[data-case="${c}"] .cu-order-entry__pair`)] as HTMLElement[];
      const totals = box(part("wide", ".cu-order-entry__totals"));
      await expect(totals.height).toBe(compact ? 36 : 40);
      await expect(new Set(pairs("wide").map((p) => box(p).top)).size).toBe(1);
      await expect(Math.abs(box(pairs("wide")[2]).right - totals.right)).toBeLessThanOrEqual(0.5);
      const wideFunds = part("wide", ".cu-order-entry__funds");
      await expect(wideFunds.scrollWidth).toBeLessThanOrEqual(wideFunds.clientWidth);
      await expect(box(part("wide", ".cu-order-entry__table")).width).toBe(800);
      const narrowFunds = part("narrow", ".cu-order-entry__funds");
      await expect(narrowFunds.scrollWidth).toBeGreaterThan(narrowFunds.clientWidth);
      await expect(box(part("narrow", ".cu-order-entry__table")).width).toBe(688);
      const narrowTotals = box(part("narrow", ".cu-order-entry__totals"));
      const tax = box(pairs("narrow")[2]);
      await expect(tax.top).toBeGreaterThan(box(pairs("narrow")[0]).top);
      await expect(Math.abs(tax.left - narrowTotals.left)).toBeLessThanOrEqual(0.5);
    }
  },
};
