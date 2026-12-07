// Data/Lot details table's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The component is a table (table[cu-lot-details-table])
// whose default slot holds one Lot detail row per lot. Every figure is fictional.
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
import { BOTH_TABLES, GAIN_LOT, LONG_TERM_COUNT, LONG_TERM_LOTS, SHORT_TERM_COUNT, SHORT_TERM_LOTS } from "../stories/lots";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { LotDetailsTable } from "./lot-details-table";

const NAME = "Data/Lot details table";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** Rows set read-only: the shares a method chose, as text. */
const readOnly = (rows: string, shares: string[]) => {
  let i = 0;
  return rows.replace(/<tbody cu-lot-detail-row /g, () => `<tbody cu-lot-detail-row [showSharesInput]="false" sharesToSell="${shares[i++]}" `);
};

const meta: Meta<LotDetailsTable> = {
  title: "Components/Data/Lot details table",
  component: LotDetailsTable,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [LotDetailsTable, LotDetailRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: angularDefaultArgs(def, CONTRACT[NAME]),
  render: (args) => ({
    props: args,
    template: `<table cu-lot-details-table ${argsToTemplate(args)}>${args.term === "short-term" ? SHORT_TERM_LOTS : LONG_TERM_LOTS}</table>`,
  }),
};
export default meta;
type Story = StoryObj<LotDetailsTable>;

/** Long-term holdings: the growth fund's seven long-term lots, editable (specific lot). */
export const Default: Story = { name: "Long-term (default)" };

/** Short-term holdings: a gain and a lot that becomes long-term soon. */
export const ShortTerm: Story = { name: "Short-term", args: { term: "short-term" } };

/** Read-only: another method chose the shares, so every row shows them as text. */
export const ReadOnly: Story = {
  render: () => ({ template: `<table cu-lot-details-table>${readOnly(LONG_TERM_LOTS, Array.from({ length: LONG_TERM_COUNT }, (_, i) => (i ? "0.000" : GAIN_LOT.sharesOwned)))}</table>` }),
};

/** Both holding periods, one table each, as a Details row holds them, at both densities. */
export const BothTerms: Story = {
  render: () => ({
    template: ["", "cu-density-compact"].map((d) => `<div class="${d}">${BOTH_TABLES}</div>`).join(""),
  }),
};

/** Every variant, one per row (a table is too wide to sit beside another; the Figma variant set puts them side by side): Term. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Lot details table"),
      selector: "table[cu-lot-details-table]",
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/**
 * A table: its caption is the heading, by Term; its thead holds the Lot detail header; each lot is a row group. The
 * caption is row/nested-header-height tall (36, 32 under cu-density-compact).
 */
export const Structure: Story = {
  tags: ["play-fn"],
  render: BothTerms.render,
  play: async ({ canvasElement }) => {
    const tables = [...canvasElement.querySelectorAll("table[cu-lot-details-table]")] as HTMLTableElement[];
    await expect(tables.map((t) => t.caption?.textContent?.trim())).toEqual(["Long-term holdings", "Short-term holdings", "Long-term holdings", "Short-term holdings"]);
    for (const [i, t] of tables.entries()) {
      await expect(t.tHead?.querySelector("tr[cu-lot-detail-header]")).not.toBeNull();
      await expect([...t.tBodies].every((b) => b.hasAttribute("cu-lot-detail-row"))).toBe(true);
      await expect(t.tBodies.length).toBe(i % 2 ? SHORT_TERM_COUNT : LONG_TERM_COUNT);
    }
    const caption = (t: HTMLTableElement) => (t.caption?.firstElementChild as HTMLElement).getBoundingClientRect().height;
    await expect([caption(tables[0]), caption(tables[2])]).toEqual([36, 32]);
  },
};

/**
 * The headings sit over their values: each column's header and cells have the same left and right edges (within 0.5px),
 * in both tables and both densities, and every figure fits its cell without overflowing.
 */
export const ColumnsLineUp: Story = {
  tags: ["play-fn"],
  render: BothTerms.render,
  play: async ({ canvasElement }) => {
    for (const t of [...canvasElement.querySelectorAll("table[cu-lot-details-table]")] as HTMLTableElement[]) {
      const heads = [...(t.tHead?.rows[0].cells ?? [])].map((c) => c.getBoundingClientRect());
      for (const body of [...t.tBodies]) {
        const cells = [...body.rows[0].cells].map((c) => c.getBoundingClientRect());
        await expect(cells.length).toBe(7);
        const off = cells.map((c, i) => Math.max(Math.abs(c.left - heads[i].left), Math.abs(c.right - heads[i].right))).filter((d) => d > 0.5);
        await expect(off).toEqual([]);
      }
      const overflow = [...t.querySelectorAll(".cu-lot-detail-row__value")].filter((v) => v.scrollWidth > v.clientWidth + 0.5);
      await expect(overflow.length).toBe(0);
    }
  },
};
