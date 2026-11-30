// Data/Badge's stories. The Docs text, controls and defaults come from the definitions and the documentation registry,
// through Foundry's Angular story helpers.
import { moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
import {
  angularArgTypes,
  angularDefaultArgs,
  angularVariantGrid,
  docsText,
  variantsTemplate,
} from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { WAIT_AND_SAVE } from "../stories/lots";
import { Badge } from "./badge";

const NAME = "Data/Badge";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<Badge> = {
  title: "Components/Data/Badge",
  component: Badge,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Badge] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: "Hold period" },
};
export default meta;
type Story = StoryObj<Badge>;

/** The warning icon, the definitions' defaults. */
export const Default: Story = { name: "Warning (default)" };

/** Without the icon: the label still says what the badge means. */
export const WithoutIcon: Story = { name: "Without icon", args: { showIcon: false } };

/** The clock icon, for a holding period. */
export const Clock: Story = { args: { icon: "clock", label: WAIT_AND_SAVE } };

/** Every variant, laid out like the Figma variant set: so far, the warning tone with each icon. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-badge",
      inputs: (props) => ({ ...props, label: "Required" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** The label is the meaning: it is text (shown uppercase by the Badge style), and the icon is hidden from assistive technology. */
export const LabelIsTheMeaning: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Hold period")).toBeVisible();
    const icon = canvasElement.querySelector(".cu-badge__icon");
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    await expect(getComputedStyle(canvas.getByText("Hold period")).textTransform).toBe("uppercase");
  },
};

/** Icon picks the glyph: the warning sign by default, the clock when Icon is clock. The tone, and so the color, stays. */
export const IconGlyphs: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-badge label="Required"></cu-badge><cu-badge icon="clock" label="${WAIT_AND_SAVE}"></cu-badge></div>`,
  }),
  play: async ({ canvas }) => {
    const badge = (text: string) => canvas.getByText(text).closest(".cu-badge") as HTMLElement;
    const path = (text: string) => badge(text).querySelector(".cu-badge__icon path")?.getAttribute("d");
    await expect(path("Required")).toBe(GLYPHS.warning);
    await expect(path(WAIT_AND_SAVE)).toBe(GLYPHS.clock);
    await expect(badge(WAIT_AND_SAVE)).toHaveClass("cu-badge--warning");
  },
};

/** Show icon off removes the icon, not the label. */
export const IconOff: Story = {
  tags: ["play-fn"],
  args: { showIcon: false },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector(".cu-badge__icon")).toBeNull();
    await expect(canvas.getByText("Hold period")).toBeVisible();
  },
};

/**
 * The same in both densities: 2 + 16 + 2 = 20 tall at the Default density and under the class cu-density-compact (on a
 * wrapper, so the story looks the same in every toolbar density).
 */
export const Compact: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-row"><cu-badge label="Default"></cu-badge><div class="cu-density-compact"><cu-badge label="Compact"></cu-badge></div></div>`,
  }),
  play: async ({ canvas }) => {
    const height = (text: string) => (canvas.getByText(text).closest(".cu-badge") as HTMLElement).getBoundingClientRect().height;
    await expect([height("Default"), height("Compact")]).toEqual([20, 20]);
  },
};
