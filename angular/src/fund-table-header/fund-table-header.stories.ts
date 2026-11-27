// Data/Fund table header's stories. The Docs text comes from the definitions and the documentation registry, through
// Foundry's Angular story helpers. The component is a table row of column headings (tr[cu-fund-table-header]), so every
// story renders it inside a table; a fund list places it in its thead, over its Fund rows (Fund row › Fund list).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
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
import { FundTableHeader } from "./fund-table-header";

const NAME = "Data/Fund table header";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<FundTableHeader> = {
  title: "Components/Data/Fund table header",
  component: FundTableHeader,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [FundTableHeader] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: angularDefaultArgs(def, CONTRACT[NAME]),
};
export default meta;
type Story = StoryObj<FundTableHeader>;

/** A <tr> means what it means only inside a <table>: the story renders it there, as "All variants" does. */
export const Default: Story = {
  render: (args) => ({ props: args, template: hostTemplate("tr[cu-fund-table-header]", argsToTemplate(args)) }),
};

/** Its one variant, as the Figma component (no variants, no properties). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "tr[cu-fund-table-header]",
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/**
 * Ten cells, one per Fund row column: Fund and Position are column headers (th, scope col), Fund left-aligned and
 * Position right-aligned; the other eight are empty cells (td). The cells are row/header-height tall: 36 at the Default
 * density, 32 under cu-density-compact.
 */
export const Headings: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table class="cu-story-table"><thead><tr cu-fund-table-header data-density="default"></tr></thead></table>` +
      `<div class="cu-density-compact"><table class="cu-story-table"><thead><tr cu-fund-table-header data-density="compact"></tr></thead></table></div>`,
  }),
  play: async ({ canvasElement }) => {
    const row = (d: string) => canvasElement.querySelector(`tr[data-density="${d}"]`) as HTMLElement;
    const cells = [...row("default").children] as HTMLElement[];
    await expect(cells.map((c) => c.tagName)).toEqual(["TH", "TH", ...Array(8).fill("TD")]);
    await expect(cells.slice(0, 2).map((c) => c.getAttribute("scope"))).toEqual(["col", "col"]);
    await expect(cells.map((c) => c.textContent?.trim())).toEqual(["Fund", "Position", ...Array(8).fill("")]);
    await expect(cells.slice(0, 2).map((c) => getComputedStyle(c).textAlign)).toEqual(["left", "right"]);
    const height = (d: string) => (row(d).firstElementChild as HTMLElement).getBoundingClientRect().height;
    await expect([height("default"), height("compact")]).toEqual([36, 32]);
  },
};
