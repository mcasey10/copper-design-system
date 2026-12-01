// Controls/Link's stories. The Docs text, controls, defaults and the press action come from the definitions, the
// contract and the documentation registry, through Foundry's Angular story helpers.
import { moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import {
  FORCED_STATES,
  angularArgTypes,
  angularDefaultArgs,
  angularVariantGrid,
  docsText,
  variantsTemplate,
} from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { Link } from "./link";

const NAME = "Controls/Link";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<Link> = {
  title: "Components/Controls/Link",
  component: Link,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Link] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: "Transaction history", press: fn() },
};
export default meta;
type Story = StoryObj<Link>;

/** md, the definitions' defaults: Body-link, underlined. */
export const Default: Story = { name: "Md (default)" };

/** sm: Label-link, for banners and small label lines. */
export const Sm: Story = { args: { size: "sm", label: "Target allocation" } };

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-link",
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** Without an address it is a button: a click reports press. */
export const Press: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const link = canvas.getByRole("button", { name: "Transaction history" });
    await userEvent.click(link);
    await expect(args.press).toHaveBeenCalledTimes(1);
  },
};

/** Tab reaches it, and Enter activates it. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Transaction history" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.press).toHaveBeenCalledTimes(1);
  },
};

/** With an address it is a native link to it, and doesn't report press. */
export const WithAddress: Story = {
  name: "With an address",
  tags: ["play-fn"],
  args: { href: "#transaction-history" },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Transaction history" });
    await expect(link).toHaveAttribute("href", "#transaction-history");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/**
 * It hugs its line, the same in both densities: sm is 16 tall and md 20, under the class cu-density-compact as beside
 * it at the Default density.
 */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-link label="Default md"></cu-link><cu-link size="sm" label="Default sm"></cu-link><div class="cu-density-compact"><cu-link label="Compact md"></cu-link></div><div class="cu-density-compact"><cu-link size="sm" label="Compact sm"></cu-link></div></div>`,
  }),
  play: async ({ canvas }) => {
    const height = (name: string) => canvas.getByRole("button", { name }).getBoundingClientRect().height;
    await expect([height("Default md"), height("Default sm"), height("Compact md"), height("Compact sm")]).toEqual([20, 16, 20, 16]);
  },
};
