// Data/Summary card's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The words and figures are the sample order's
// (definitions/words.ts and definitions/sample.ts). The application places the card's body in its default slot: here a
// few lines of the order, or a Processing timeline.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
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
import { GLYPHS } from "../../../definitions/glyphs";
import { orderValues } from "../../../definitions/sample";
import { summaryCards } from "../../../definitions/words";
import { ProcessingTimeline } from "../processing-timeline/processing-timeline";
import { caption, captionOf } from "../stories/captions";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { withContent } from "../stories/measure";
import { SummaryCard } from "./summary-card";

const NAME = "Data/Summary card";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const cards = summaryCards();
const order = orderValues();

/** A line of the body: words and a figure at either end. */
const line = (words: string, figure: string) =>
  `<div class="cu-story-line cu-text-body"><span>${words}</span><span class="cu-text-body-numeric">${figure}</span></div>`;
/** The order summary's body: what was sold and the tax. */
const ORDER_BODY = line("Total sold", order.total) + line("Net taxable gain", order.netTaxableGain) + line("Est. net tax", order.totalTax);
/** The tax summary's body: the net and the tax. */
const TAX_BODY = line("Net taxable gain", order.netTaxableGain) + line("Est. net tax", order.totalTax);

const meta: Meta<SummaryCard> = {
  title: "Components/Data/Summary card",
  component: SummaryCard,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [SummaryCard, ProcessingTimeline] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), title: cards.order.title, detail: cards.order.detail, showDetail: true },
  render: (args) => ({ props: args, template: `<div class="cu-story-width-560"><cu-summary-card ${argsToTemplate(args)}>${ORDER_BODY}</cu-summary-card></div>` }),
};
export default meta;
type Story = StoryObj<SummaryCard>;

/** Each story's description, as its Docs entry shows it: the screen it comes from and what its body is. */
const SCREEN_USE = {
  order:
    "A screen's real use: the order's summary on the order screens, neutral, its account as the Detail. The body (what " +
    "was sold, the net taxable gain and the tax) is that screen's content, placed in the card's slot.",
  tax:
    "A screen's real use: the tax summary, success, the band's message saying what the sale saved after the success " +
    "sign. Its body (the net and the tax) is that screen's content, so it differs from the order summary's: the card " +
    "draws only the band and the frame around the body.",
  next:
    "A screen's real use: what happens next, its body a Processing timeline at the sample order's progress, as wide as " +
    "the page gives it.",
};

/** The order's summary: neutral, its account as the Detail. */
export const Default: Story = { name: "Neutral (default)", parameters: { docs: { description: { story: SCREEN_USE.order } } } };

/** The tax summary: success, the band's message saying what the sale saved, after the success sign. */
export const Success: Story = {
  parameters: { docs: { description: { story: SCREEN_USE.tax } } },
  args: { tone: "success", title: cards.tax.title, message: cards.tax.message, showMessage: true, showDetail: false },
  render: (args) => ({ props: args, template: `<div class="cu-story-width-560"><cu-summary-card ${argsToTemplate(args)}>${TAX_BODY}</cu-summary-card></div>` }),
};

/** What happens next: the card holds a Processing timeline at the sample order's progress, as wide as the page gives it. */
export const WhatHappensNext: Story = {
  name: "What happens next",
  parameters: { docs: { description: { story: SCREEN_USE.next } } },
  args: { title: cards.next.title, showDetail: false },
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-width-800"><cu-summary-card ${argsToTemplate(args)}><cu-processing-timeline progress="${order.progress}"></cu-processing-timeline></cu-summary-card></div>`,
  }),
};

/** Narrow (320): the Detail moves under the title, and the timeline inside stacks. */
export const Narrow: Story = {
  render: (args) => ({
    props: args,
    template:
      `<div class="cu-story-narrow cu-story-stack"><cu-summary-card ${argsToTemplate(args)}>${ORDER_BODY}</cu-summary-card>` +
      `<cu-summary-card title="${cards.next.title}"><cu-processing-timeline progress="${order.progress}"></cu-processing-timeline></cu-summary-card></div>`,
  }),
};

/** Every variant, one per row: Tone, each with its message and detail shown and a line of content. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Summary card"),
        selector: "cu-summary-card",
        inputs: (props) => ({ ...props, showDetail: true, showMessage: true }),
        className: "cu-variants cu-variants--stacked",
        captionClass: "cu-text-caption",
      }),
      "cu-summary-card",
      line("Total sold", order.total)
    ),
};

/**
 * The stories say what they show: the documentation says the body is the screen's content, not the card's, and each
 * story that shows a body (Neutral, Success, What happens next) is described as a screen's real use, so two cards'
 * different bodies read as two screens, not as a difference in the card.
 */
export const ScreenUses: Story = {
  name: "Each story is a screen's real use",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  play: async () => {
    await expect(doc?.details ?? "").toContain("the body is the screen's content");
    for (const [name, story] of [["Neutral", Default], ["Success", Success], ["What happens next", WhatHappensNext]] as const) {
      await expect(String(story.parameters?.["docs"]?.description?.story ?? ""), `${name}'s description`).toMatch(/^A screen's real use: /);
    }
  },
};

/** The probe's computed color for a token, to compare with an element's. */
function tokenColor(root: HTMLElement, token: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  root.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** The Structure story's cases' captions. */
const STRUCTURE_CAPTIONS = {
  neutral: "Neutral, heading level 2 (the default): the Detail and a message shown, no sign; the order summary's body",
  success: "Success, heading level 3: the message after the success sign; the tax summary's body",
  plain: "Neutral, heading level 4: neither the Detail nor a message",
};

/**
 * An article named by its heading (not a landmark, as the Scenario card): aria-labelledby is the heading's id, and the heading is an h2 by default, an h3 or h4
 * by headingLevel. The success sign is an image named "Success", in the success tone's message only; a neutral message
 * has none. Each tone's band: neutral surface/subtle over border/subtle, success status/info-surface over
 * status/success-border. The detail and the message show only when asked. Each case is captioned with what it shows.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      caption(STRUCTURE_CAPTIONS.neutral) +
      `<cu-summary-card data-case="neutral" title="${cards.order.title}" detail="${cards.order.detail}" [showDetail]="true" message="A neutral line" [showMessage]="true">${ORDER_BODY}</cu-summary-card>` +
      caption(STRUCTURE_CAPTIONS.success) +
      `<cu-summary-card data-case="success" tone="success" title="${cards.tax.title}" message="${cards.tax.message}" [showMessage]="true" [headingLevel]="3">${TAX_BODY}</cu-summary-card>` +
      caption(STRUCTURE_CAPTIONS.plain) +
      `<cu-summary-card data-case="plain" title="${cards.next.title}" [headingLevel]="4">${TAX_BODY}</cu-summary-card>`,
  }),
  play: async ({ canvasElement }) => {
    const card = (c: string) => canvasElement.querySelector(`cu-summary-card[data-case="${c}"]`) as HTMLElement;
    for (const [c, text] of Object.entries(STRUCTURE_CAPTIONS)) await expect(captionOf(card(c)), `${c}'s caption`).toBe(text);
    for (const [c, level, title] of [["neutral", "H2", cards.order.title], ["success", "H3", cards.tax.title], ["plain", "H4", cards.next.title]]) {
      const article = card(c).querySelector("article") as HTMLElement;
      const heading = article.querySelector(".cu-summary-card__title") as HTMLElement;
      await expect(heading.tagName).toBe(level);
      await expect(article.getAttribute("aria-labelledby")).toBe(heading.id);
      await expect(heading.textContent?.trim()).toBe(title);
      await expect(card(c).hasAttribute("title")).toBe(false);
    }
    const sign = card("success").querySelector(".cu-summary-card__message svg") as SVGElement;
    await expect(sign.getAttribute("role")).toBe("img");
    await expect(sign.getAttribute("aria-label")).toBe("Success");
    await expect(sign.querySelector("path")?.getAttribute("d")).toBe(GLYPHS.success);
    await expect(card("neutral").querySelector(".cu-summary-card__message svg")).toBeNull();
    await expect(card("neutral").querySelector(".cu-summary-card__detail")?.textContent?.trim()).toBe(cards.order.detail);
    await expect(card("plain").querySelector(".cu-summary-card__detail")).toBeNull();
    await expect(card("plain").querySelector(".cu-summary-card__message")).toBeNull();
    const band = (c: string) => getComputedStyle(card(c).querySelector(".cu-summary-card__header") as HTMLElement);
    await expect(band("neutral").backgroundColor).toBe(tokenColor(canvasElement, "--cu-color-surface-subtle"));
    await expect(band("neutral").boxShadow).toContain(tokenColor(canvasElement, "--cu-color-border-subtle"));
    await expect(band("success").backgroundColor).toBe(tokenColor(canvasElement, "--cu-color-status-info-surface"));
    await expect(band("success").boxShadow).toContain(tokenColor(canvasElement, "--cu-color-status-success-border"));
    await expect(canvasElement.querySelector("cu-summary-card section")).toBeNull();
    const edge = getComputedStyle(card("plain").querySelector("article") as HTMLElement);
    await expect(edge.borderTopColor).toBe(tokenColor(canvasElement, "--cu-color-border-default"));
    await expect(edge.backgroundColor).toBe(tokenColor(canvasElement, "--cu-color-surface-raised"));
  },
};

/** The Layout story's cases' captions, after the density's name. */
const LAYOUT_CAPTIONS = {
  title: "560 wide: a title alone",
  detail: "560 wide: the Detail at the right of the title",
  message: "560 wide: a message, which grows the band",
  long: "560 wide: a long title, truncated in one line",
  narrow: "320 wide: the Detail under the title",
};

/**
 * At 560, in both densities: a band with a title alone is row/nested-height tall (48 Default, 40 Compact); the detail
 * sits on the title's line at the right, centered on it; a message grows the band (8 + 20 + 4 + 20 + 8 = 60, its rule
 * inside, as Figma draws it); a long title truncates in one line. At 320 the detail moves under the title, left-aligned
 * with it. Each case is captioned with its density and what it shows.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: [["", "Default"], ["cu-density-compact", "Compact"]]
      .map(
        ([d, name]) =>
          `<div class="${d} cu-story-stack">` +
          caption(`${name} density, ${LAYOUT_CAPTIONS.title}`) +
          `<div class="cu-story-width-560"><cu-summary-card data-case="title" title="${cards.next.title}"></cu-summary-card></div>` +
          caption(`${name} density, ${LAYOUT_CAPTIONS.detail}`) +
          `<div class="cu-story-width-560"><cu-summary-card data-case="detail" title="${cards.order.title}" detail="${cards.order.detail}" [showDetail]="true"></cu-summary-card></div>` +
          caption(`${name} density, ${LAYOUT_CAPTIONS.message}`) +
          `<div class="cu-story-width-560"><cu-summary-card data-case="message" tone="success" title="${cards.tax.title}" message="Saved." [showMessage]="true"></cu-summary-card></div>` +
          caption(`${name} density, ${LAYOUT_CAPTIONS.long}`) +
          `<div class="cu-story-width-560"><cu-summary-card data-case="long" title="${"A title much too long for its band ".repeat(4)}" detail="${cards.order.detail}" [showDetail]="true"></cu-summary-card></div>` +
          caption(`${name} density, ${LAYOUT_CAPTIONS.narrow}`) +
          `<div class="cu-story-narrow"><cu-summary-card data-case="narrow" title="${cards.order.title}" detail="${cards.order.detail}" [showDetail]="true"></cu-summary-card></div>` +
          `</div>`
      )
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    const wanted = ["Default", "Compact"].flatMap((name) => Object.values(LAYOUT_CAPTIONS).map((words) => `${name} density, ${words}`));
    const got = [...canvasElement.querySelectorAll("cu-summary-card")].map((c) => captionOf(c.parentElement as HTMLElement));
    await expect(got).toEqual(wanted);
    const box = (e: Element) => e.getBoundingClientRect();
    for (const block of [...canvasElement.querySelectorAll(".cu-story-stack")] as HTMLElement[]) {
      const compact = block.classList.contains("cu-density-compact");
      const part = (c: string, sel: string) => block.querySelector(`cu-summary-card[data-case="${c}"] ${sel}`) as HTMLElement;
      await expect(box(part("title", ".cu-summary-card__header")).height).toBe(compact ? 40 : 48);
      const band = box(part("detail", ".cu-summary-card__header"));
      const detail = box(part("detail", ".cu-summary-card__detail"));
      const title = box(part("detail", ".cu-summary-card__title"));
      await expect(Math.abs(detail.right - (band.right - 16))).toBeLessThanOrEqual(0.5);
      await expect(Math.abs((detail.top + detail.bottom) / 2 - (title.top + title.bottom) / 2)).toBeLessThanOrEqual(0.5);
      await expect(box(part("message", ".cu-summary-card__header")).height).toBe(60);
      const long = part("long", ".cu-summary-card__title");
      await expect(box(long).height).toBe(20);
      await expect(long.scrollWidth).toBeGreaterThan(long.clientWidth);
      const narrowTitle = box(part("narrow", ".cu-summary-card__title"));
      const narrowDetail = box(part("narrow", ".cu-summary-card__detail"));
      await expect(narrowDetail.top).toBeGreaterThanOrEqual(narrowTitle.bottom);
      await expect(Math.abs(narrowDetail.left - narrowTitle.left)).toBeLessThanOrEqual(0.5);
    }
  },
};
