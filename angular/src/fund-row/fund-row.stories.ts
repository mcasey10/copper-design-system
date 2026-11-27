// Data/Fund row's stories. The Docs text, controls, defaults and the actions come from the definitions, the contract and
// the documentation registry, through Foundry's Angular story helpers. The component is a table row group
// (tbody[cu-fund-row]), so every story renders it inside a table, as an application does, with the table collapsing its
// borders (the row group's divider). Fund names and symbols are fictional.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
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
import { Badge } from "../badge/badge";
import { DetailsRow } from "../details-row/details-row";
import { FundTableHeader } from "../fund-table-header/fund-table-header";
import { LotDetailRow } from "../lot-detail-row/lot-detail-row";
import { LotDetailTotals } from "../lot-detail-totals/lot-detail-totals";
import { LotDetailsTable } from "../lot-details-table/lot-details-table";
import { LOT_DETAILS } from "../stories/lots";
import { FundRow } from "./fund-row";

const NAME = "Data/Fund row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** A Details row for the details slot: the table has ten columns. */
const details = (text: string, content = "") => `<tr cu-details-row details [columns]="10" detailsText="${text}">${content}</tr>`;

/** The fund list's header, in the table's thead. */
const HEADER = `<thead><tr cu-fund-table-header></tr></thead>`;

const meta: Meta<FundRow> = {
  title: "Components/Data/Fund row",
  component: FundRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [FundRow, DetailsRow, Badge, FundTableHeader, LotDetailsTable, LotDetailRow, LotDetailTotals] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    fundName: "Sample Growth Fund",
    symbol: "SGF01",
    shares: "1,234.567 SHARES",
    balance: "$123,456.78",
    sellAmount: "$25,000.00",
    estShortTermGains: "+$1,250.00",
    estLongTermGains: "−$310.50",
    estTax: "$215.40",
    impact: "−1.2% US equity",
    impactStatus: "toward",
    sellAmountChange: fn(),
    sellAllChange: fn(),
    sell: fn(),
    cancel: fn(),
    editMethod: fn(),
  },
  render: (args) => ({
    props: args,
    template: `<table class="cu-story-table"><tbody cu-fund-row ${argsToTemplate(args)}>${details("Sells long-term lots first to keep this year's tax low.")}</tbody></table>`,
  }),
};
export default meta;
type Story = StoryObj<FundRow>;

/** Automated: the recommended sale, every figure read-only, with its Details row. */
export const Default: Story = {};

/** Active: in the sale, in Manual mode, with the Amount input, Sell all shares, the method's Edit link and Cancel. */
export const Active: Story = { args: { mode: "active", sellAmount: "" } };

/** Active with the amount set by the lots (Specific ID): the amount is read-only text. */
export const ReadOnlyAmount: Story = { args: { mode: "active", showSellAmountInput: false } };

/** Inactive: not in the sale, on a muted surface, with a Sell button and no Details row. */
export const Inactive: Story = {
  args: { mode: "inactive" },
  render: (args) => ({ props: args, template: `<table class="cu-story-table"><tbody cu-fund-row ${argsToTemplate(args)}></tbody></table>` }),
};

/** In an IRA, per-fund tax is N/A, never $0.00; before an amount, figures are dashes. */
export const NotApplicable: Story = {
  args: { mode: "active", sellAmount: "", estShortTermGains: "—", estLongTermGains: "—", estTax: "N/A", impact: "—", impactStatus: "neutral" },
};

/**
 * A fund list: the Fund table header, then an automated row, an active row with a hold-period badge, and an inactive
 * row, in one table.
 */
export const FundList: Story = {
  render: () => ({
    template: `<table class="cu-story-table">${HEADER}
<tbody cu-fund-row fundName="Sample Growth Fund" symbol="SGF01" shares="1,234.567 SHARES" balance="$123,456.78" sellAmount="$25,000.00" estShortTermGains="+$1,250.00" estLongTermGains="−$310.50" estTax="$215.40" impact="−1.2% US equity" impactStatus="toward">${details("Sells long-term lots first to keep this year's tax low.")}</tbody>
<tbody cu-fund-row mode="active" fundName="Sample Bond Fund" symbol="SBF02" shares="8,500.000 SHARES" balance="$85,000.00" sellAmount="$10,000.00" estShortTermGains="+$40.00" estLongTermGains="+$1,020.00" estTax="$161.00" impact="+0.8% Bonds" impactStatus="away">${details("Selling now realizes short-term gains.", `<cu-badge badge icon="clock" label="Wait & save $37.03"></cu-badge>`)}</tbody>
<tbody cu-fund-row mode="inactive" fundName="Sample International Fund With A Long Name" symbol="SIF03" shares="420.150 SHARES" balance="$9,876.54"></tbody>
</table>`,
  }),
};

/**
 * A fund list with the active row's lot details open: both lot tables, 103.310 shares chosen from a short-term lot, and
 * the totals, at both densities.
 */
export const FundListWithLots: Story = {
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">${HEADER}` +
          `<tbody cu-fund-row mode="active" fundName="Sample Bond Fund" symbol="SBF02" shares="8,500.000 SHARES" balance="$85,000.00" sellAmount="$13,830.11" [showSellAmountInput]="false" method="SpecID" estShortTermGains="+$1,267.61" estLongTermGains="—" estTax="$304.23" impact="+0.8% Bonds" impactStatus="away">` +
          `<tr cu-details-row details [columns]="10" expanded="true" detailsText="Sells the short-term lot you chose.">${LOT_DETAILS}</tr></tbody>` +
          `<tbody cu-fund-row mode="inactive" fundName="Sample International Fund" symbol="SIF03" shares="420.150 SHARES" balance="$9,876.54"></tbody>` +
          `</table></div>`
      )
      .join(""),
  }),
};

/**
 * The header's ten cells sit over the Fund row's: the same left and right edges (within 0.5px), at both densities. The
 * header is row/header-height tall (36 Default, 32 Compact), and the first row starts on the line under it: the table
 * collapses the header's bottom line and the row's top edge into one.
 */
export const HeaderLinesUp: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">${HEADER}` +
          `<tbody cu-fund-row mode="active" symbol="${density ? "CMP" : "DEF"}01">${details("Active.")}</tbody>` +
          `<tbody cu-fund-row mode="inactive" symbol="${density ? "CMP" : "DEF"}02"></tbody>` +
          `</table></div>`
      )
      .join(""),
  }),
  play: async ({ canvas, canvasElement }) => {
    const tables = [...canvasElement.querySelectorAll("table.cu-story-table")] as HTMLTableElement[];
    for (const [i, table] of tables.entries()) {
      const head = [...(table.querySelector("tr[cu-fund-table-header]") as HTMLElement).children].map((c) => c.getBoundingClientRect());
      const row = canvas.getByText(i ? "CMP01" : "DEF01").closest("tr") as HTMLElement;
      const cells = [...row.children].map((c) => c.getBoundingClientRect());
      await expect([head.length, cells.length]).toEqual([10, 10]);
      const off = cells.map((c, j) => Math.max(Math.abs(c.left - head[j].left), Math.abs(c.right - head[j].right))).filter((d) => d > 0.5);
      await expect(off).toEqual([]);
      const headTop = head[0].top;
      const rowTop = cells[0].top;
      await expect(Math.abs(rowTop - headTop - (i ? 32 : 36))).toBeLessThanOrEqual(0.5);
    }
  },
};

/** Every variant, laid out like the Figma variant set: Mode × Impact status (inactive rows show no Impact). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "tbody[cu-fund-row]",
      inputs: (props) => ({ ...props, impact: "−1.2% US equity" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** Sell (inactive) and Cancel (active) report their events. */
export const SellAndCancel: Story = {
  tags: ["play-fn"],
  render: (args) => ({
    props: args,
    template: `<table class="cu-story-table"><tbody cu-fund-row mode="inactive" symbol="SGF01" (sell)="sell()"></tbody><tbody cu-fund-row mode="active" symbol="SBF02" (cancel)="cancel()"></tbody></table>`,
  }),
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Sell" }));
    await expect(args.sell).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await expect(args.cancel).toHaveBeenCalledTimes(1);
  },
};

/** The amount typed in the active row is formatted on Enter and reported as sellAmountChange. */
export const EnterAmount: Story = {
  tags: ["play-fn"],
  args: { mode: "active", sellAmount: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Sell amount, SGF01" });
    await userEvent.type(field, "25000{Enter}");
    await expect(field).toHaveValue("$25,000.00");
    await expect(args.sellAmountChange).toHaveBeenLastCalledWith("$25,000.00");
  },
};

/** Sell all shares reports sellAllChange; the Edit link reports editMethod. */
export const SellAllAndEdit: Story = {
  tags: ["play-fn"],
  args: { mode: "active" },
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("checkbox", { name: "Sell all shares" }));
    await expect(args.sellAllChange).toHaveBeenLastCalledWith(true);
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }));
    await expect(args.editMethod).toHaveBeenCalledTimes(1);
  },
};

/**
 * A row group: the main row, whose first cell is the row header (the fund), then the Details row. Figures are
 * right-aligned and never wrap; the fund name truncates with an ellipsis.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector("tbody[cu-fund-row]") as HTMLElement;
    const rows = [...group.children].filter((c) => c.tagName === "TR");
    await expect(rows.length).toBe(2);
    await expect(rows[1]).toHaveAttribute("cu-details-row");
    const header = rows[0].querySelector("th");
    await expect(header).toHaveAttribute("scope", "row");
    const figures = [...rows[0].querySelectorAll(".cu-fund-row__figure")].map((c) => getComputedStyle(c).textAlign);
    await expect(figures).toEqual(["right", "right", "right", "right", "right", "right"]);
    const name = rows[0].querySelector(".cu-fund-row__name") as HTMLElement;
    await expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
  },
};

/**
 * Active rows always show the "Sell amount" label, above the Amount input or the read-only amount, as every figure
 * column shows its label; the row stays row/height tall (64 Default, 48 Compact) with the label and the input.
 */
export const SellAmountLabel: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">` +
          `<tbody cu-fund-row mode="active" symbol="IN${density ? "C" : "D"}">${details("Input.")}</tbody>` +
          `<tbody cu-fund-row mode="active" symbol="RO${density ? "C" : "D"}" sellAmount="$10,000.00" [showSellAmountInput]="false">${details("Read-only.")}</tbody>` +
          `</table></div>`
      )
      .join(""),
  }),
  play: async ({ canvas }) => {
    const cell = (symbol: string) => (canvas.getByText(symbol).closest("tr") as HTMLElement).querySelector(".cu-fund-row__sell-amount") as HTMLElement;
    for (const [symbol, height] of [["IND", 64], ["ROD", 64], ["INC", 48], ["ROC", 48]] as const) {
      const sell = cell(symbol);
      const [label, row] = [...(sell.querySelector(".cu-fund-row__stack") as HTMLElement).children] as HTMLElement[];
      const value = row.firstElementChild as HTMLElement;
      await expect(label.textContent?.trim()).toBe("Sell amount");
      await expect(label).toHaveClass("cu-text-eyebrow");
      await expect(value.matches(symbol.startsWith("IN") ? "cu-amount-input" : ".cu-text-body-strong-numeric")).toBe(true);
      const [l, v, c] = [label, value, sell].map((e) => e.getBoundingClientRect());
      await expect(l.bottom <= v.top + 0.5).toBe(true);
      await expect(l.top >= c.top && v.bottom <= c.bottom).toBe(true);
      await expect(c.height).toBe(height);
    }
  },
};

/**
 * Every cell's stack starts row/padding-top below the row's top (12 Default, 2 Compact), with its label pinned to the
 * top, so the labels share one line: the fund name and every eyebrow label start at the same height.
 */
export const LabelsOnOneLine: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table class="cu-story-table"><tbody cu-fund-row mode="active" symbol="DEF01">${details("Default.")}</tbody></table>` +
      `<div class="cu-density-compact"><table class="cu-story-table"><tbody cu-fund-row mode="active" symbol="CMP01">${details("Compact.")}</tbody></table></div>`,
  }),
  play: async ({ canvas }) => {
    for (const [symbol, inset] of [["DEF01", 12], ["CMP01", 2]] as const) {
      const row = canvas.getByText(symbol).closest("tr") as HTMLElement;
      const top = row.getBoundingClientRect().top;
      const firsts = [...row.children].map((cell) => cell.firstElementChild as HTMLElement);
      await expect(firsts.length).toBe(10);
      const offsets = firsts.map((e) => Math.round((e.getBoundingClientRect().top - top) * 100) / 100);
      await expect(offsets).toEqual(Array(10).fill(inset));
    }
  },
};

/**
 * Every value is centered in a row as tall as the Amount input (field/height-sm), so the values' text, the input's text
 * and the checkbox share one center line, within 0.5px: 16 + 14 = 30 below the top of the cells' stacks, which is 42
 * below the row's top at Default (12 + 30) and 32 at Compact (2 + 30). Each density has an active row with the input
 * and one with the read-only amount.
 */
export const ValuesOnOneLine: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">` +
          `<tbody cu-fund-row mode="active" symbol="IN${density ? "C" : "D"}" estShortTermGains="+$1,250.00" estLongTermGains="−$310.50" estTax="$215.40" impact="−1.2% US equity" impactStatus="toward">${details("Input.")}</tbody>` +
          `<tbody cu-fund-row mode="active" symbol="RO${density ? "C" : "D"}" sellAmount="$10,000.00" [showSellAmountInput]="false">${details("Read-only.")}</tbody>` +
          `</table></div>`
      )
      .join(""),
  }),
  play: async ({ canvas }) => {
    const center = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (r.top + r.bottom) / 2;
    };
    for (const symbol of ["IND", "ROD", "INC", "ROC"]) {
      const row = canvas.getByText(symbol).closest("tr") as HTMLElement;
      const top = (row.querySelector(".cu-fund-row__stack") as HTMLElement).getBoundingClientRect().top;
      // Every value's text (the symbol, the balance, the sell amount, the method and its Edit link, the figures, the
      // impact), the input's box (its text is centered in it), and the checkbox's box and label.
      const parts: [string, Element][] = [...row.querySelectorAll(".cu-fund-row__value")].flatMap((value) =>
        [...value.querySelectorAll(".cu-fund-row__line, .cu-fund-row__method, button, input, .cu-checkbox__label")].map((e) => [`${e.className || e.tagName}`, e] as [string, Element])
      );
      const kinds = (selector: string) => parts.filter(([, e]) => e.matches(selector)).length;
      await expect(kinds(".cu-amount-input__input")).toBe(symbol.startsWith("IN") ? 1 : 0);
      await expect(kinds(".cu-checkbox__input")).toBe(1);
      await expect(kinds(".cu-text-body-strong-numeric")).toBe(symbol.startsWith("IN") ? 4 : 5);
      const off = parts.map(([name, e]) => [name, Math.round((center(e) - top) * 100) / 100] as const).filter(([, c]) => Math.abs(c - 30) > 0.5);
      await expect(off).toEqual([]);
    }
  },
};

/** The main row is row/height tall: 64 at the Default density, 48 under cu-density-compact (each with its Details row). */
export const RowHeight: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table class="cu-story-table"><tbody cu-fund-row mode="active" symbol="DEF01">${details("Default.")}</tbody></table>` +
      `<div class="cu-density-compact"><table class="cu-story-table"><tbody cu-fund-row mode="active" symbol="CMP01">${details("Compact.")}</tbody></table></div>`,
  }),
  play: async ({ canvas }) => {
    const height = (symbol: string) => (canvas.getByText(symbol).closest("tr") as HTMLElement).getBoundingClientRect().height;
    await expect([height("DEF01"), height("CMP01")]).toEqual([64, 48]);
  },
};
