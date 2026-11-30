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

/** Both sizes of each kind: md (48px) for a page action, sm (36px) inside a row. The link looks the same at both. */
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
