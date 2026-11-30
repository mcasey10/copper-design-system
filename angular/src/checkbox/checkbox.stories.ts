// Controls/Checkbox's stories. The Docs text, controls, defaults and the checkedChange action come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers.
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
import { Checkbox } from "./checkbox";

const NAME = "Controls/Checkbox";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<Checkbox> = {
  title: "Components/Controls/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Checkbox] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: "Sell all shares", checkedChange: fn() },
};
export default meta;
type Story = StoryObj<Checkbox>;

/** Unchecked, the definitions' defaults. */
export const Default: Story = { name: "Unchecked (default)" };

/** Checked: the box fills and shows a check mark, so it never relies on color alone. */
export const Checked: Story = { args: { checked: "true" } };

export const Disabled: Story = {
  render: () => ({
    template: `<div class="cu-story-row"><cu-checkbox label="Unchecked" disabled></cu-checkbox><cu-checkbox label="Checked" checked="true" disabled></cu-checkbox></div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-checkbox",
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** A click on the label toggles the box and reports each new value as checkedChange. */
export const Toggle: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: "Sell all shares" });
    await userEvent.click(canvas.getByText("Sell all shares"));
    await expect(box).toBeChecked();
    await expect(args.checkedChange).toHaveBeenLastCalledWith("true");
    await userEvent.click(box);
    await expect(box).not.toBeChecked();
    await expect(args.checkedChange).toHaveBeenLastCalledWith("false");
    await expect(args.checkedChange).toHaveBeenCalledTimes(2);
  },
};

/** Tab reaches the box, and Space toggles it. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: "Sell all shares" });
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
    await expect(args.checkedChange).toHaveBeenCalledWith("true");
  },
};

/** Disabled: the native checkbox is disabled, and a click changes nothing. */
export const DisabledClick: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const box = canvas.getByRole("checkbox", { name: "Sell all shares" });
    await expect(box).toBeDisabled();
    await userEvent.click(canvas.getByText("Sell all shares"));
    await expect(box).not.toBeChecked();
    await expect(args.checkedChange).not.toHaveBeenCalled();
  },
};

/** Without Show label, the label is still the box's accessible name, and isn't shown. */
export const HiddenLabel: Story = {
  tags: ["play-fn"],
  render: () => ({ template: `<cu-checkbox label="All" [showLabel]="false"></cu-checkbox>` }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox", { name: "All" })).toBeInTheDocument();
    await expect(canvas.queryByText("All")).toBeNull();
  },
};

/**
 * The same in both densities: under the class cu-density-compact (on a wrapper, so the story looks the same in every
 * toolbar density) the box is still 16 × 16, as it is beside it at the Default density.
 */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-checkbox label="Default"></cu-checkbox><div class="cu-density-compact"><cu-checkbox label="Compact"></cu-checkbox></div></div>`,
  }),
  play: async ({ canvas }) => {
    const size = (name: string) => {
      const r = canvas.getByRole("checkbox", { name }).getBoundingClientRect();
      return [r.width, r.height];
    };
    await expect([...size("Default"), ...size("Compact")]).toEqual([16, 16, 16, 16]);
  },
};
