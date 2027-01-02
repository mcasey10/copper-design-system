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
import { CHOICES, priorityChoices } from "../../../definitions/words";
import { doubleText, expectNothingCut } from "../stories/text-size";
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

/** What a choice changes, for a Radio's content: each figure's words and its value, its direction in words and in color. */
const FIGURES = `@for (f of c.figures; track f.label) {
  <span class="cu-story-figure">
    <span class="cu-story-figure__label cu-text-body">{{ f.label }}</span>
    <span class="cu-story-figure__value cu-story-figure__value--{{ f.direction }} cu-text-body-strong-numeric">{{ f.value }}</span>
  </span>
}`;

/** The optimization priority as two cards, the parent checking the one the user selects. */
const priorities = () => ({
  props: { question: CHOICES.priority.label, choices: priorityChoices(), chosen: CHOICES.priority.options[0] as string },
  template: `<div role="radiogroup" [attr.aria-label]="question" class="cu-story-phone">
    @for (c of choices; track c.name) {
      <cu-radio size="lg" name="priority" [label]="c.name" [description]="c.description" [showDescription]="true" [checked]="chosen === c.name ? 'true' : 'false'" (checkedChange)="chosen = c.name">${FIGURES}</cu-radio>
    }
  </div>`,
});

/** lg, the touch size, in a frame as wide as a phone: two choices, each a card that says what it does and what it changes. */
export const Touch: Story = {
  name: "Touch size",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: priorities,
};

/** A tap anywhere on a card selects it. A screen reader says the label, then the description and the figures. */
export const TouchSelect: Story = {
  name: "Touch size, select",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: priorities,
  play: async ({ canvas, userEvent }) => {
    const radio = (name: string) => canvas.getByRole("radio", { name });
    const [first, second] = priorityChoices();
    for (const c of [first, second]) {
      await expect(radio(c.name)).toHaveAccessibleDescription([c.description, ...c.figures.map((f) => `${f.label} ${f.value}`)].join(" "));
      await expect(radio(c.name).getBoundingClientRect().height).toBe(24);
    }
    const card = radio(second.name).closest("label")!;
    const before = card.getBoundingClientRect();
    await userEvent.click(canvas.getByText(second.description));
    await expect(radio(second.name)).toBeChecked();
    await expect(radio(first.name)).not.toBeChecked();
    // The selected card's thicker edge moves nothing.
    await expect(card.getBoundingClientRect().height).toBe(before.height);
    await userEvent.keyboard("{ArrowUp}");
    await expect(radio(first.name)).toBeChecked();
  },
};

/** lg in its states, unselected then selected. */
export const TouchStates: Story = {
  name: "Touch size, states",
  tags: ["narrow"],
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () => ({
    template: `<div class="cu-story-phone">${["false", "true"]
      .flatMap((checked) =>
        [
          ["Default", ""],
          ["Hover", 'data-state="hover"'],
          ["Focus", 'data-state="focus"'],
          ["Disabled", "disabled"],
        ].map(
          ([label, attributes]) =>
            `<cu-radio size="lg" label="${label}" description="${checked === "true" ? "Selected" : "Not selected"}" [showDescription]="true" checked="${checked}" ${attributes}></cu-radio>`
        )
      )
      .join("")}</div>`,
  }),
};

/** A label and a description too long for one line wrap, and the card grows. */
export const TouchLongLabel: Story = {
  name: "Touch size, long label",
  tags: ["narrow", "play-fn"],
  render: () => ({
    template: `<div class="cu-story-phone">
      <cu-radio size="lg" checked="true" label="Sample International Fund With A Long Name" description="Sells the shares you choose, lot by lot, whatever tax they add." [showDescription]="true"></cu-radio>
      <cu-radio size="lg" label="A label and nothing else"></cu-radio>
    </div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expectNothingCut(canvasElement.querySelector<HTMLElement>(".cu-story-phone")!);
    const alone = canvas.getByRole("radio", { name: "A label and nothing else" }).closest("label")!;
    await expect(alone.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
  },
};

/** Text at twice its size: each line wraps, a figure goes under its words where both don't fit, and nothing is cut. */
export const TouchLargeText: Story = {
  name: "Touch size, text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: priorities,
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
  },
};
