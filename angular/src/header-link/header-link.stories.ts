// Navigation/Header link's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words are the library's: each feature named by its
// icon (definitions/words.ts).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
import { FORCED_STATES, angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { HEADER_ICONS } from "../../../definitions/glyphs";
import { HEADER_FEATURES } from "../../../definitions/words";
import { HeaderLink } from "./header-link";

const NAME = "Navigation/Header link";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const wordsOf = (icon: string) => HEADER_FEATURES.find((f) => f.icon === icon)?.label ?? "Label";

const meta: Meta<HeaderLink> = {
  title: "Components/Navigation/Header link",
  component: HeaderLink,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [HeaderLink] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: wordsOf("search"), href: "#" },
  render: (args) => ({ props: args, template: `<cu-header-link ${argsToTemplate(args)}></cu-header-link>` }),
};
export default meta;
type Story = StoryObj<HeaderLink>;

/** Search, at rest. */
export const Default: Story = {};

/** The six features in a row, as the App header shows them. */
export const AllFeatures: Story = {
  name: "All features",
  render: () => ({
    template: `<div class="cu-story-row">${HEADER_FEATURES.map((f) => `<cu-header-link icon="${f.icon}" label="${f.label}" href="#"></cu-header-link>`).join("")}</div>`,
  }),
};

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-header-link",
      inputs: (props) => ({ ...props, label: wordsOf(String(props["icon"])), href: "#" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/**
 * Each feature is a link named by its words, its icon a 24px picture hidden from screen readers and drawn from its 24-grid
 * path; the label is underlined only under the pointer (forced in the story's second link).
 */
export const Structure: Story = {
  tags: ["play-fn"],
  // Hover forced as the variant grid forces it: on the child of an element whose data-state holds "hover".
  parameters: { pseudo: FORCED_STATES },
  render: () => ({
    template:
      `<div class="cu-story-row">${HEADER_FEATURES.map((f) => `<cu-header-link icon="${f.icon}" label="${f.label}" href="#${f.icon}"></cu-header-link>`).join("")}</div>` +
      `<div data-case="hover" data-state="hover"><cu-header-link icon="messages" label="Hovered" href="#hovered"></cu-header-link></div>`,
  }),
  play: async ({ canvas }) => {
    for (const f of HEADER_FEATURES) {
      const link = canvas.getByRole("link", { name: f.label });
      await expect(link).toHaveAttribute("href", `#${f.icon}`);
      const svg = link.querySelector("svg") as SVGSVGElement;
      await expect(svg).toHaveAttribute("aria-hidden", "true");
      await expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
      await expect(svg.querySelector("path")?.getAttribute("d")).toBe(HEADER_ICONS[f.icon]);
      const r = svg.getBoundingClientRect();
      await expect([r.width, r.height]).toEqual([24, 24]);
      await expect(getComputedStyle(link.querySelector(".cu-header-link__label") as HTMLElement).textDecorationLine).toBe("none");
    }
    // Under the pointer: the story's forced hover is applied only once this test has finished, so the test reads the rule
    // itself, the one that underlines the label when the host is hovered.
    const hoverRule = [...document.styleSheets]
      .flatMap((sheet) => { try { return [...sheet.cssRules]; } catch { return []; } })
      .find((r): r is CSSStyleRule => r instanceof CSSStyleRule && /\]:hover \.cu-header-link__label/.test(r.selectorText));
    await expect(hoverRule?.style.getPropertyValue("text-decoration-line")).toBe("underline");
  },
};
