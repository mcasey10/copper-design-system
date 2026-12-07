// Data/Order fund row's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words and figures are the sample history's entry
// (definitions/words.ts, from definitions/sample.ts). The component is a table row (tr[cu-order-fund-row]), so every
// story renders it inside a table laid out as Order entry's is: full width, fixed columns, borders separate with no
// spacing.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, userEvent } from "storybook/test";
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
import { ORDER_FUND_HEADINGS, orderEntries } from "../../../definitions/words";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { OrderFundRow } from "./order-fund-row";

const NAME = "Data/Order fund row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const entry = orderEntries()[0];
const [gain, loss] = entry.rows;

/** A row's attributes from one of the entry's funds (or a fund like them). */
type Row = { symbol: string; fundName: string; method: string; amount: string; gainLoss: string; estTax: string };
const rowAttrs = (r: Row, extra = "") =>
  `kind="row" symbol="${r.symbol}" fundName="${r.fundName}" method="${r.method}" amount="${r.amount}" gainLoss="${r.gainLoss}" estTax="${r.estTax}" ${extra}`;
/** A table laid out as Order entry's, `body` inside, 800 wide. */
const table = (body: string, extra = "") => `<div class="cu-story-width-800 ${extra}"><table class="cu-story-lot-table">${body}</table></div>`;

const meta: Meta<OrderFundRow> = {
  title: "Components/Data/Order fund row",
  component: OrderFundRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [OrderFundRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    kind: "row", symbol: gain.symbol, fundName: gain.fundName, method: gain.method, amount: gain.amount, gainLoss: gain.gainLoss, estTax: gain.estTax,
    fundPress: fn(),
  },
  render: (args) => ({ props: args, template: table(`<tbody><tr cu-order-fund-row ${argsToTemplate(args)}></tr></tbody>`) }),
};
export default meta;
type Story = StoryObj<OrderFundRow>;

/** One fund sold: a gain, colored by its sign, with its estimated tax. */
export const Default: Story = { name: "Row (default)" };

/** Review order's table: the headings, a row per fund, the total. */
export const ReviewOrder: Story = {
  name: "Review order's table",
  parameters: { controls: { disable: true } },
  render: () => ({
    template: table(
      `<thead><tr cu-order-fund-row kind="header"></tr></thead>` +
        `<tbody><tr cu-order-fund-row ${rowAttrs(gain)}></tr><tr cu-order-fund-row ${rowAttrs(loss)}></tr></tbody>` +
        `<tfoot><tr cu-order-fund-row kind="total" amount="${entry.totals.totalSold}"></tr></tfoot>`
    ),
  }),
};

/** Order submitted's table: no est. tax column (Show est tax off in every row). */
export const WithoutEstTax: Story = {
  name: "Without est. tax",
  parameters: { controls: { disable: true } },
  render: () => ({
    template: table(
      `<thead><tr cu-order-fund-row kind="header" [showEstTax]="false"></tr></thead>` +
        `<tbody><tr cu-order-fund-row ${rowAttrs(gain, '[showEstTax]="false"')}></tr><tr cu-order-fund-row ${rowAttrs(loss, '[showEstTax]="false"')}></tr></tbody>` +
        `<tfoot><tr cu-order-fund-row kind="total" amount="${entry.totals.totalSold}" [showEstTax]="false"></tr></tfoot>`
    ),
  }),
};

/** Every variant, one per row: Kind. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Order fund row"),
      selector: "tr[cu-order-fund-row]",
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/**
 * The header's cells are column headings (th scope="col"): Fund, Method, Amount, Gain/loss, Est. tax, the last three
 * right-aligned. A row's fund cell is its row heading (th scope="row") holding the symbol, a Link (a button, as it has
 * no address) that reports fundPress with the symbol, over the name; its gain or loss is a Figure, its color by its sign
 * (finance/gain for +, finance/loss for −) and its sign and term in the text. The total's "Total" is its row heading.
 * Without est. tax a row has four cells.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  args: { fundPress: fn() },
  render: (args) => ({
    props: args,
    template: table(
      `<thead><tr cu-order-fund-row kind="header" data-case="header"></tr></thead>` +
        `<tbody><tr cu-order-fund-row data-case="gain" ${rowAttrs(gain)} (fundPress)="fundPress($event)"></tr>` +
        `<tr cu-order-fund-row data-case="loss" ${rowAttrs(loss, '[showEstTax]="false"')}></tr></tbody>` +
        `<tfoot><tr cu-order-fund-row kind="total" data-case="total" amount="${entry.totals.totalSold}"></tr></tfoot>`
    ),
  }),
  play: async ({ canvasElement, args }) => {
    const row = (c: string) => canvasElement.querySelector(`tr[data-case="${c}"]`) as HTMLElement;
    const cells = (c: string) => [...row(c).children] as HTMLElement[];
    await expect(cells("header").map((x) => [x.tagName, x.getAttribute("scope"), x.textContent?.trim()])).toEqual(
      [ORDER_FUND_HEADINGS.fund, ORDER_FUND_HEADINGS.method, ORDER_FUND_HEADINGS.amount, ORDER_FUND_HEADINGS.gainLoss, ORDER_FUND_HEADINGS.estTax].map((h) => ["TH", "col", h])
    );
    await expect(cells("header").map((x) => getComputedStyle(x).textAlign)).toEqual(["start", "start", "end", "end", "end"]);
    const fundCell = cells("gain")[0];
    await expect([fundCell.tagName, fundCell.getAttribute("scope")]).toEqual(["TH", "row"]);
    const symbol = fundCell.querySelector("button") as HTMLButtonElement;
    await expect(symbol.textContent?.trim()).toBe(gain.symbol);
    await expect(fundCell.querySelector(".cu-order-fund-row__fund-name")?.textContent?.trim()).toBe(gain.fundName);
    await userEvent.click(symbol);
    await expect(args.fundPress).toHaveBeenCalledWith(gain.symbol);
    await expect(cells("gain").slice(1).map((x) => x.textContent?.trim())).toEqual([gain.method, gain.amount, gain.gainLoss, gain.estTax]);
    const ink = (c: string) => getComputedStyle(row(c).querySelector("cu-figure .cu-figure") as HTMLElement).color;
    await expect(ink("gain")).toBe(tokenColor(canvasElement, "--cu-color-finance-gain"));
    await expect(ink("loss")).toBe(tokenColor(canvasElement, "--cu-color-finance-loss"));
    await expect(cells("loss").length).toBe(4);
    await expect([cells("total")[0].tagName, cells("total")[0].getAttribute("scope"), cells("total")[0].textContent?.trim(), cells("total")[2].textContent?.trim()]).toEqual(["TH", "row", "Total", entry.totals.totalSold]);
  },
};

/**
 * In an 800 table, in both densities: the header row/header-height tall (36, 32), a row row/nested-height (48, 40), the
 * total row/totals-height (40, 36); Method 120, Amount 128, Gain/loss 168 and Est. tax 112 wide, Fund the rest. A long
 * fund name truncates in its cell; the figures never do.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: ["", "cu-density-compact"]
      .map((d) =>
        table(
          `<thead><tr cu-order-fund-row kind="header"></tr></thead>` +
            `<tbody><tr cu-order-fund-row ${rowAttrs({ ...gain, fundName: "A fund name much too long for its cell ".repeat(4) })}></tr></tbody>` +
            `<tfoot><tr cu-order-fund-row kind="total" amount="${entry.totals.totalSold}"></tr></tfoot>`,
          `${d} cu-story-layout`
        )
      )
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    for (const block of [...canvasElement.querySelectorAll(".cu-story-layout")] as HTMLElement[]) {
      const compact = block.classList.contains("cu-density-compact");
      const rows = [...block.querySelectorAll("tr")] as HTMLElement[];
      await expect(rows.map((r) => r.getBoundingClientRect().height)).toEqual(compact ? [32, 40, 36] : [36, 48, 40]);
      const widths = [...rows[0].children].map((c) => c.getBoundingClientRect().width);
      await expect(widths).toEqual([800 - 120 - 128 - 168 - 112, 120, 128, 168, 112]);
      const name = rows[1].querySelector(".cu-order-fund-row__fund-name") as HTMLElement;
      await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
      for (const figure of rows[1].querySelectorAll(".cu-order-fund-row__number")) await expect(figure.scrollWidth).toBeLessThanOrEqual(figure.clientWidth);
    }
  },
};

/** The probe's computed color for a token, to compare with an element's. */
function tokenColor(root: HTMLElement, token: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  root.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}
