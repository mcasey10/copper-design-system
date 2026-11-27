// Data/Lot detail header's stories. The Docs text comes from the definitions and the documentation registry, through
// Foundry's Angular story helpers. The component is a table row of column headers (tr[cu-lot-detail-header]), so every
// story renders it inside a table; a Lot details table places it in its thead.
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
import { LotDetailHeader } from "./lot-detail-header";

const NAME = "Data/Lot detail header";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<LotDetailHeader> = {
  title: "Components/Data/Lot detail header",
  component: LotDetailHeader,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [LotDetailHeader] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: angularDefaultArgs(def, CONTRACT[NAME]),
};
export default meta;
type Story = StoryObj<LotDetailHeader>;

/** A <tr> means what it means only inside a <table> and a <tbody>: the story renders it there, as "All variants" does. */
export const Default: Story = {
  render: (args) => ({ props: args, template: hostTemplate("tr[cu-lot-detail-header]", argsToTemplate(args)) }),
};

/** Its one variant, as the Figma component (no variants, no properties). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "tr[cu-lot-detail-header]",
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/**
 * Seven column headers (th, scope col), in order, the figure columns right-aligned; the row is row/nested-header-height
 * tall: 36 at the Default density, 32 under cu-density-compact.
 */
export const Headings: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table class="cu-story-lot-table"><thead><tr cu-lot-detail-header data-density="default"></tr></thead></table>` +
      `<div class="cu-density-compact"><table class="cu-story-lot-table"><thead><tr cu-lot-detail-header data-density="compact"></tr></thead></table></div>`,
  }),
  play: async ({ canvasElement }) => {
    const row = (d: string) => canvasElement.querySelector(`tr[data-density="${d}"]`) as HTMLElement;
    const cells = [...row("default").children] as HTMLElement[];
    await expect(cells.map((c) => c.tagName)).toEqual(Array(7).fill("TH"));
    await expect(cells.every((c) => c.getAttribute("scope") === "col")).toBe(true);
    await expect(cells.map((c) => c.textContent?.trim())).toEqual([
      "Shares to sell", "Shares owned", "Total cost", "Est. gain/loss", "Per share", "Est. available proceeds", "Date acquired",
    ]);
    await expect(cells.map((c) => getComputedStyle(c).textAlign)).toEqual(["left", "right", "right", "right", "right", "right", "left"]);
    await expect([row("default").getBoundingClientRect().height, row("compact").getBoundingClientRect().height]).toEqual([36, 32]);
  },
};
