// Controls/Button's stories. The Docs text, controls, defaults and the press action come from the definitions, the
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
import { doubleText, expectNothingCut } from "../stories/text-size";
import { Button } from "./button";

const NAME = "Controls/Button";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<Button> = {
  title: "Components/Controls/Button",
  component: Button,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Button] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), press: fn() },
};
export default meta;
type Story = StoryObj<Button>;

/** Primary, the definitions' defaults (md, its default label). */
export const Default: Story = { name: "Primary (default)" };

export const Secondary: Story = { args: { kind: "secondary", label: "Cancel" } };

export const Link: Story = { args: { kind: "link", label: "Edit scenario" } };

/** The two sizes of a dense page, in each kind: md (48px) for a page action, sm (36px) inside a row. The link looks the same at both. */
export const Sizes: Story = {
  render: () => ({
    template: `<div class="cu-story-row">
      <cu-button kind="primary" label="Primary md"></cu-button><cu-button kind="primary" size="sm" label="Primary sm"></cu-button>
      <cu-button kind="secondary" label="Secondary md"></cu-button><cu-button kind="secondary" size="sm" label="Secondary sm"></cu-button>
      <cu-button kind="link" label="Link md"></cu-button><cu-button kind="link" size="sm" label="Link sm"></cu-button>
    </div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with hover, pressed and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-button",
      inputs: (props) => ({ ...props, label: "Button" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** A click reports press once. */
export const Press: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Button" }));
    await expect(args.press).toHaveBeenCalledTimes(1);
  },
};

/** Enter and Space activate it from the keyboard, each reporting press once. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    button.focus();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await expect(args.press).toHaveBeenCalledTimes(2);
  },
};

/** Disabled: the native button is disabled, and a click reports nothing. */
export const Disabled: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Button" });
    await expect(button).toBeDisabled();
    await userEvent.click(button);
    await expect(args.press).not.toHaveBeenCalled();
  },
};

/** The link kind is underlined (its text style), so it never relies on color alone. */
export const LinkUnderlined: Story = {
  tags: ["play-fn"],
  args: { kind: "link", label: "Edit scenario" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Edit scenario" });
    await expect(getComputedStyle(button).textDecorationLine).toBe("underline");
  },
};

/**
 * The Compact density, under the class cu-density-compact on any ancestor (here a wrapper, so the story looks the same
 * in every toolbar density): a 48px button becomes 40px, a 36px one 32px.
 */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-density-compact cu-story-row"><cu-button label="Medium"></cu-button><cu-button size="sm" label="Small"></cu-button></div>`,
  }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Medium" }).getBoundingClientRect().height).toBe(40);
    await expect(canvas.getByRole("button", { name: "Small" }).getBoundingClientRect().height).toBe(32);
  },
};

const TOUCH_STATES = [
  { label: "Default", attributes: "" },
  { label: "Hover", attributes: 'data-state="hover"' },
  { label: "Pressed", attributes: 'data-state="pressed"' },
  { label: "Focus", attributes: 'data-state="focus"' },
  { label: "Disabled", attributes: "disabled" },
];

/** lg, the touch size, each kind in its states, in a frame as wide as a phone: 48px tall, filling the frame. */
export const Touch: Story = {
  name: "Touch size",
  tags: ["narrow"],
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () => ({
    template: `<div class="cu-story-phone">${["primary", "secondary", "link"]
      .map((kind) => TOUCH_STATES.map(({ label, attributes }) => `<cu-button kind="${kind}" size="lg" label="${label}" ${attributes}></cu-button>`).join(""))
      .join("")}</div>`,
  }),
};

/** A label too long for one line wraps, and the button grows; beside other content it hugs its label, 48px tall. */
export const TouchLongLabel: Story = {
  name: "Touch size, long label",
  tags: ["narrow", "play-fn"],
  render: () => ({
    template: `<div class="cu-story-phone">
      <cu-button size="lg" label="Sell all shares of Sample International Fund With A Long Name"></cu-button>
      <cu-button kind="secondary" size="lg" label="Choose a different account to sell from"></cu-button>
      <div class="cu-story-row"><cu-button kind="secondary" size="lg" label="Sell"></cu-button><cu-button kind="link" size="lg" label="Cancel"></cu-button></div>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    await expectNothingCut(frame);
    const long = canvas.getByRole("button", { name: /^Sell all shares/ }).getBoundingClientRect();
    await expect(long.width).toBe(frame.getBoundingClientRect().width);
    await expect(long.height).toBeGreaterThan(48);
    for (const name of ["Sell", "Cancel"]) await expect(canvas.getByRole("button", { name }).getBoundingClientRect().height).toBe(48);
  },
};

/** Text at twice its size: the labels wrap and the buttons grow; nothing is cut. */
export const TouchLargeText: Story = {
  name: "Touch size, text at 200%",
  tags: ["narrow", "play-fn"],
  render: () => ({
    template: `<div class="cu-story-phone"><cu-button size="lg" label="Get recommendation"></cu-button><cu-button kind="secondary" size="lg" label="Keep the current sale"></cu-button><cu-button kind="link" size="lg" label="Cancel"></cu-button></div>`,
  }),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
  },
};

/** lg stays 48px in the Compact density, where md becomes 40px. */
export const TouchCompact: Story = {
  name: "Touch size in Compact",
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-density-compact cu-story-phone"><cu-button size="lg" label="Touch"></cu-button><cu-button kind="link" size="lg" label="Cancel"></cu-button></div>`,
  }),
  play: async ({ canvas }) => {
    for (const name of ["Touch", "Cancel"]) await expect(canvas.getByRole("button", { name }).getBoundingClientRect().height).toBe(48);
  },
};
