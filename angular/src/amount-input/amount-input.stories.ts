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
import { amountToSell } from "../../../definitions/words";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { AmountInput } from "./amount-input";

const NAME = "Input/Amount input";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** Each Unit's sample value, as the field formats it. */
const SAMPLE: Record<string, string> = { dollars: "$1,250.00", shares: "12.500", percent: "55%" };

const meta: Meta<AmountInput> = {
  title: "Components/Input/Amount input",
  component: AmountInput,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AmountInput] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), value: SAMPLE["dollars"], valueChange: fn(), valueInput: fn() },
};
export default meta;
type Story = StoryObj<AmountInput>;

/** In dollars, the definitions' defaults. */
export const Default: Story = { name: "Dollars (default)" };

/** Unit "shares": three decimals. */
export const Shares: Story = { args: { unit: "shares", label: "Shares", value: SAMPLE["shares"] } };

/** Unit "percent": a whole percent, with % after it. */
export const Percent: Story = { args: { unit: "percent", label: "Percent", value: SAMPLE["percent"] } };

/** Error: the border turns status/critical, and Helper becomes the error message. */
export const Invalid: Story = { name: "Error", args: { invalid: true, helper: "Enter no more than the fund's balance" } };

export const Disabled: Story = { args: { disabled: true } };

/** The two desktop sizes: md (48px, 200px wide) on a page, sm (28px, 120px wide) inside a table row. */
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

const SELL = amountToSell();

/** The field at lg, asking how much to sell, with its words and attributes. */
const touch = (attributes = "", { label, value, helper } = SELL as { label: string; value: string; helper: string }) =>
  `<cu-amount-input size="lg" label="${label}" value="${value}" helper="${helper}" ${attributes}></cu-amount-input>`;

/**
 * lg, the touch size, in a frame as wide as a phone: 48 tall, across the frame, its text at 20, so that a phone's browser
 * doesn't zoom in on it. A phone shows its number keys.
 */
export const Touch: Story = {
  name: "Touch size",
  tags: ["narrow", "play-fn"],
  render: () => ({ template: `<div class="cu-story-phone">${touch()}</div>` }),
  play: async ({ canvas, canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    const field = canvas.getByRole("textbox", { name: SELL.label });
    await expect(field).toHaveValue(SELL.value);
    await expect(field).toHaveAttribute("inputmode", "decimal");
    await expect(getComputedStyle(field).fontSize).toBe("20px");
    await expect(field.getBoundingClientRect().height).toBe(48);
    await expect(field.getBoundingClientRect().width).toBe(frame.getBoundingClientRect().width);
    await expectNothingCut(frame);
  },
};

/** lg in its states: empty, focused, more than the account holds (and focused), and disabled. */
export const TouchStates: Story = {
  name: "Touch size, states",
  tags: ["narrow"],
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () => ({
    template:
      `<div class="cu-story-phone">${touch("", { ...SELL, value: "" })}${touch('data-state="focus"')}` +
      `${touch('[invalid]="true"', { ...SELL, ...SELL.tooMuch })}${touch('[invalid]="true" data-state="focus"', { ...SELL, ...SELL.tooMuch })}${touch("disabled")}</div>`,
  }),
};

/** A question and a helper text too long for one line wrap; the field stays 48 tall. */
export const TouchLongLabel: Story = {
  name: "Touch size, long label",
  tags: ["narrow", "play-fn"],
  render: () => ({
    template: `<div class="cu-story-phone">${touch("", { ...SELL, label: `${SELL.label} Give the amount before tax, for the whole account.`, helper: `${SELL.helper}. An order can be for any part of it.` })}</div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expectNothingCut(canvasElement.querySelector<HTMLElement>(".cu-story-phone")!);
    await expect(canvas.getByRole("textbox").getBoundingClientRect().height).toBe(48);
  },
};

/** Text at twice its size: the question and the helper text wrap, and the field grows with its amount. */
export const TouchLargeText: Story = {
  name: "Touch size, text at 200%",
  tags: ["narrow", "play-fn"],
  render: () => ({ template: `<div class="cu-story-phone">${touch()}</div>` }),
  play: async ({ canvas, canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
    const field = canvas.getByRole<HTMLInputElement>("textbox");
    await expect(field.clientHeight).toBeGreaterThanOrEqual(parseFloat(getComputedStyle(field).lineHeight));
    await expect(field.scrollWidth).toBeLessThanOrEqual(field.clientWidth);
  },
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
    await userEvent.tab();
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
    await userEvent.tab();
    await expect(shares).toHaveValue("1,204.551");
    const dollars = canvas.getByRole("textbox", { name: "Dollars" });
    await userEvent.type(dollars, "150.5{Enter}");
    await expect(dollars).toHaveValue("$150.50");
    await userEvent.clear(dollars);
    await userEvent.type(dollars, "7{Enter}");
    await expect(dollars).toHaveValue("$7.00");
  },
};

/**
 * Percent, typed: 25 becomes 25% when the field is left, a typed % is read too, 33.5 rounds to 34%, 120 stays 120% (the
 * application sets the range), and a negative number stays as typed. Each keystroke reports valueInput, as the field
 * would hold it if left then, while the field shows what was typed; valueChange comes once, on leaving the field.
 */
export const PercentTyping: Story = {
  name: "Percent typing",
  tags: ["play-fn"],
  args: { unit: "percent", label: "Stocks", value: "" },
  play: async ({ canvas, args, userEvent }) => {
    const field = canvas.getByRole("textbox", { name: "Stocks" });
    await userEvent.type(field, "3");
    await expect(args.valueInput).toHaveBeenLastCalledWith("3%");
    await userEvent.type(field, "5");
    await expect(field).toHaveValue("35");
    await expect(args.valueInput).toHaveBeenCalledTimes(2);
    await expect(args.valueInput).toHaveBeenLastCalledWith("35%");
    await expect(args.valueChange).not.toHaveBeenCalled();
    await userEvent.tab();
    await expect(field).toHaveValue("35%");
    await expect(args.valueChange).toHaveBeenCalledTimes(1);
    await expect(args.valueChange).toHaveBeenLastCalledWith("35%");
    for (const [typed, shown] of [["25%", "25%"], ["33.5", "34%"], ["120", "120%"], ["-5", "-5"]]) {
      await userEvent.clear(field);
      await userEvent.type(field, `${typed}{Enter}`);
      await expect(field).toHaveValue(shown);
      await expect(args.valueChange).toHaveBeenLastCalledWith(shown);
    }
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
