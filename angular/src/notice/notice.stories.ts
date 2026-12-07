// Feedback/Notice's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The application places the action, a link Button, in
// the notice's action slot. The words are fictional.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, userEvent } from "storybook/test";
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
import { GLYPHS } from "../../../definitions/glyphs";
import { Button } from "../button/button";
import { orderPlaced } from "../../../definitions/words";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { Notice } from "./notice";

const NAME = "Feedback/Notice";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The degraded-mode notice's words, and its action. */
const DEGRADED = { title: "Portfolio balancing is off", body: "No target allocation on file. This recommendation optimizes for tax impact only." };
const ACTION = `<cu-button action kind="link" size="sm" label="Set target allocation"></cu-button>`;
/** An advisory note's words: no action. */
const ADVISORY = {
  title: "About these estimates",
  body: "Estimates use federal rates only and don't include state tax. A tax professional can help with your situation.",
};

const meta: Meta<Notice> = {
  title: "Components/Feedback/Notice",
  component: Notice,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Notice, Button] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), ...DEGRADED },
  render: (args) => ({ props: args, template: `<cu-notice ${argsToTemplate(args)}>${ACTION}</cu-notice>` }),
};
export default meta;
type Story = StoryObj<Notice>;

/** The degraded-mode notice: no target allocation, so the recommendation optimizes for tax only; the action sets one. */
export const Default: Story = { name: "Warning (default)" };

/** Neutral: an advisory note that shouldn't alarm, with no action. */
export const Neutral: Story = {
  args: { tone: "neutral", ...ADVISORY },
  render: (args) => ({ props: args, template: `<cu-notice ${argsToTemplate(args)}></cu-notice>` }),
};

/** Success: the order is placed (the sample order's confirmation), with no action. */
export const Success: Story = {
  args: { tone: "success", ...orderPlaced(), showTitle: true },
  render: (args) => ({ props: args, template: `<cu-notice ${argsToTemplate(args)}></cu-notice>` }),
};

/** Without a title: the icon and the action sit on the body's first line. */
export const WithoutTitle: Story = { name: "Without title", args: { showTitle: false } };

/** Without an action: the application places none. */
export const WithoutAction: Story = {
  name: "Without action",
  render: (args) => ({ props: args, template: `<cu-notice ${argsToTemplate(args)}></cu-notice>` }),
};

/** A narrow notice: the body wraps and the notice grows; the icon and the action stay on the title's line. */
export const Narrow: Story = {
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-notice ${argsToTemplate(args)}>${ACTION}</cu-notice></div>` }),
};

/** Every variant, one per row (a notice is as wide as a fund list; the Figma variant set puts them side by side): Tone. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Notice"),
      selector: "cu-notice",
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/**
 * Each tone's icon is an image named by the tone, with its own glyph: the warning sign, the information sign, or the
 * success sign (a check in a ring). The element carries no title attribute (no tooltip).
 */
export const Tones: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<cu-notice data-case="warning" title="${DEGRADED.title}" body="${DEGRADED.body}">${ACTION}</cu-notice>` +
      `<cu-notice data-case="neutral" tone="neutral" title="${ADVISORY.title}" body="${ADVISORY.body}"></cu-notice>` +
      `<cu-notice data-case="success" tone="success" title="${orderPlaced().title}" body="${orderPlaced().body}"></cu-notice>`,
  }),
  play: async ({ canvasElement }) => {
    for (const [tone, name, glyph] of [["warning", "Warning", GLYPHS.warning], ["neutral", "Information", GLYPHS.info], ["success", "Success", GLYPHS.success]] as const) {
      const notice = canvasElement.querySelector(`cu-notice[data-case="${tone}"]`) as HTMLElement;
      const icon = notice.querySelector("svg") as SVGElement;
      await expect(icon.getAttribute("role")).toBe("img");
      await expect(icon.getAttribute("aria-label")).toBe(name);
      await expect(icon.querySelector("path")?.getAttribute("d")).toBe(glyph);
      await expect(notice.hasAttribute("title")).toBe(false);
    }
    // The success notice's surface and edge: status/info-surface, a 1px status/success-border inset.
    const success = canvasElement.querySelector('cu-notice[data-case="success"] .cu-notice') as HTMLElement;
    const probe = document.createElement("span");
    probe.style.color = "var(--cu-color-status-info-surface)";
    canvasElement.appendChild(probe);
    await expect(getComputedStyle(success).backgroundColor).toBe(getComputedStyle(probe).color);
    probe.style.color = "var(--cu-color-status-success-border)";
    await expect(getComputedStyle(success).boxShadow).toContain(getComputedStyle(probe).color);
    probe.remove();
  },
};

/**
 * With a title the notice is 72 tall (16 + 20 + 20 + 16), without one 52, the same at both densities. The icon's and
 * the action's centers are the first line's (the title's, or the body's without one), within 0.5px, also in a narrow
 * notice whose body wraps.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (d) =>
          `<div class="${d}">` +
          `<cu-notice data-case="title" title="${DEGRADED.title}" body="${DEGRADED.body}">${ACTION}</cu-notice>` +
          `<cu-notice data-case="untitled" [showTitle]="false" body="${DEGRADED.body}">${ACTION}</cu-notice>` +
          `<div class="cu-story-narrow"><cu-notice data-case="narrow" title="${DEGRADED.title}" body="${DEGRADED.body}">${ACTION}</cu-notice></div>` +
          `<div class="cu-story-narrow"><cu-notice data-case="narrow" [showTitle]="false" body="${DEGRADED.body}">${ACTION}</cu-notice></div>` +
          `</div>`
      )
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    const center = (e: Element) => {
      const r = e.getBoundingClientRect();
      return (r.top + r.bottom) / 2;
    };
    /** The center of an element's first line: its top plus half its line height. */
    const firstLine = (e: HTMLElement) => e.getBoundingClientRect().top + parseFloat(getComputedStyle(e).lineHeight) / 2;
    const heights: number[] = [];
    for (const notice of [...canvasElement.querySelectorAll("cu-notice")] as HTMLElement[]) {
      if (notice.dataset["case"] !== "narrow") heights.push(notice.getBoundingClientRect().height);
      const first = notice.querySelector(".cu-notice__text p") as HTMLElement;
      await expect(Math.abs(center(notice.querySelector("svg")!) - firstLine(first))).toBeLessThanOrEqual(0.5);
      await expect(Math.abs(center(notice.querySelector("cu-button")!) - firstLine(first))).toBeLessThanOrEqual(0.5);
    }
    await expect(heights).toEqual([72, 52, 72, 52]);
  },
};

/** The action is the application's link Button: Tab reaches it, and it reports its press. */
export const ActionByKeyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const button = canvasElement.querySelector("cu-notice cu-button button") as HTMLButtonElement;
    await expect(document.activeElement).toBe(button);
    await expect(button.textContent?.trim()).toBe("Set target allocation");
  },
};
