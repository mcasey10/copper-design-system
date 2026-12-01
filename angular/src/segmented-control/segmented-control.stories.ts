// Controls/Segmented control's stories. The Docs text, controls, defaults and the selectedChange action come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. The words are the
// sale's two toggles (definitions/words.ts): the mode toggle at md, the optimization priority at sm.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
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
import { GLYPHS } from "../../../definitions/glyphs";
import { CHOICES } from "../../../definitions/words";
import { SegmentedControl } from "./segmented-control";

const NAME = "Controls/Segmented control";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const [AUTOMATED, MANUAL] = CHOICES.modes.options;
const [TAX_FIRST, BALANCE_FIRST] = CHOICES.priority.options;

const meta: Meta<SegmentedControl> = {
  title: "Components/Controls/Segmented control",
  component: SegmentedControl,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [SegmentedControl] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label1: AUTOMATED, label2: MANUAL, label: CHOICES.modes.label, selectedChange: fn() },
  render: (args) => ({ props: args, template: `<cu-segmented-control ${argsToTemplate(args)}></cu-segmented-control>` }),
};
export default meta;
type Story = StoryObj<SegmentedControl>;

/** The mode toggle (md): Automated and Manual, with their icons, Automated selected. */
export const Default: Story = { name: "Mode toggle (md, default)" };

/** The optimization priority (sm): Tax-first and Balance-first, no icons. */
export const Small: Story = {
  name: "Optimization priority (sm)",
  args: { size: "sm", label1: TAX_FIRST, label2: BALANCE_FIRST, label: CHOICES.priority.label },
};

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-segmented-control",
      inputs: (props) => ({ ...props, label1: props["size"] === "sm" ? TAX_FIRST : AUTOMATED, label2: props["size"] === "sm" ? BALANCE_FIRST : MANUAL }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** The two toggles together, as the sale's screen shows them, for the tests. */
const BOTH =
  `<div class="cu-story-row"><cu-segmented-control label="${CHOICES.modes.label}" label1="${AUTOMATED}" label2="${MANUAL}"></cu-segmented-control>` +
  `<cu-segmented-control size="sm" label="${CHOICES.priority.label}" label1="${TAX_FIRST}" label2="${BALANCE_FIRST}"></cu-segmented-control></div>`;

/** A click on the other segment selects it and reports selectedChange; the selected segment takes the accent. */
export const Click: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const manual = canvas.getByRole("radio", { name: MANUAL });
    await expect(canvas.getByRole("radio", { name: AUTOMATED })).toBeChecked();
    await userEvent.click(canvas.getByText(MANUAL));
    await waitFor(() => expect(manual).toBeChecked());
    await expect(args.selectedChange).toHaveBeenLastCalledWith("second");
    await expect(manual.closest(".cu-segmented__segment")).toHaveClass("cu-segmented__segment--selected");
  },
};

/** By keyboard: Tab enters at the selected segment, an arrow key moves and selects, as native radios do. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const automated = canvas.getByRole("radio", { name: AUTOMATED });
    const manual = canvas.getByRole("radio", { name: MANUAL });
    await userEvent.tab();
    await expect(automated).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() => expect(manual).toBeChecked());
    await expect(manual).toHaveFocus();
    await expect(args.selectedChange).toHaveBeenLastCalledWith("second");
    await userEvent.keyboard("{ArrowLeft}");
    await waitFor(() => expect(automated).toBeChecked());
    await expect(args.selectedChange).toHaveBeenLastCalledWith("first");
  },
};

/**
 * A radio group named by label; md is 39 tall with the automated and manual icons, sm 34 with none, the same in both
 * densities; the selected segment is accent/default with text/on-solid.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({ template: `<div class="cu-story-stack">${BOTH}<div class="cu-density-compact">${BOTH}</div></div>` }),
  play: async ({ canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll("[role=radiogroup]")] as HTMLElement[];
    await expect(groups.map((g) => g.getAttribute("aria-label"))).toEqual([CHOICES.modes.label, CHOICES.priority.label, CHOICES.modes.label, CHOICES.priority.label]);
    await expect(groups.map((g) => g.getBoundingClientRect().height)).toEqual([39, 34, 39, 34]);
    const paths = (g: HTMLElement) => [...g.querySelectorAll(".cu-segmented__icon path")].map((p) => p.getAttribute("d"));
    await expect(paths(groups[0])).toEqual([GLYPHS.automated, GLYPHS.manual]);
    await expect(paths(groups[1])).toEqual([]);
    const probe = document.createElement("span");
    canvasElement.appendChild(probe);
    probe.style.color = "var(--cu-color-accent-default)";
    const selected = groups[0].querySelector(".cu-segmented__segment--selected") as HTMLElement;
    await expect(getComputedStyle(selected).backgroundColor).toBe(getComputedStyle(probe).color);
    probe.style.color = "var(--cu-color-text-on-solid)";
    await expect(getComputedStyle(selected).color).toBe(getComputedStyle(probe).color);
    probe.remove();
  },
};
