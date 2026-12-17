// Data/Lot detail row's stories. The Docs text, controls, defaults and the actions come from the definitions, the
// contract and the documentation registry, through Foundry's Angular story helpers. The component is a table row group
// (tbody[cu-lot-detail-row]), so every story renders it inside a table, as a Lot details table holds it. Every figure is
// fictional, from definitions/sample.ts.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import {
  angularArgTypes,
  angularDefaultArgs,
  angularVariantGrid,
  docsText,
  hostTemplate,
  variantsTemplate,
} from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { attrs, GAIN_LOT, HOLD_LOT, LOSS_LOT } from "../stories/lots";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { LotDetailRow } from "./lot-detail-row";

const NAME = "Data/Lot detail row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** Three sample lots: a gain, a loss and a hold-period gain, as attributes. */
const GAIN = attrs(GAIN_LOT);
const LOSS = attrs(LOSS_LOT);
const HOLD = attrs(HOLD_LOT);
/** The gain lot's field name, which names the lot by its date. */
const FIELD = `Shares to sell, lot acquired ${GAIN_LOT.dateAcquired}`;

/** Rows in a table laid out as a Lot details table lays them out (fixed columns, borders separate, no spacing). */
const table = (rows: string, density = "") =>
  `<div class="${density}"><table class="cu-story-lot-table">${rows}</table></div>`;

const meta: Meta<LotDetailRow> = {
  title: "Components/Data/Lot detail row",
  component: LotDetailRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [LotDetailRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    sharesToSell: "0.000",
    ...GAIN_LOT,
    sharesToSellChange: fn(),
    sharesToSellInput: fn(),
    allChange: fn(),
  },
};
export default meta;
type Story = StoryObj<LotDetailRow>;

/** A <tbody> means what it means only inside a <table>: the story renders it there, as "All variants" does. */
export const Default: Story = {
  name: "Gain (default)",
  render: (args) => ({ props: args, template: hostTemplate("tbody[cu-lot-detail-row]", argsToTemplate(args)) }),
};

/** A loss: the down arrow and the minus sign, in the loss color. */
export const Loss: Story = {
  ...Default,
  args: { ...LOSS_LOT },
};

/** Hold-period: a lot that becomes long-term soon, on the warning surface with the bar, and the notice line under it. */
export const HoldPeriod: Story = {
  ...Default,
  args: { ...HOLD_LOT },
};

/** Read-only: a method other than specific lot chose the shares, shown as text where the field's digits would be. */
export const ReadOnly: Story = { ...Default, name: "Read-only shares", args: { showSharesInput: false, sharesToSell: "120.000" } };

/** A gain, a loss and a hold-period gain, in one table, at both densities. */
export const Lots: Story = {
  render: () => ({
    template: ["", "cu-density-compact"]
      .map((density) => table(`<tbody cu-lot-detail-row ${GAIN}></tbody><tbody cu-lot-detail-row ${LOSS}></tbody><tbody cu-lot-detail-row ${HOLD}></tbody>`, density))
      .join(""),
  }),
};

/** Every variant, one per row (a row is too wide to sit beside another; the Figma variant set puts them side by side): Notice × Direction. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Lot detail row"),
      selector: "tbody[cu-lot-detail-row]",
      inputs: (props) => ({ ...props, sharesOwned: GAIN_LOT.sharesOwned, totalCost: GAIN_LOT.totalCost, estProceeds: GAIN_LOT.estProceeds, dateAcquired: GAIN_LOT.dateAcquired }),
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/** Shares typed in the field are formatted to 3 decimals on Enter and reported as sharesToSellChange. */
export const EnterShares: Story = {
  ...Default,
  tags: ["play-fn"],
  args: { sharesToSell: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: FIELD });
    await userEvent.type(field, "12.5{Enter}");
    await expect(field).toHaveValue("12.500");
    await expect(args.sharesToSellChange).toHaveBeenLastCalledWith("12.500");
  },
};

/**
 * The shares as they are typed: each keystroke in the field is reported as sharesToSellInput, as the field would hold it
 * if left then, so the lot's figures can follow the typing; the field shows what was typed. Leaving the field reports
 * sharesToSellChange; checking All reports it too, and never sharesToSellInput (it isn't typing).
 */
export const TypeShares: Story = {
  ...Default,
  name: "Shares as they are typed",
  tags: ["play-fn"],
  args: { sharesToSell: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: FIELD });
    await userEvent.type(field, "12.5");
    await expect(field).toHaveValue("12.5");
    await expect(args.sharesToSellInput).toHaveBeenCalledTimes(4);
    await expect(args.sharesToSellInput).toHaveBeenLastCalledWith("12.500");
    await expect(args.sharesToSellChange).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("checkbox", { name: "All" }));
    await expect(args.sharesToSellChange).toHaveBeenLastCalledWith(GAIN_LOT.sharesOwned);
    await expect(args.sharesToSellInput).toHaveBeenCalledTimes(4);
  },
};

/** Checking All fills the field with the shares owned and reports both changes; unchecking leaves the field. */
export const AllFillsTheField: Story = {
  ...Default,
  tags: ["play-fn"],
  args: { sharesToSell: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: FIELD });
    const all = canvas.getByRole("checkbox", { name: "All" });
    await userEvent.click(all);
    await expect(args.allChange).toHaveBeenLastCalledWith(true);
    await expect(args.sharesToSellChange).toHaveBeenLastCalledWith(GAIN_LOT.sharesOwned);
    await expect(field).toHaveValue(GAIN_LOT.sharesOwned);
    await userEvent.click(all);
    await expect(args.allChange).toHaveBeenLastCalledWith(false);
    await expect(field).toHaveValue(GAIN_LOT.sharesOwned);
    await expect(args.sharesToSellChange).toHaveBeenCalledTimes(1);
  },
};

/** Read-only: no field and no checkbox; the shares are text, right-aligned in a box the field's width. */
export const ReadOnlyHasNoField: Story = {
  ...ReadOnly,
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("textbox")).toBeNull();
    await expect(canvas.queryByRole("checkbox")).toBeNull();
    const text = canvas.getByText("120.000");
    await expect(getComputedStyle(text).textAlign).toBe("right");
    const field = canvasElement.querySelector(".cu-lot-detail-row__read-only") as HTMLElement;
    await expect(field.getBoundingClientRect().width).toBe(120);
  },
};

/**
 * A row group: the values row, whose last cell is the row header (the date), and for a hold-period lot the notice line,
 * one cell spanning the seven columns. The arrow and the clock are hidden from screen readers (the sign and the title
 * say it); a gain is signed + and a loss −; figures are right-aligned.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  render: () => ({ template: table(`<tbody cu-lot-detail-row ${GAIN}></tbody><tbody cu-lot-detail-row ${LOSS}></tbody><tbody cu-lot-detail-row ${HOLD}></tbody>`) }),
  play: async ({ canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll("tbody[cu-lot-detail-row]")] as HTMLElement[];
    const rows = groups.map((g) => [...g.children].filter((c) => c.tagName === "TR"));
    await expect(rows.map((r) => r.length)).toEqual([1, 1, 2]);
    for (const [first] of rows) {
      const header = first.querySelector("th") as HTMLElement;
      await expect(header).toHaveAttribute("scope", "row");
      await expect(first.lastElementChild).toBe(header);
      const figures = [...first.querySelectorAll(".cu-lot-detail-row__figure")].map((c) => getComputedStyle(c).textAlign);
      await expect(figures).toEqual(["right", "right", "right", "right", "right"]);
      await expect(first.querySelector(".cu-lot-detail-row__arrow")).toHaveAttribute("aria-hidden", "true");
    }
    const sign = (g: HTMLElement) => (g.querySelector(".cu-lot-detail-row__direction") as HTMLElement).textContent?.trim().charAt(0);
    await expect(groups.map(sign)).toEqual(["+", "−", "+"]);
    const notice = rows[2][1].querySelector("td") as HTMLElement;
    await expect(notice).toHaveAttribute("colspan", "7");
    await expect(notice.querySelector(".cu-lot-detail-row__clock")).toHaveAttribute("aria-hidden", "true");
    await expect(notice.textContent).toContain("Wait & save opportunity");
  },
};

/**
 * Every value is centered in a row as tall as the field (field/height-sm), and the cells center their value rows, so the
 * values' text, the field's box (its text is centered in it), the checkbox and the arrow share one center line, within
 * 0.5px: the row's middle, 24 below its top at Default and 20 at Compact. Each density has an editable gain, a loss and a
 * read-only hold-period lot.
 */
export const ValuesOnOneLine: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map((density) => {
        const d = density ? "C" : "D";
        return table(
          `<tbody cu-lot-detail-row ${GAIN.replace(GAIN_LOT.dateAcquired, `GAIN-${d}`)}></tbody>` +
            `<tbody cu-lot-detail-row ${LOSS.replace(LOSS_LOT.dateAcquired, `LOSS-${d}`)}></tbody>` +
            `<tbody cu-lot-detail-row ${HOLD.replace(HOLD_LOT.dateAcquired, `HOLD-${d}`)} sharesToSell="120.000" [showSharesInput]="false"></tbody>`,
          density
        );
      })
      .join(""),
  }),
  play: async ({ canvas }) => {
    const center = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (r.top + r.bottom) / 2;
    };
    for (const [label, middle] of [["GAIN-D", 24], ["LOSS-D", 24], ["HOLD-D", 24], ["GAIN-C", 20], ["LOSS-C", 20], ["HOLD-C", 20]] as const) {
      const row = canvas.getByText(label).closest("tr") as HTMLElement;
      const top = row.getBoundingClientRect().top;
      const parts = [...row.querySelectorAll(".cu-lot-detail-row__line, input, .cu-checkbox__label, .cu-lot-detail-row__arrow")];
      const editable = !label.startsWith("HOLD");
      await expect(parts.filter((e) => e.matches("input[type=text], .cu-amount-input__input")).length).toBe(editable ? 1 : 0);
      await expect(parts.filter((e) => e.matches(".cu-checkbox__input")).length).toBe(editable ? 1 : 0);
      await expect(parts.filter((e) => e.matches(".cu-lot-detail-row__arrow")).length).toBe(1);
      // Six values (the read-only shares a seventh), the arrow, and the field and the checkbox's box and label.
      await expect(parts.length).toBe(editable ? 10 : 8);
      const off = parts.map((e) => [e.className || e.tagName, Math.round((center(e) - top) * 100) / 100] as const).filter(([, c]) => Math.abs(c - middle) > 0.5);
      await expect(off).toEqual([]);
    }
  },
};

/**
 * The values row is row/nested-height tall: 48 at the Default density, 40 under cu-density-compact; a hold-period lot
 * adds its notice line, at least row/details-height (32 / 28): 80 and 68 in all.
 */
export const RowHeight: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      table(`<tbody cu-lot-detail-row ${GAIN.replace(GAIN_LOT.dateAcquired, "GAIN-D")}></tbody><tbody cu-lot-detail-row ${HOLD.replace(HOLD_LOT.dateAcquired, "HOLD-D")}></tbody>`) +
      table(`<tbody cu-lot-detail-row ${GAIN.replace(GAIN_LOT.dateAcquired, "GAIN-C")}></tbody><tbody cu-lot-detail-row ${HOLD.replace(HOLD_LOT.dateAcquired, "HOLD-C")}></tbody>`, "cu-density-compact"),
  }),
  play: async ({ canvas }) => {
    const group = (label: string) => canvas.getByText(label).closest("tbody") as HTMLElement;
    const height = (e: Element) => e.getBoundingClientRect().height;
    await expect([height(group("GAIN-D")), height(group("HOLD-D")), height(group("GAIN-C")), height(group("HOLD-C"))]).toEqual([48, 80, 40, 68]);
    await expect(height(group("HOLD-D").children[0])).toBe(48);
    await expect(height(group("HOLD-C").children[0])).toBe(40);
  },
};
