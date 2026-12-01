// Data/Allocation stacked bar's stories. The Docs text, controls and defaults come from the definitions, the contract and
// the documentation registry, through Foundry's Angular story helpers; every mix from definitions/sample.ts (the system
// recommendation's current mix, target and mix after the sale, and the stocks-only scenario's). Each bar sits in a
// wrapper as wide as Figma's (the row label and a 320 track), so its widths can be compared with the library's.
import { moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { mixes, SCENARIOS } from "../../../definitions/sample";
import { inkOf, middleOf, rowsGrid, withExtraRows } from "../stories/measure";
import { AllocationStackedBar } from "./allocation-stacked-bar";

const NAME = "Data/Allocation stacked bar";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The system recommendation's mixes, and the stocks-only scenario's after the sale. */
const MIX = mixes(SCENARIOS.recommended.picks);
const STOCKS_ONLY = mixes(SCENARIOS.stocksOnly.picks).after;
const inputsOf = (m: Record<"Stocks" | "Bonds" | "Reserves", number>) => ({ stocks: m.Stocks, bonds: m.Bonds, reserves: m.Reserves });
const MIX_BY_KIND = { current: inputsOf(MIX.current), target: inputsOf(MIX.target), after: inputsOf(MIX.after) };
type Kind = keyof typeof MIX_BY_KIND;

/** A bar's inputs as template attributes. */
const bar = (kind: Kind, size = "md", extra = "") => {
  const m = MIX_BY_KIND[kind];
  return `<cu-allocation-stacked-bar kind="${kind}" size="${size}" [stocks]="${m.stocks}" [bonds]="${m.bonds}" [reserves]="${m.reserves}" ${extra}></cu-allocation-stacked-bar>`;
};

const meta: Meta<AllocationStackedBar> = {
  title: "Components/Data/Allocation stacked bar",
  component: AllocationStackedBar,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AllocationStackedBar] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), ...MIX_BY_KIND.current },
  render: (args) => ({ props: args, template: `<div class="cu-story-bar"><cu-allocation-stacked-bar [kind]="kind" [size]="size" [showLabel]="showLabel" [showLegend]="showLegend" [showStocks]="showStocks" [showBonds]="showBonds" [showReserves]="showReserves" [stocks]="stocks" [bonds]="bonds" [reserves]="reserves"></cu-allocation-stacked-bar></div>` }),
};
export default meta;
type Story = StoryObj<AllocationStackedBar>;

/** The current mix at md, the definitions' defaults: 58% / 33% / 10% (each rounded on its own). */
export const Default: Story = { name: "Current (default)" };

/** The target: lighter, with dark labels. */
export const Target: Story = { args: { kind: "target", ...MIX_BY_KIND.target } };

/** The mix after the sale. */
export const After: Story = { args: { kind: "after", ...MIX_BY_KIND.after } };

/** sm: 12 tall, no percentages, for a summary that writes the figures beside it. */
export const Sm: Story = { args: { size: "sm" } };

/** With its legend above, naming the colors. */
export const WithLegend: Story = { name: "With legend", args: { showLegend: true } };

/** Every variant, laid out like the Figma variant set, each with its kind's sample mix; then each kind with its legend. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = angularVariantGrid(def, CONTRACT[NAME]);
    const draw = (g: typeof grid) =>
      variantsTemplate({
        grid: g,
        selector: "cu-allocation-stacked-bar",
        inputs: (props) => ({ ...props, ...MIX_BY_KIND[props["kind"] as Kind] }),
        className: "cu-variants",
        captionClass: "cu-text-caption",
      });
    const legend = rowsGrid(grid.columns, [{ label: "md · With legend", cells: grid.columns.map((kind) => ({ kind, size: "md", showLegend: true })) }]);
    return withExtraRows(draw(grid), draw(legend));
  },
};

/** "All variants" holds every Kind at both sizes, and each kind with its legend: 9 bars, 3 legends. */
export const AllVariantsHoldsTheLegend: Story = {
  name: "All variants holds the legend",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll("cu-allocation-stacked-bar").length).toBe(9);
    const legends = [...canvasElement.querySelectorAll(".cu-allocation-bar__legend")];
    await expect(legends.length).toBe(3);
    for (const l of legends) await expect(l).toHaveTextContent("StocksBondsReserves");
  },
};

/**
 * Each figure's glyphs are centered in their segment, in every kind and both densities: the middle of the digits and %
 * as the loaded font draws them (not their box) within half a pixel of the segment's middle.
 */
export const FiguresCentered: Story = {
  name: "Figures centered",
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-bar cu-story-bars">${bar("current")}${bar("target")}${bar("after")}` +
      `<div class="cu-density-compact cu-story-bars">${bar("current")}${bar("target")}${bar("after")}</div></div>`,
  }),
  play: async ({ canvasElement }) => {
    const values = [...canvasElement.querySelectorAll(".cu-allocation-bar__value")];
    await expect(values.length).toBe(18);
    for (const value of values) {
      const ink = await inkOf(value);
      const off = Math.round((ink.middle - middleOf(value.parentElement as Element)) * 100) / 100;
      await expect({ figure: value.textContent, off: Math.abs(off) <= 0.5 ? "centered" : off }).toEqual({ figure: value.textContent, off: "centered" });
    }
  },
};

/**
 * As a scenario shows them: the current mix, the target and the mix after the sale, one above the other. The bar is one
 * image named by its row label and percentages; each segment's width is its share of the track (less the 2px gaps).
 */
export const Scenario: Story = {
  tags: ["play-fn"],
  render: () => ({ template: `<div class="cu-story-bar cu-story-bars">${bar("current", "md", 'showLegend="true"')}${bar("target")}${bar("after")}</div>` }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("img", { name: "Current: Stocks 58%, Bonds 33%, Reserves 10%" })).toBeInTheDocument();
    await expect(canvas.getByRole("img", { name: "Target: Stocks 55%, Bonds 35%, Reserves 10%" })).toBeInTheDocument();
    await expect(canvas.getByRole("img", { name: "After sale: Stocks 58%, Bonds 32%, Reserves 10%" })).toBeInTheDocument();
    // The current mix's widths on its 320 track: each share of the 316 between the gaps, as Figma's picture.
    const track = canvasElement.querySelector("cu-allocation-stacked-bar .cu-allocation-bar__track") as HTMLElement;
    const widths = [...track.children].map((s) => Math.round(s.getBoundingClientRect().width * 10) / 10);
    const want = [MIX.current.Stocks, MIX.current.Bonds, MIX.current.Reserves].map((x) => Math.round(x * 3.16 * 10) / 10);
    await expect(track.getBoundingClientRect().width).toBe(320);
    for (const [i, w] of widths.entries()) await expect(Math.abs(w - want[i])).toBeLessThanOrEqual(0.6);
  },
};

/** A segment that is hidden, or has no share, takes no room; the others share the track by their shares. */
export const HiddenSegment: Story = {
  name: "Hidden segment",
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-bar cu-story-bars">${bar("after", "md", '[showReserves]="false"')}<cu-allocation-stacked-bar kind="after" [stocks]="${STOCKS_ONLY.Stocks}" [bonds]="${STOCKS_ONLY.Bonds}" [reserves]="0"></cu-allocation-stacked-bar></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("img", { name: "After sale: Stocks 58%, Bonds 32%" })).toBeInTheDocument();
    await expect(canvas.getByRole("img", { name: "After sale: Stocks 57%, Bonds 33%" })).toBeInTheDocument();
  },
};

/** The same in both densities: md is 24 tall and sm 12, under the class cu-density-compact as at the Default density. */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-bar cu-story-bars">${bar("current")}${bar("current", "sm")}<div class="cu-density-compact">${bar("current")}${bar("current", "sm")}</div></div>`,
  }),
  play: async ({ canvasElement }) => {
    const heights = [...canvasElement.querySelectorAll(".cu-allocation-bar__track")].map((t) => t.getBoundingClientRect().height);
    await expect(heights).toEqual([24, 12, 24, 12]);
  },
};
