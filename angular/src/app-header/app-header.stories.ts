// Navigation/App header's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words are the library's placeholders
// (definitions/words.ts): the letter P, Product name, the features named by their icons, Menu 1 to Menu 5.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, waitFor } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { HEADER_FEATURES, HEADER_IDENTITY, NAV_LABELS, TOP_ITEMS } from "../../../definitions/words";
import { AppHeader } from "./app-header";

const NAME = "Navigation/App header";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<AppHeader> = {
  title: "Components/Navigation/App header",
  component: AppHeader,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AppHeader] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]) },
  render: (args) => ({ props: args, template: `<div class="cu-story-canvas-1440"><cu-app-header ${argsToTemplate(args)}></cu-app-header></div>` }),
};
export default meta;
type Story = StoryObj<AppHeader>;

/** The library's header: the mark, the name, six features and five top items (Menu 1 current). */
export const Default: Story = {};

/** The mark and the name link to the application's first screen. */
export const WithHomeLink: Story = { name: "With a home link", args: { homeHref: "#home" } };

/** Row 1 alone: no top items. */
export const WithoutTopItems: Story = { name: "Without top items", args: { showTopItems: false } };

/** Narrow (320): the features' labels hide, then the name; the top items scroll sideways. */
export const Narrow: Story = {
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-app-header ${argsToTemplate(args)}></cu-app-header></div>` }),
};

/** Its one variant, as the Figma component (a single component). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({ grid: angularVariantGrid(def, CONTRACT[NAME]), selector: "cu-app-header", className: "cu-variants cu-variants--stacked", captionClass: "cu-text-caption" }),
};

/**
 * A banner landmark: the mark (hidden from screen readers) and the name; the global features, each a link named by its
 * words; a navigation landmark named Main holding the top items (each a button that opens its menu; the current one
 * aria-current). With homeHref, the mark and the name are one link named by the product's name.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  args: { homeHref: "#home" },
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole("banner");
    await expect(canvasElement.querySelector(".cu-app-header__mark")).toHaveAttribute("aria-hidden", "true");
    const home = canvas.getByRole("link", { name: HEADER_IDENTITY.productName });
    await expect(home).toHaveAttribute("href", "#home");
    for (const f of HEADER_FEATURES) await expect(canvas.getByRole("link", { name: f.label })).toBeInTheDocument();
    const nav = canvas.getByRole("navigation", { name: NAV_LABELS.main });
    await expect(banner.contains(nav)).toBe(true);
    const buttons = [...nav.querySelectorAll("button")] as HTMLButtonElement[];
    await expect(buttons.map((b) => b.textContent?.trim())).toEqual(TOP_ITEMS.slice(0, 5));
    await expect(buttons.map((b) => b.getAttribute("aria-current"))).toEqual(["true", null, null, null, null]);
  },
};

/**
 * Wide (1440): row 1 is 64 tall, the mark 32 from the left, the last feature's label ending 32 from the right; row 2 is
 * 40 tall under a 1px line, the first item's words 32 from the left. Narrower than 900 (here 800), the features' labels
 * are clipped from the screen but still name their links; narrower than 560 (here 320), the divider hides and the name
 * is clipped from the screen (it still names the home link), the mark stays, and the top items scroll sideways.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      // Each header in a section of its own, so the page holds one banner per section, and each top row named apart.
      `<section aria-label="Wide" data-case="wide" class="cu-story-canvas-1440"><cu-app-header label="Main, wide"></cu-app-header></section>` +
      `<section aria-label="Medium" data-case="mid" class="cu-story-width-800"><cu-app-header label="Main, medium"></cu-app-header></section>` +
      `<section aria-label="Narrow" data-case="narrow" class="cu-story-narrow"><cu-app-header label="Main, narrow" homeHref="#home"></cu-app-header></section>`,
  }),
  play: async ({ canvasElement }) => {
    const el = (c: string, sel: string) => canvasElement.querySelector(`[data-case="${c}"] ${sel}`) as HTMLElement;
    const box = (c: string, sel: string) => el(c, sel).getBoundingClientRect();
    const header = box("wide", ".cu-app-header");
    const row1 = box("wide", ".cu-app-header__row1");
    const mark = box("wide", ".cu-app-header__mark");
    const labels = [...canvasElement.querySelectorAll("[data-case='wide'] .cu-header-link__label")] as HTMLElement[];
    const lastLabel = labels[labels.length - 1].getBoundingClientRect();
    await expect([row1.height, Math.round(mark.left - header.left), Math.round(header.right - lastLabel.right)]).toEqual([64, 32, 32]);
    const row2 = box("wide", ".cu-app-header__items");
    const firstWords = box("wide", ".cu-top-item__words");
    await expect([row2.height, Math.round(row2.top - row1.bottom), Math.round(firstWords.left - header.left)]).toEqual([40, 1, 32]);
    await waitFor(() => expect(el("mid", ".cu-header-link__label").getBoundingClientRect().width).toBeLessThanOrEqual(1));
    const midLink = el("mid", ".cu-header-link");
    await expect(midLink.textContent?.trim()).toBe(HEADER_FEATURES[0].label);
    await expect(box("mid", ".cu-app-header__name").width).toBeGreaterThan(1);
    await expect(box("narrow", ".cu-app-header__name").width).toBeLessThanOrEqual(1);
    await expect(el("narrow", ".cu-app-header__identity").textContent?.includes(HEADER_IDENTITY.productName)).toBe(true);
    await expect(getComputedStyle(el("narrow", ".cu-app-header__divider")).display).toBe("none");
    await expect(box("narrow", ".cu-app-header__mark").width).toBe(36);
    const items = el("narrow", ".cu-app-header__items");
    await expect(items.scrollWidth).toBeGreaterThan(items.clientWidth);
  },
};
