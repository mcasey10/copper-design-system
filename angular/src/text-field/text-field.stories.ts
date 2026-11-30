// Input/Text field's stories. The Docs text, controls, defaults and the valueChange action come from the definitions,
// the contract and the documentation registry, through Foundry's Angular story helpers.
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
import { TextField } from "./text-field";

const NAME = "Input/Text field";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<TextField> = {
  title: "Components/Input/Text field",
  component: TextField,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [TextField] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), valueChange: fn() },
};
export default meta;
type Story = StoryObj<TextField>;

/** With a value (Content value), the definitions' defaults. */
export const Default: Story = { name: "Value (default)" };

/** Content "placeholder": in code, the placeholder shows whenever the value is empty. */
export const Placeholder: Story = { args: { value: "" } };

/** Error: the border turns status/critical, and Helper becomes the error message. */
export const Invalid: Story = { name: "Error", args: { invalid: true, helper: "Enter a name of 40 characters or fewer" } };

export const Disabled: Story = { args: { disabled: true } };

/** Both sizes: md (48px, 200px wide) on a page, sm (28px, 120px wide) inside a table row. */
export const Sizes: Story = {
  render: () => ({
    template: `<div class="cu-story-row"><cu-text-field label="Medium"></cu-text-field><cu-text-field size="sm" label="Small"></cu-text-field></div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with focus forced. Content "placeholder" is an empty value. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-text-field",
      inputs: ({ content, ...props }) => ({ ...props, value: content === "placeholder" ? "" : "Value" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** Typing reports each new value as valueChange, and the field shows it. */
export const Typing: Story = {
  tags: ["play-fn"],
  args: { value: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByLabelText("Label");
    await userEvent.type(field, "Harbor");
    await expect(field).toHaveValue("Harbor");
    await expect(args.valueChange).toHaveBeenCalledTimes(6);
    await expect(args.valueChange).toHaveBeenLastCalledWith("Harbor");
  },
};

/** The label names the field, and the helper text describes it. Without Show label, the label is still its name. */
export const LabelAndHelper: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-text-field label="Shown label" helper="A hint"></cu-text-field><cu-text-field label="Hidden label" [showLabel]="false"></cu-text-field></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Shown label" })).toHaveAccessibleDescription("A hint");
    await expect(canvas.getByRole("textbox", { name: "Hidden label" })).toBeInTheDocument();
    await expect(canvas.queryByText("Hidden label")).toBeNull();
  },
};

/** An error is said in words and with aria-invalid, never with color alone. */
export const ErrorMessage: Story = {
  tags: ["play-fn"],
  args: { invalid: true, helper: "Enter a name of 40 characters or fewer" },
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Label" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Enter a name of 40 characters or fewer");
  },
};

/** Disabled: the native input is disabled, and typing changes nothing. */
export const DisabledTyping: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Label" });
    await expect(field).toBeDisabled();
    await userEvent.type(field, "x");
    await expect(field).toHaveValue("Value");
    await expect(args.valueChange).not.toHaveBeenCalled();
  },
};

/**
 * The Compact density, under the class cu-density-compact on any ancestor (a wrapper, so the story looks the same in
 * every toolbar density): the md field becomes 40px; the sm field stays 28px (its Compact value); widths don't change.
 */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-density-compact cu-story-row"><cu-text-field label="Medium"></cu-text-field><cu-text-field size="sm" label="Small"></cu-text-field></div>`,
  }),
  play: async ({ canvas }) => {
    const medium = canvas.getByRole("textbox", { name: "Medium" }).getBoundingClientRect();
    const small = canvas.getByRole("textbox", { name: "Small" }).getBoundingClientRect();
    await expect([medium.height, medium.width, small.height, small.width]).toEqual([40, 200, 28, 120]);
  },
};
