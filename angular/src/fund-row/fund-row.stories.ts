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
import { fundRow } from "../../../definitions/sample";
import { attrs, LOT_DETAILS, WAIT_AND_SAVE } from "../stories/lots";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { FundRow } from "./fund-row";

const NAME = "Data/Fund row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** A Details row for the details slot: the table has ten columns. */
const details = (text: string, content = "") => `<tr cu-details-row details [columns]="10" detailsText="${text}">${content}</tr>`;

/** The sample sale's rows: the growth fund (its short-term lot with the lowest gain), the bond fund (its long-term lot
 * with the largest loss), and the international fund, not in the sale. */
const GROWTH = fundRow("growth", "automated");
const BOND = fundRow("bond", "automated");
const INTERNATIONAL = fundRow("international");

/** The fund list's header, in the table's thead. */
const HEADER = `<thead><tr cu-fund-table-header></tr></thead>`;

/** A fund list: the header, an automated row with a hold-period badge, an active row and an inactive row (the
 * international fund, whose long name truncates). In a fixed table by default; `plain` puts it in a table laid out
 * automatically, as an application's plain table is. */
const fundList = (plain = false) =>
  `<table class="${plain ? "cu-story-plain-table" : "cu-story-table"}">${HEADER}
<tbody cu-fund-row ${attrs(GROWTH)}>${details("Sells the short-term lot with the lowest gain to keep this year's tax low.", `<cu-badge badge icon="clock" label="${WAIT_AND_SAVE}"></cu-badge>`)}</tbody>
<tbody cu-fund-row mode="active" ${attrs(BOND)}>${details("Sells the long-term lot with the largest loss.")}</tbody>
<tbody cu-fund-row mode="inactive" ${attrs(INTERNATIONAL)}></tbody>
</table>`;

/** Every variant, one per row, each in the plain table Foundry's hostTemplate writes (laid out automatically). */
const allVariants = () =>
  variantsTemplate({
    grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Fund row"),
    selector: "tbody[cu-fund-row]",
    inputs: (props) => ({ ...props, ...GROWTH, mode: props["mode"] }),
    className: "cu-variants cu-variants--stacked",
    captionClass: "cu-text-caption",
  });

/** The designed column widths, as in Figma (Fund adds row/padding-x); the action column takes the rest. */
const DESIGNED = [248, 128, 128, 128, 144, 120, 120, 112, 112];

const meta: Meta<FundRow> = {
  title: "Components/Data/Fund row",
  component: FundRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [FundRow, DetailsRow, Badge, FundTableHeader, LotDetailsTable, LotDetailRow, LotDetailTotals] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    ...GROWTH,
    sellAmountChange: fn(),
    sellAmountInput: fn(),
    sellAllChange: fn(),
    sell: fn(),
    cancel: fn(),
    editMethod: fn(),
    fundPress: fn(),
  },
  render: (args) => ({
    props: args,
    template: `<table class="cu-story-table"><tbody cu-fund-row ${argsToTemplate(args)}>${details("Sells the short-term lot with the lowest gain to keep this year's tax low.")}</tbody></table>`,
  }),
};
export default meta;
type Story = StoryObj<FundRow>;

/** Automated: the recommended sale, every figure read-only, with its Details row. */
export const Default: Story = { name: "Automated (default)" };

/** Active: in the sale, in Manual mode, with the Amount input, Sell all shares, the method's Edit link and Cancel. */
export const Active: Story = { args: { mode: "active", sellAmount: "" } };

/** Active with the amount set by the lots (Specific ID): the amount is read-only text. */
export const ReadOnlyAmount: Story = { name: "Read-only amount", args: { mode: "active", showSellAmountInput: false } };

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
  render: () => ({ template: fundList() }),
};

/**
 * A fund list with the active row's lot details open: both lot tables, the sale's 103.306 shares chosen from a
 * short-term lot (the amount read-only, set by the lots), and the totals, at both densities.
 */
export const FundListWithLots: Story = {
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">${HEADER}` +
          `<tbody cu-fund-row mode="active" ${attrs(GROWTH)} [showSellAmountInput]="false" method="SpecID">` +
          `<tr cu-details-row details [columns]="10" expanded="true" detailsText="Sells the short-term lot you chose.">${LOT_DETAILS}</tr></tbody>` +
          `<tbody cu-fund-row mode="inactive" ${attrs(INTERNATIONAL)}></tbody>` +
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

/** Every variant, one per row (a row is too wide to sit beside another; the Figma variant set puts them side by side): Mode. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () => allVariants(),
};

/**
 * The row holds its designed column widths in any table: in the stacked "All variants" (each variant in a table laid out
 * automatically), in the fund list (fixed layout) and in the same fund list in an application's plain table (laid out
 * automatically), on the canvas of a 1440 and of a 1600 frame (1408 and 1568 wide, whatever the viewport), every column
 * but Action is its designed width, within 0.5px, and Action takes the rest of its table (less any border spacing). The
 * stacked variants' columns line up, and each stacked table is at least its cell's width, so the spare width goes to
 * Action, never to another column. The international fund's long name truncates in both fund lists: it never widens the
 * Fund column. Measured in Inter only: every Inter face is loaded first (the preview's loader loads them; a fallback font
 * is wider and would widen the Impact column).
 */
export const ColumnWidths: Story = {
  name: "Column widths",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => {
    const variants = allVariants();
    const canvas = (frame: number, width: number) =>
      `<div class="cu-story-canvas-${frame}" data-canvas="${width}"><p class="cu-text-caption">The canvas of a ${frame} frame</p>${variants.template}${fundList()}${fundList(true)}</div>`;
    return { props: variants.props, template: canvas(1440, 1408) + canvas(1600, 1568) };
  },
  play: async ({ canvasElement }) => {
    const inter: string[] = [];
    document.fonts.forEach((face) => {
      if (face.family.replace(/["']/g, "") === "Inter") inter.push(`${face.weight} ${face.style} ${face.status}`);
    });
    await expect(inter).toEqual(["400 normal loaded", "400 italic loaded", "500 normal loaded", "600 normal loaded", "700 normal loaded"]);
    const frames = [...canvasElement.querySelectorAll("[data-canvas]")] as HTMLElement[];
    await expect(frames.map((f) => f.getBoundingClientRect().width)).toEqual([1408, 1568]);
    for (const frame of frames) {
      for (const [container, selector] of [
        ["stacked", ".cu-variants--stacked tbody[cu-fund-row] > tr.cu-fund-row"],
        ["list", "table.cu-story-table tbody[cu-fund-row] > tr.cu-fund-row"],
        ["plain", "table.cu-story-plain-table tbody[cu-fund-row] > tr.cu-fund-row"],
      ] as const) {
        const rows = [...frame.querySelectorAll(selector)] as HTMLElement[];
        await expect(rows.map((r) => r.className.match(/cu-fund-row--(\w+)/)?.[1])).toEqual(["automated", "active", "inactive"]);
        const off: string[] = [];
        const lefts: number[][] = [];
        for (const row of rows) {
          const cells = [...row.children].map((c) => c.getBoundingClientRect());
          const table = row.closest("table") as HTMLTableElement;
          const style = getComputedStyle(table);
          const spacing = style.borderCollapse === "collapse" ? 0 : parseFloat(style.borderSpacing) * (cells.length + 1);
          const want = [DESIGNED[0] + parseFloat(getComputedStyle(row).getPropertyValue("--cu-row-padding-x")), ...DESIGNED.slice(1)];
          const tableWidth = table.getBoundingClientRect().width;
          want.push(tableWidth - spacing - want.reduce((a, b) => a + b, 0));
          cells.forEach((c, i) => {
            if (Math.abs(c.width - want[i]) > 0.5) off.push(`${frame.dataset["canvas"]} ${container} ${row.className} column ${i + 1}: ${c.width}, want ${want[i]}`);
          });
          lefts.push(cells.map((c) => c.left));
          if (container === "stacked") {
            const cell = table.parentElement as HTMLElement;
            const cs = getComputedStyle(cell);
            const inside = cell.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            if (tableWidth < inside - 0.5) off.push(`${frame.dataset["canvas"]} stacked ${row.className}: table ${tableWidth} narrower than its cell ${inside}`);
          }
        }
        const apart = lefts.slice(1).flatMap((l, r) => l.map((x, i) => Math.abs(x - lefts[0][i])).filter((d) => d > 0.5).map((d) => `${container} row ${r + 2}: ${d}`));
        await expect(off).toEqual([]);
        await expect(apart).toEqual([]);
        if (container !== "stacked") {
          const name = rows[2].querySelector(".cu-fund-row__name") as HTMLElement;
          await expect(name.textContent?.trim()).toBe(INTERNATIONAL.fundName);
          await expect(`${frame.dataset["canvas"]} ${container} long name truncated: ${name.scrollWidth > name.clientWidth}`).toBe(
            `${frame.dataset["canvas"]} ${container} long name truncated: true`
          );
        }
      }
    }
  },
};

/**
 * The symbol is a Link in every mode, as the Scenario card's: a cu-link, md (Body-link, underlined, the link color),
 * with no address, so a button named by the symbol, in the fund cell's value line. Pressing it reports fundPress with the
 * row's symbol and nothing else: no other event, no pop-up, no navigation.
 */
export const SymbolIsALink: Story = {
  name: "Symbol is a link",
  tags: ["play-fn"],
  render: (args) => ({
    props: args,
    template:
      `<table class="cu-story-table">` +
      (["automated", "active", "inactive"] as const)
        .map((mode, i) => `<tbody cu-fund-row mode="${mode}" symbol="LNK0${i + 1}" (fundPress)="fundPress($event)" (sell)="sell()" (cancel)="cancel()" (editMethod)="editMethod()" (sellAllChange)="sellAllChange($event)" (sellAmountChange)="sellAmountChange($event)"></tbody>`)
        .join("") +
      `</table>`,
  }),
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const link = getComputedStyle(canvasElement.querySelector("tbody[cu-fund-row]") as Element).getPropertyValue("--cu-color-text-link").trim();
    const probe = document.createElement("span");
    probe.style.color = link;
    document.body.append(probe);
    const linkColor = getComputedStyle(probe).color;
    probe.remove();
    for (const symbol of ["LNK01", "LNK02", "LNK03"]) {
      const button = canvas.getByRole("button", { name: symbol });
      await expect(button.closest(".cu-fund-row__fund .cu-fund-row__value")).toBeTruthy();
      await expect(button.closest("cu-link")).toBeTruthy();
      await expect(button.matches(".cu-link.cu-link--md.cu-text-body-link")).toBe(true);
      await expect(getComputedStyle(button).textDecorationLine).toContain("underline");
      await expect(getComputedStyle(button).color).toBe(linkColor);
      await userEvent.click(button);
      await expect(args.fundPress).toHaveBeenLastCalledWith(symbol);
    }
    await expect(args.fundPress).toHaveBeenCalledTimes(3);
    await expect(canvasElement.querySelectorAll(".cu-fund-row__fund a[href]").length).toBe(0);
    for (const other of [args.sell, args.cancel, args.editMethod, args.sellAllChange, args.sellAmountChange]) await expect(other).not.toHaveBeenCalled();
    await expect(document.querySelectorAll(":popover-open").length).toBe(0);
  },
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

/**
 * The amount as it is typed: each keystroke in the active row's Amount input is reported as sellAmountInput, as the
 * field would hold it if left then, so the row's figures can follow the typing; the field shows what was typed, and
 * sellAmountChange comes once, on Enter.
 */
export const TypeAmount: Story = {
  name: "Amount as it is typed",
  tags: ["play-fn"],
  args: { mode: "active", sellAmount: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Sell amount, SGF01" });
    await userEvent.type(field, "25");
    await expect(args.sellAmountInput).toHaveBeenCalledTimes(2);
    await expect(args.sellAmountInput).toHaveBeenLastCalledWith("$25.00");
    await userEvent.type(field, "0");
    await expect(field).toHaveValue("250");
    await expect(args.sellAmountInput).toHaveBeenCalledTimes(3);
    await expect(args.sellAmountInput).toHaveBeenLastCalledWith("$250.00");
    await expect(args.sellAmountChange).not.toHaveBeenCalled();
    await userEvent.type(field, "{Enter}");
    await expect(field).toHaveValue("$250.00");
    await expect(args.sellAmountChange).toHaveBeenCalledTimes(1);
    await expect(args.sellAmountChange).toHaveBeenLastCalledWith("$250.00");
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
 * The sell amount's focus ring is clear of the label over the input, and stays in its row, at both densities: the label's
 * line and the input fill the cell's stack, so the ring sits inside the input's edge. It is still 2px of focus/ring.
 */
export const SellAmountFocus: Story = {
  name: "Sell amount, focused",
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density}"><table class="cu-story-table">` +
          `<tbody cu-fund-row mode="active" symbol="${density ? "CMP" : "DEF"}01" sellAmount="$10,000.00">${details("Focused.")}</tbody>` +
          `</table></div>`
      )
      .join(""),
  }),
  play: async ({ canvas }) => {
    const overlaps: string[] = [];
    for (const [symbol, density] of [["DEF01", "Default"], ["CMP01", "Compact"]] as const) {
      const field = canvas.getByRole("textbox", { name: `Sell amount, ${symbol}` });
      field.focus();
      const style = getComputedStyle(field);
      await expect([style.outlineStyle, style.outlineWidth]).toEqual(["solid", "2px"]);
      const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
      const row = field.closest("tr") as HTMLElement;
      const label = row.querySelector(".cu-fund-row__sell-amount .cu-text-eyebrow") as HTMLElement;
      await expect(label.textContent?.trim()).toBe("Sell amount");
      const [box, text, line] = [field, label, row].map((e) => e.getBoundingClientRect());
      const over = text.bottom - (box.top - reach);
      const below = box.bottom + reach - line.bottom;
      if (over > 0.5) overlaps.push(`${density}: the ring reaches ${over}px into the label's line`);
      if (below > 0.5) overlaps.push(`${density}: the ring reaches ${below}px into the row below`);
    }
    await expect(overlaps).toEqual([]);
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
          `<tbody cu-fund-row mode="active" symbol="IN${density ? "C" : "D"}" estShortTermGains="${GROWTH.estShortTermGains}" estLongTermGains="${GROWTH.estLongTermGains}" estTax="${GROWTH.estTax}" impact="${GROWTH.impact}" impactStatus="${GROWTH.impactStatus}">${details("Input.")}</tbody>` +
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
      await expect(kinds(".cu-text-body-strong-numeric")).toBe(symbol.startsWith("IN") ? 2 : 3);
      await expect(kinds("cu-figure")).toBe(3);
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
