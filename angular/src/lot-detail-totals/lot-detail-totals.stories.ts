// Data/Lot detail totals' stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The component is a table (table[cu-lot-detail-totals])
// that follows a fund's Lot details tables in its Details row. Every figure is fictional.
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
import { LotDetailRow } from "../lot-detail-row/lot-detail-row";
import { LotDetailsTable } from "../lot-details-table/lot-details-table";
import { lotTotals, picksOf } from "../../../definitions/sample";
import { LOT_DETAILS, TOTALS_VALUES } from "../stories/lots";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";

/** The bond fund's part of the sample sale: a long-term loss. */
const LOSS_TOTALS = lotTotals(picksOf("automated", "bond"));
import { LotDetailTotals } from "./lot-detail-totals";

const NAME = "Data/Lot detail totals";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<LotDetailTotals> = {
  title: "Components/Data/Lot detail totals",
  component: LotDetailTotals,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [LotDetailTotals, LotDetailsTable, LotDetailRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), ...TOTALS_VALUES },
  render: (args) => ({ props: args, template: `<table cu-lot-detail-totals ${argsToTemplate(args)}></table>` }),
};
export default meta;
type Story = StoryObj<LotDetailTotals>;

/** A total gain: the shares chosen from a fund's lots, their cost, gain and proceeds, and the price. */
export const Default: Story = { name: "Gain" };

/** A total loss: the down arrow, the minus sign and the loss color. */
export const Loss: Story = {
  args: { ...LOSS_TOTALS },
};

/** Before any shares are chosen: dashes, no arrow and no color (Direction none, the definitions' defaults). */
export const BeforeAChoice: Story = {
  name: "None (default)",
  args: { direction: "none", sharesToSell: "—", totalCost: "—", estGainLoss: "—", estProceeds: "—" },
};

/** Under its lot tables, as a Details row holds them, at both densities. */
export const UnderTheLotTables: Story = {
  render: () => ({ template: ["", "cu-density-compact"].map((d) => `<div class="${d}">${LOT_DETAILS}</div>`).join("") }),
};

/** Every variant, one per row (the totals are too wide to sit beside another; the Figma variant set puts them side by side): Direction. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Lot detail totals"),
      selector: "table[cu-lot-detail-totals]",
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/**
 * A table: its caption is the heading; a row of five labels (th, scope col) over a row of values, the columns without a
 * total empty. The caption is row/nested-header-height tall (36, 32 Compact) and the two rows together
 * row/totals-height (40, 36 Compact). The total gain carries the up arrow, a loss the down arrow, none no arrow.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table cu-lot-detail-totals data-case="gain" direction="gain" estGainLoss="${TOTALS_VALUES.estGainLoss}"></table>` +
      `<table cu-lot-detail-totals data-case="loss" direction="loss" estGainLoss="${LOSS_TOTALS.estGainLoss}"></table>` +
      `<div class="cu-density-compact"><table cu-lot-detail-totals data-case="none"></table></div>`,
  }),
  play: async ({ canvasElement }) => {
    const table = (c: string) => canvasElement.querySelector(`table[data-case="${c}"]`) as HTMLTableElement;
    const gain = table("gain");
    await expect(gain.caption?.textContent?.trim()).toBe("Total impact of selected shares to sell");
    const labels = [...(gain.tHead?.rows[0].cells ?? [])];
    await expect(labels.map((c) => c.tagName)).toEqual(["TH", "TD", "TH", "TH", "TD", "TH", "TH"]);
    await expect(labels.map((c) => c.textContent?.trim())).toEqual([
      "Total shares to sell", "", "Total cost", "Total est. gain/loss", "", "Total est. proceeds", "Price as of 01/01/2000",
    ]);
    await expect(labels.filter((c) => c.tagName === "TH").every((c) => c.getAttribute("scope") === "col")).toBe(true);
    await expect(gain.tBodies[0].rows[0].cells.length).toBe(7);
    const arrow = (c: string) => table(c).querySelector(".cu-lot-detail-totals__arrow path")?.getAttribute("d") ?? null;
    await expect(arrow("gain")?.startsWith("M8 3")).toBe(true);
    await expect(arrow("loss")?.startsWith("M8 13")).toBe(true);
    await expect(arrow("none")).toBeNull();
    const heights = (t: HTMLTableElement) => [
      (t.caption?.firstElementChild as HTMLElement).getBoundingClientRect().height,
      t.tHead!.rows[0].getBoundingClientRect().height + t.tBodies[0].rows[0].getBoundingClientRect().height,
    ];
    await expect([...heights(gain), ...heights(table("none"))]).toEqual([36, 40, 32, 36]);
  },
};

/**
 * Each total sits under its column: the totals' cells have the lot header's left and right edges (within 0.5px), at
 * both densities; the labels share one line and the values another; the total shares start at the fields' left edge,
 * under their left-aligned label; nothing overflows.
 */
export const ColumnsLineUp: Story = {
  tags: ["play-fn"],
  render: UnderTheLotTables.render,
  play: async ({ canvasElement }) => {
    for (const block of [...canvasElement.querySelectorAll(":scope div")].filter((d) => d.querySelector("table[cu-lot-detail-totals]"))) {
      const header = block.querySelector("tr[cu-lot-detail-header]") as HTMLElement;
      const heads = [...header.children].map((c) => c.getBoundingClientRect());
      const totals = block.querySelector("table[cu-lot-detail-totals]") as HTMLTableElement;
      for (const row of [totals.tHead!.rows[0], totals.tBodies[0].rows[0]]) {
        const cells = [...row.cells].map((c) => c.getBoundingClientRect());
        const off = cells.map((c, i) => Math.max(Math.abs(c.left - heads[i].left), Math.abs(c.right - heads[i].right))).filter((d) => d > 0.5);
        await expect(off).toEqual([]);
      }
      const tops = (row: HTMLTableRowElement) => [...new Set([...row.querySelectorAll(".cu-lot-detail-totals__line")].map((l) => Math.round(l.getBoundingClientRect().top * 2) / 2))];
      await expect(tops(totals.tHead!.rows[0]).length).toBe(1);
      await expect(tops(totals.tBodies[0].rows[0]).length).toBe(1);
      const field = block.querySelector("input.cu-amount-input__input") as HTMLElement;
      const shares = totals.tBodies[0].rows[0].cells[0].firstElementChild as HTMLElement;
      const label = totals.tHead!.rows[0].cells[0].firstElementChild as HTMLElement;
      await expect(Math.abs(shares.getBoundingClientRect().left - label.getBoundingClientRect().left)).toBeLessThanOrEqual(0.5);
      await expect(Math.abs(shares.getBoundingClientRect().left - field.getBoundingClientRect().left)).toBeLessThanOrEqual(0.5);
      const overflow = [...totals.querySelectorAll(".cu-lot-detail-totals__cell")].filter((c) => c.scrollWidth > c.clientWidth + 0.5);
      await expect(overflow.length).toBe(0);
    }
  },
};
