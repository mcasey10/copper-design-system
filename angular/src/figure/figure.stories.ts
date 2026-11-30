// Data/Figure's stories. The Docs text, controls and defaults come from the definitions and the documentation registry,
// through Foundry's Angular story helpers. Every figure is fictional, from definitions/sample.ts.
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
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { fundRow } from "../../../definitions/sample";
import { Figure } from "./figure";

const NAME = "Data/Figure";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The sample sale's figures: a gain, a loss, and the growth fund's impact (toward the target). */
const GROWTH = fundRow("growth", "automated");
const BOND = fundRow("bond", "automated");
const SAMPLES: Record<string, string> = {
  none: BOND.estTax,
  gain: GROWTH.estShortTermGains,
  loss: BOND.estLongTermGains,
  toward: GROWTH.impact,
  away: BOND.impact,
};

const meta: Meta<Figure> = {
  title: "Components/Data/Figure",
  component: Figure,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Figure] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), direction: "gain", value: SAMPLES["gain"] },
};
export default meta;
type Story = StoryObj<Figure>;

/** None, the definitions' defaults: the dash, large, in text/primary. */
export const None: Story = { name: "None (default)", args: angularDefaultArgs(def, CONTRACT[NAME]) };

/** A gain: its plus sign, in the gain color. */
export const Default: Story = { name: "Gain" };

/** Each direction at the medium size, as a Fund row shows them. */
export const Directions: Story = {
  render: () => ({
    template:
      `<div class="cu-story-row">` +
      Object.entries(SAMPLES).map(([d, v]) => `<cu-figure data-direction="${d}" direction="${d}" size="medium" value="${v}"></cu-figure>`).join("") +
      `</div>`,
  }),
};

/** Every variant, laid out like the Figma variant set: Direction × Size. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-figure",
      inputs: (props) => ({ ...props, value: SAMPLES[props["direction"] as string] }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/** Each direction takes its color token; none is text/primary. The value keeps its sign, and never wraps. */
export const ColorFollowsDirection: Story = {
  tags: ["play-fn"],
  render: Directions.render,
  play: async ({ canvasElement }) => {
    const token = (name: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(--cu-color-${name})`;
      canvasElement.appendChild(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    };
    const ink: Record<string, string> = { none: "text-primary", gain: "finance-gain", loss: "finance-loss", toward: "finance-toward", away: "finance-away" };
    for (const [d, name] of Object.entries(ink)) {
      const span = canvasElement.querySelector(`cu-figure[data-direction="${d}"] .cu-figure`) as HTMLElement;
      await expect(getComputedStyle(span).color).toBe(token(name));
      await expect(span.textContent?.trim()).toBe(SAMPLES[d]);
      await expect(span.getClientRects().length).toBe(1);
      await expect(span.classList.contains("cu-text-body-strong-numeric")).toBe(true);
    }
  },
};
