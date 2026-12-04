// Navigation/Section tab's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words are the library's placeholders
// (definitions/words.ts).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
import { FORCED_STATES, angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { SECTION_TABS } from "../../../definitions/words";
import { SectionTab } from "./section-tab";

const NAME = "Navigation/Section tab";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<SectionTab> = {
  title: "Components/Navigation/Section tab",
  component: SectionTab,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [SectionTab] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: SECTION_TABS[1], href: "#" },
  render: (args) => ({ props: args, template: `<cu-section-tab ${argsToTemplate(args)}></cu-section-tab>` }),
};
export default meta;
type Story = StoryObj<SectionTab>;

/** A tab at rest. */
export const Default: Story = {};

/** The selected tab: bold words and the accent line. */
export const Selected: Story = { args: { selected: "true", label: SECTION_TABS[0] } };

/** Every variant, laid out like the Figma variant set, with hover and focus forced. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-section-tab",
      inputs: (props) => ({ ...props, label: props["selected"] === "true" ? SECTION_TABS[0] : SECTION_TABS[1], href: "#" }),
      className: "cu-variants",
      captionClass: "cu-text-caption",
    }),
};

/**
 * A link to its section; selected, it is the current page (aria-current="page"), its words bold (700) and its 2px line
 * accent/default; at rest the line is transparent and the words regular (400); under the pointer the line is
 * text/primary. 48 tall, 12 at each side; the line spans the words.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  // Hover forced as the variant grid forces it: on the child of an element whose data-state holds "hover".
  parameters: { pseudo: FORCED_STATES },
  render: () => ({
    template:
      `<div class="cu-story-row"><div data-case="selected"><cu-section-tab selected="true" label="${SECTION_TABS[0]}" href="#one"></cu-section-tab></div>` +
      `<div data-case="rest"><cu-section-tab label="${SECTION_TABS[1]}" href="#two"></cu-section-tab></div>` +
      `<div data-case="hover" data-state="hover"><cu-section-tab label="${SECTION_TABS[2]}" href="#three"></cu-section-tab></div></div>`,
  }),
  play: async ({ canvasElement }) => {
    const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const toRgb = (value: string) => {
      const probe = document.createElement("span");
      probe.style.color = value;
      document.body.appendChild(probe);
      const rgb = getComputedStyle(probe).color;
      probe.remove();
      return rgb;
    };
    const part = (c: string, sel: string) => canvasElement.querySelector(`[data-case="${c}"] ${sel}`) as HTMLElement;
    const selected = part("selected", "a");
    await expect(selected).toHaveAttribute("aria-current", "page");
    await expect(getComputedStyle(part("selected", ".cu-section-tab__words")).fontWeight).toBe("700");
    await expect(getComputedStyle(part("selected", ".cu-section-tab__line")).backgroundColor).toBe(toRgb(css("--cu-color-accent-default")));
    const rest = part("rest", "a");
    await expect(rest.hasAttribute("aria-current")).toBe(false);
    await expect(getComputedStyle(part("rest", ".cu-section-tab__words")).fontWeight).toBe("400");
    await expect(getComputedStyle(part("rest", ".cu-section-tab__line")).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // Under the pointer: the story's forced hover is applied only once this test has finished, so the test reads the rule
    // itself, the one that marks the line when the host is hovered.
    const hoverRule = [...document.styleSheets]
      .flatMap((sheet) => { try { return [...sheet.cssRules]; } catch { return []; } })
      .find((r): r is CSSStyleRule => r instanceof CSSStyleRule && /\]:hover \.cu-section-tab__line/.test(r.selectorText));
    await expect(hoverRule?.style.getPropertyValue("background")).toBe("var(--cu-color-text-primary)");
    const a = selected.getBoundingClientRect();
    const words = part("selected", ".cu-section-tab__words").getBoundingClientRect();
    const line = part("selected", ".cu-section-tab__line").getBoundingClientRect();
    await expect([a.height, Math.round(words.left - a.left), line.height, Math.round(line.width), Math.round(line.bottom - a.bottom)]).toEqual([48, 12, 2, Math.round(words.width), 0]);
  },
};
