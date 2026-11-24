// Input/Amount input's stories. The Docs text, controls, defaults and the valueChange action come from the definitions,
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
import { AmountInput } from "./amount-input";

const NAME = "Input/Amount input";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** Each Unit's sample value, as the field formats it. */
const SAMPLE: Record<string, string> = { dollars: "$1,250.00", shares: "12.500" };

/**
 * Leaves a field as a person would: Tab moves the focus on. check:interactions runs the stories in a headless page that
 * doesn't have the window's focus, where the browser fires no blur event, so this then fires the one a focused browser
 * fires. Where a real blur already ran, the second finds the value formatted and reports nothing more.
 */
async function leave(field: HTMLElement, userEvent: { tab: () => Promise<void> }): Promise<void> {
  await userEvent.tab();
  field.dispatchEvent(new FocusEvent("blur"));
}

const meta: Meta<AmountInput> = {
  title: "Components/Input/Amount input",
  component: AmountInput,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AmountInput] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), value: SAMPLE["dollars"], valueChange: fn() },
};
export default meta;
type Story = StoryObj<AmountInput>;

export const Default: Story = {};

/** Unit "shares": three decimals. */
export const Shares: Story = { args: { unit: "shares", label: "Shares", value: SAMPLE["shares"] } };

/** Error: the border turns status/critical, and Helper becomes the error message. */
export const Invalid: Story = { name: "Error", args: { invalid: true, helper: "Enter no more than the fund's balance" } };

export const Disabled: Story = { args: { disabled: true } };

/** Both sizes: md (48px, 200px wide) on a page, sm (28px, 120px wide) inside a table row. */
export const Sizes: Story = {
  render: () => ({
    template: `<div class="cu-story-row"><cu-amount-input label="Medium" value="$1,250.00"></cu-amount-input><cu-amount-input size="sm" unit="shares" label="Small" value="12.500"></cu-amount-input></div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with focus forced. Each Unit shows its own sample value. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-amount-input",
      inputs: (props) => ({ ...props, value: SAMPLE[String(props["unit"])] }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/**
 * What is typed is read as written: 25000 becomes $25,000.00 when the field loses focus. While typing, the field shows
 * the digits and reports nothing; leaving it reports the formatted value once.
 */
export const Typing: Story = {
  tags: ["play-fn"],
  args: { value: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Amount" });
    await userEvent.type(field, "25000");
    await expect(field).toHaveValue("25000");
    await expect(args.valueChange).not.toHaveBeenCalled();
    await leave(field, userEvent);
    await expect(field).toHaveValue("$25,000.00");
    await expect(args.valueChange).toHaveBeenCalledTimes(1);
    await expect(args.valueChange).toHaveBeenLastCalledWith("$25,000.00");
  },
};

/** Formatting on blur: shares get three decimals, a decimal point marks cents, digits alone are dollars, and Enter
 * formats too. */
export const FormatOnBlur: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-amount-input unit="shares" label="Shares"></cu-amount-input><cu-amount-input label="Dollars"></cu-amount-input></div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const shares = canvas.getByRole("textbox", { name: "Shares" });
    await userEvent.type(shares, "1204.5514");
    await leave(shares, userEvent);
    await expect(shares).toHaveValue("1,204.551");
    const dollars = canvas.getByRole("textbox", { name: "Dollars" });
    await userEvent.type(dollars, "150.5{Enter}");
    await expect(dollars).toHaveValue("$150.50");
    await userEvent.clear(dollars);
    await userEvent.type(dollars, "7{Enter}");
    await expect(dollars).toHaveValue("$7.00");
  },
};

/** An error is said in words and with aria-invalid, never with color alone. */
export const ErrorMessage: Story = {
  tags: ["play-fn"],
  args: { invalid: true, helper: "Enter no more than the fund's balance" },
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: "Amount" });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription("Enter no more than the fund's balance");
  },
};

/** Disabled: the native input is disabled, and typing changes nothing. */
export const DisabledTyping: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Amount" });
    await expect(field).toBeDisabled();
    await userEvent.type(field, "5");
    await expect(field).toHaveValue("$1,250.00");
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
    template: `<div class="cu-density-compact cu-story-row"><cu-amount-input label="Medium"></cu-amount-input><cu-amount-input size="sm" label="Small"></cu-amount-input></div>`,
  }),
  play: async ({ canvas }) => {
    const medium = canvas.getByRole("textbox", { name: "Medium" }).getBoundingClientRect();
    const small = canvas.getByRole("textbox", { name: "Small" }).getBoundingClientRect();
    await expect([medium.height, medium.width, small.height, small.width]).toEqual([40, 200, 28, 120]);
  },
};
