// Navigation/Section tabs' stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words are the library's placeholders
// (definitions/words.ts); an application gives its own.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, waitFor } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { NAV_LABELS, SECTION_TABS } from "../../../definitions/words";
import { SectionTabs } from "./section-tabs";

const NAME = "Navigation/Section tabs";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const SIX = SECTION_TABS.slice(0, 6).map((label, i) => ({ label, href: `#tab-${i + 1}` }));

const meta: Meta<SectionTabs> = {
  title: "Components/Navigation/Section tabs",
  component: SectionTabs,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [SectionTabs] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]) },
  render: (args) => ({ props: args, template: `<cu-section-tabs ${argsToTemplate(args)}></cu-section-tabs>` }),
};
export default meta;
type Story = StoryObj<SectionTabs>;

/** Two tabs, the first selected (the library's default). */
export const Default: Story = {};

/** Six tabs, the sixth selected, as an application's sections. */
export const SixTabs: Story = { name: "Six tabs", args: { tabs: SIX, selected: 5 } };

/** Narrow (320): the row scrolls sideways, the selected tab brought into view. */
export const Narrow: Story = {
  args: { tabs: SIX, selected: 5 },
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-section-tabs ${argsToTemplate(args)}></cu-section-tabs></div>` }),
};

/** Its one variant, as the Figma component (a single component). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({ grid: angularVariantGrid(def, CONTRACT[NAME]), selector: "cu-section-tabs", className: "cu-variants cu-variants--stacked", captionClass: "cu-text-caption" }),
};

/**
 * A navigation landmark named Sections holding a list of links, one per tab, in order; exactly one is the current page
 * (the selected one). The bar is 48 tall over a 1px line, the first tab's words 32 from its left edge.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  args: { tabs: SIX, selected: 2 },
  play: async ({ canvas, canvasElement }) => {
    const nav = canvas.getByRole("navigation", { name: NAV_LABELS.sections });
    const links = [...nav.querySelectorAll("li a")] as HTMLAnchorElement[];
    await expect(links.map((a) => a.textContent?.trim())).toEqual(SIX.map((t) => t.label));
    await expect(links.map((a) => a.getAttribute("href"))).toEqual(SIX.map((t) => t.href));
    const current = links.filter((a) => a.getAttribute("aria-current") === "page");
    await expect(current.map((a) => a.textContent?.trim())).toEqual([SIX[2].label]);
    const bar = (canvasElement.querySelector(".cu-section-tabs") as HTMLElement).getBoundingClientRect();
    const row = (canvasElement.querySelector(".cu-section-tabs__row") as HTMLElement).getBoundingClientRect();
    const firstWords = (canvasElement.querySelector(".cu-section-tab__words") as HTMLElement).getBoundingClientRect();
    await expect([row.height, Math.round(bar.height - row.height), Math.round(firstWords.left - bar.left)]).toEqual([48, 1, 32]);
  },
};

/** Narrow (320): the row is wider than the bar, scrolls sideways, and the selected (sixth) tab is in view. */
export const NarrowScroll: Story = {
  name: "Narrow scroll",
  tags: ["play-fn"],
  args: { tabs: SIX, selected: 5 },
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-section-tabs ${argsToTemplate(args)}></cu-section-tabs></div>` }),
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector(".cu-section-tabs__row") as HTMLElement;
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await expect(getComputedStyle(row).overflowX).toBe("auto");
    const selected = canvasElement.querySelector("[aria-current='page']") as HTMLElement;
    await waitFor(() => {
      const r = row.getBoundingClientRect();
      const s = selected.getBoundingClientRect();
      expect(s.left).toBeGreaterThanOrEqual(r.left - 1);
      expect(s.right).toBeLessThanOrEqual(r.right + 1);
    });
  },
};
