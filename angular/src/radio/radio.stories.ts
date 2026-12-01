// Controls/Radio's stories. The Docs text, controls, defaults and the checkedChange action come from the definitions,
// the contract and the documentation registry, through Foundry's Angular story helpers. A group is the parent's: the
// Group story shows one, its radios sharing a name, the parent checking the one selected.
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
import { Radio } from "./radio";

const NAME = "Controls/Radio";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<Radio> = {
  title: "Components/Controls/Radio",
  component: Radio,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Radio] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: "MinTax", checkedChange: fn() },
};
export default meta;
type Story = StoryObj<Radio>;

/** Unchecked, the definitions' defaults. */
export const Default: Story = { name: "Unchecked (default)" };

/** Checked: an accent ring and an accent dot, so the center is never empty. */
export const Checked: Story = { args: { checked: "true" } };

export const Disabled: Story = {
  render: () => ({
    template: `<div class="cu-story-row"><cu-radio label="Unchecked" disabled></cu-radio><cu-radio label="Checked" checked="true" disabled></cu-radio></div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-radio",
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** A click on the label selects the radio and reports it as checkedChange; another click changes nothing. */
export const Select: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const radio = canvas.getByRole("radio", { name: "MinTax" });
    await userEvent.click(canvas.getByText("MinTax"));
    await expect(radio).toBeChecked();
    await expect(args.checkedChange).toHaveBeenLastCalledWith("true");
    await userEvent.click(radio);
    await expect(radio).toBeChecked();
    await expect(args.checkedChange).toHaveBeenCalledTimes(1);
  },
};

/**
 * A group: three radios sharing the name "method", the parent checking the one the user selects. Tab reaches the
 * checked one; the arrow keys move the selection, and each selection reports checkedChange.
 */
export const Group: Story = {
  tags: ["play-fn"],
  render: () => ({
    props: { method: "MinTax", select: fn() },
    template: `<div role="radiogroup" aria-label="Cost basis method" class="cu-story-row">
      @for (m of ["MinTax", "Spec ID", "FIFO"]; track m) {
        <cu-radio name="method" [label]="m" [checked]="method === m ? 'true' : 'false'" (checkedChange)="method = m; select(m)"></cu-radio>
      }
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const radio = (name: string) => canvas.getByRole("radio", { name });
    await expect(radio("MinTax")).toBeChecked();
    await userEvent.tab();
    await expect(radio("MinTax")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(radio("Spec ID")).toBeChecked();
    await expect(radio("MinTax")).not.toBeChecked();
    await userEvent.click(canvas.getByText("FIFO"));
    await expect(radio("FIFO")).toBeChecked();
    await expect(radio("Spec ID")).not.toBeChecked();
  },
};

/** Disabled: the native radio is disabled, and a click changes nothing. */
export const DisabledClick: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const radio = canvas.getByRole("radio", { name: "MinTax" });
    await expect(radio).toBeDisabled();
    await userEvent.click(canvas.getByText("MinTax"));
    await expect(radio).not.toBeChecked();
    await expect(args.checkedChange).not.toHaveBeenCalled();
  },
};

/** Without Show label, the label is still the radio's accessible name, and isn't shown. */
export const HiddenLabel: Story = {
  tags: ["play-fn"],
  render: () => ({ template: `<cu-radio label="Spec ID" [showLabel]="false"></cu-radio>` }),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Spec ID" })).toBeInTheDocument();
    await expect(canvas.queryByText("Spec ID")).toBeNull();
  },
};

/** The same in both densities: under the class cu-density-compact the circle is still 16 × 16, its dot 8 × 8. */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-radio label="Default" checked="true"></cu-radio><div class="cu-density-compact"><cu-radio label="Compact" checked="true"></cu-radio></div></div>`,
  }),
  play: async ({ canvasElement, canvas }) => {
    const size = (name: string) => {
      const r = canvas.getByRole("radio", { name }).getBoundingClientRect();
      return [r.width, r.height];
    };
    const dots = [...canvasElement.querySelectorAll(".cu-radio__dot")].map((d) => d.getBoundingClientRect().width);
    await expect([...size("Default"), ...size("Compact"), ...dots]).toEqual([16, 16, 16, 16, 8, 8]);
  },
};
