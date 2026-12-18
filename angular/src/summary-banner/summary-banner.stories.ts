// Data/Summary banner's stories. The Docs text, controls, defaults and the actions come from the definitions, the
// contract and the documentation registry, through Foundry's Angular story helpers. Every figure is fictional, from
// definitions/sample.ts: the sample sale from the taxable account (the Fund list story's), and $25,000.00 from each IRA.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
import {
  angularArgTypes,
  angularDefaultArgs,
  angularVariantGrid,
  docsText,
  variantsTemplate,
} from "@mcasey10/foundry/targets/angular/stories";
import { BANNER_COLUMNS } from "../../../definitions/banner";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { bannerValues, fundRow, orderValues } from "../../../definitions/sample";
import { breakdownLines, EFFECTIVE_RATE_LABEL } from "../../../definitions/words";
import { Figure } from "../figure/figure";
import { FundRow } from "../fund-row/fund-row";
import { FundTableHeader } from "../fund-table-header/fund-table-header";
import { breakdownSpans } from "../stories/breakdown";
import { attrs } from "../stories/lots";
import { withContent } from "../stories/measure";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { SummaryBanner } from "./summary-banner";

const NAME = "Data/Summary banner";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const TAXABLE = bannerValues("automated");
const TRADITIONAL = bannerValues("traditionalIra");
const ROTH = bannerValues("rothIra");
const BEFORE = bannerValues("automated", { beforeAnAmount: true });

/** Why an IRA's penalty is N/A: what Why? opens. */
const WHY = "No early withdrawal penalty applies at the account owner's age.";

/**
 * What Breakdown and Why? open, placed in the banner's breakdown and why slots: the automated sale's breakdown (the
 * gains, the losses, the net taxable gain, the federal tax, then the effective rate, for reference), and why an IRA's
 * penalty is N/A. Words from definitions/words.ts, figures from definitions/sample.ts.
 */
const DETAILS =
  `<div breakdown class="cu-story-breakdown">${breakdownSpans(breakdownLines())}</div>` +
  `<div why class="cu-story-breakdown"><span class="cu-text-body">${WHY}</span></div>`;

/** A banner's values as template attributes (booleans bound). */
const bound = (values: object) =>
  Object.entries(values as Record<string, string | boolean>)
    .map(([k, v]) => (typeof v === "boolean" ? `[${k}]="${v}"` : `${k}="${v}"`))
    .join(" ");

const meta: Meta<SummaryBanner> = {
  title: "Components/Data/Summary banner",
  component: SummaryBanner,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [SummaryBanner, Figure, FundRow, FundTableHeader] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    ...TAXABLE,
    change: fn(),
    targetAllocation: fn(),
  },
  render: (args) => ({ props: args, template: `<cu-summary-banner ${argsToTemplate(args)}>${DETAILS}</cu-summary-banner>` }),
};
export default meta;
type Story = StoryObj<SummaryBanner>;

/** Taxable: the sample sale, its short- and long-term gains colored by sign, its tax netted, its impact on the mix. */
export const Default: Story = { name: "Taxable (default)" };

/** Traditional IRA: the ordinary income rate (with Change), one gain or loss with no tax impact, the ordinary income
 * tax, the early withdrawal penalty with Why?. */
export const TraditionalIra: Story = { name: "Traditional IRA", args: { ...TRADITIONAL } };

/** Roth IRA: tax-free, with no Change link; a net tax of $0.00. */
export const RothIra: Story = { name: "Roth IRA", args: { ...ROTH } };

/** Before an amount (Manual mode): dashes for every figure, and no Breakdown. */
export const BeforeAnAmount: Story = { args: { ...BEFORE } };

/** Each account type before an amount: dashes for every figure and no Breakdown (Why? stays: the penalty is known). */
export const EachTypeBeforeAnAmount: Story = {
  render: () => ({
    template:
      `<div class="cu-story-stack">` +
      (["automated", "traditionalIra", "rothIra"] as const)
        .map((sale) => `<cu-summary-banner ${bound(bannerValues(sale, { beforeAnAmount: true }))}></cu-summary-banner>`)
        .join("") +
      `</div>`,
  }),
};

/**
 * Every variant, one per row (a banner is too wide to sit beside another; the Figma variant set puts them side by side):
 * Account type. Each holds what Breakdown and Why? open.
 */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Summary banner"),
        selector: "cu-summary-banner",
        inputs: (props) => ({ ...props }),
        className: "cu-variants cu-variants--stacked",
        captionClass: "cu-text-caption",
      }),
      "cu-summary-banner",
      DETAILS
    ),
};

/** The panel a Breakdown or Why? trigger opens. */
const panelOf = (trigger: Element) => document.getElementById(trigger.getAttribute("aria-controls") ?? "") as HTMLElement;

/**
 * Breakdown's panel holds the shared breakdown (definitions/words.ts), the Scenario card's too: its lines in order, the
 * effective rate last, "Effective rate (for reference)" and the sale's rate, in the muted text color (the others in the
 * primary), the line before it the tax.
 */
export const BreakdownEndsWithTheRate: Story = {
  name: "Breakdown ends with the rate",
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    await userEvent.click(trigger);
    const panel = panelOf(trigger);
    await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
    const lines = breakdownLines();
    const spans = [...panel.querySelectorAll("span")];
    await expect(spans.map((s) => s.textContent?.trim())).toEqual(lines.map((l) => `${l.label}: ${l.figure}`));
    const last = spans[spans.length - 1];
    await expect(last.textContent?.trim()).toBe(`${EFFECTIVE_RATE_LABEL}: ${orderValues().effectiveRate}`);
    await expect(lines[lines.length - 2].total).toBe(true);
    const muted = getComputedStyle(canvasElement.querySelector(".cu-summary-banner__label") as Element).getPropertyValue("--cu-color-text-muted").trim();
    const rgb = (c: string) => { const e = document.createElement("span"); e.style.color = c; document.body.append(e); const v = getComputedStyle(e).color; e.remove(); return v; };
    await expect(getComputedStyle(last).color).toBe(rgb(muted));
    for (const s of spans.slice(0, -1)) await expect(getComputedStyle(s).color).not.toBe(rgb(muted));
    await userEvent.click(trigger);
    await waitFor(() => expect(panel.matches(":popover-open")).toBe(false));
  },
};

/** In "All variants", each banner's Breakdown opens the breakdown and each Why? the reason, not an empty pop-up. */
export const AllVariantsShowTheContent: Story = {
  name: "All variants show the content",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement, userEvent }) => {
    const banners = [...canvasElement.querySelectorAll("cu-summary-banner")];
    await expect(banners.length).toBe(3);
    for (const banner of banners) {
      for (const trigger of banner.querySelectorAll(".cu-expandable__trigger")) {
        const want = trigger.textContent?.trim() === "Why?" ? WHY : breakdownLines()[3].figure;
        await userEvent.click(trigger);
        await waitFor(() => expect(panelOf(trigger).matches(":popover-open")).toBe(true));
        await expect(panelOf(trigger)).toHaveTextContent(want);
        await userEvent.click(trigger);
        await waitFor(() => expect(panelOf(trigger).matches(":popover-open")).toBe(false));
      }
    }
  },
};

/**
 * Why? never crops its words: in the traditional and Roth IRA banners, at both densities, the open pop-up wraps the
 * reason onto lines that all end inside it, as it would anywhere else (the banner's detail line doesn't wrap).
 */
export const WhyWrapsItsWords: Story = {
  name: "Why? wraps its words",
  tags: ["play-fn"],
  render: () => ({
    template: ["", "cu-density-compact"]
      .map((density) => `<div class="${density} cu-story-stack">${[TRADITIONAL, ROTH].map((v) => `<cu-summary-banner ${bound(v)}>${DETAILS}</cu-summary-banner>`).join("")}</div>`)
      .join(""),
  }),
  play: async ({ canvas, userEvent }) => {
    const whys = canvas.getAllByRole("button", { name: "Why?" });
    await expect(whys.length).toBe(4);
    for (const why of whys) {
      await userEvent.click(why);
      const panel = panelOf(why);
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
      const words = [...panel.querySelectorAll("span")].find((s) => s.textContent === WHY) as HTMLElement;
      const range = document.createRange();
      range.selectNodeContents(words);
      const lines = [...range.getClientRects()];
      const p = panel.getBoundingClientRect();
      const inside = p.right - 16 - 1 + 0.5;
      await expect(lines.length).toBeGreaterThan(1);
      await expect(lines.filter((l) => l.right > inside).length).toBe(0);
      await expect(lines[lines.length - 1].bottom).toBeLessThanOrEqual(p.bottom - 16 - 1 + 0.5);
      await userEvent.click(why);
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(false));
    }
  },
};

/** Above the fund list, as Fund Selection shows it: the banner's figures are the rows' totals. Both densities. */
export const AboveTheFundList: Story = {
  render: () => ({
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="${density} cu-story-stack"><cu-summary-banner ${bound(TAXABLE)}></cu-summary-banner>` +
          `<table class="cu-story-table"><thead><tr cu-fund-table-header></tr></thead>` +
          `<tbody cu-fund-row ${attrs(fundRow("growth", "automated"))}></tbody>` +
          `<tbody cu-fund-row ${attrs(fundRow("bond", "automated"))}></tbody>` +
          `<tbody cu-fund-row mode="inactive" ${attrs(fundRow("international"))}></tbody></table></div>`
      )
      .join(""),
  }),
};

/** The three account types, one above the other, for the tests: taxable, traditional IRA, Roth IRA, at both densities. */
const ALL_THREE = ["", "cu-density-compact"]
  .map(
    (density) =>
      `<div class="${density} cu-story-stack">` +
      [TAXABLE, TRADITIONAL, ROTH].map((v) => `<cu-summary-banner ${bound(v)}></cu-summary-banner>`).join("") +
      `</div>`
  )
  .join("");

/**
 * Each account type's columns, in order, by their labels (terms of one description list in a group named "Sale
 * summary"); the Roth IRA has no Change link, the taxable account no Why?.
 */
export const Columns: Story = {
  tags: ["play-fn"],
  render: () => ({ template: ALL_THREE }),
  play: async ({ canvasElement }) => {
    const banners = [...canvasElement.querySelectorAll("cu-summary-banner")].slice(0, 3);
    for (const [i, account] of (["taxable", "traditional IRA", "Roth IRA"] as const).entries()) {
      const b = banners[i];
      const group = b.querySelector("[role=group]") as HTMLElement;
      await expect(group.getAttribute("aria-label")).toBe("Sale summary");
      const terms = [...b.querySelectorAll("dl > div > dt")].map((t) => t.textContent?.trim());
      await expect(terms).toEqual(BANNER_COLUMNS[account].map((c) => c.label));
      const buttons = [...b.querySelectorAll("button")].map((x) => x.textContent?.trim());
      const want =
        account === "taxable" ? ["Change", "Breakdown", "Target allocation"] : account === "traditional IRA" ? ["Change", "Breakdown", "Why?", "Target allocation"] : ["Breakdown", "Why?", "Target allocation"];
      await expect(buttons).toEqual(want);
    }
  },
};

/**
 * 104 tall at both densities. In every column the label, the value row and the detail line start at the same heights
 * (16 + 4 + 32 + 4 + 16): the labels share a line, the values start on one line (aligned at their tops), the details
 * share a line. Nothing overflows its column.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({ template: ALL_THREE }),
  play: async ({ canvasElement }) => {
    for (const b of canvasElement.querySelectorAll("cu-summary-banner")) {
      const band = (b.querySelector(".cu-summary-banner") as HTMLElement).getBoundingClientRect();
      await expect(band.height).toBe(104);
      const columns = [...b.querySelectorAll(".cu-summary-banner__column")] as HTMLElement[];
      const tops = (sel: string) => columns.map((c) => c.querySelector(sel)).filter(Boolean).map((e) => Math.round(((e as HTMLElement).getBoundingClientRect().top - band.top) * 100) / 100);
      await expect(new Set(tops("dt")).size).toBe(1);
      await expect(tops("dt")[0]).toBe(16);
      await expect(new Set(tops(".cu-summary-banner__line")).size).toBe(1);
      await expect(tops(".cu-summary-banner__line")[0]).toBe(36);
      await expect(tops(".cu-summary-banner__detail").every((t) => t === 72)).toBe(true);
      for (const c of columns) {
        const room = c.getBoundingClientRect();
        const right = room.right - parseFloat(getComputedStyle(c).paddingRight);
        const over = [...c.querySelectorAll("dt, dd > *")].filter((e) => e.getBoundingClientRect().right > right + 0.5);
        await expect(over.map((e) => e.textContent?.trim())).toEqual([]);
      }
    }
  },
};

/** The gains follow their sign and the impact lines their status, through Figures; the tax stays text/primary. */
export const FiguresByDirection: Story = {
  tags: ["play-fn"],
  play: async ({ canvasElement }) => {
    const figure = (column: string, n = 0) =>
      canvasElement.querySelectorAll(`[data-column="${column}"] cu-figure .cu-figure`)[n] as HTMLElement;
    await expect(figure("Short term gains").classList.contains("cu-figure--gain")).toBe((TAXABLE.estShortTermGains ?? "").startsWith("+"));
    await expect(figure("Long term gains").classList.contains("cu-figure--loss")).toBe((TAXABLE.estLongTermGains ?? "").startsWith("−"));
    await expect(figure("Impact", 0).classList.contains(`cu-figure--${TAXABLE.impact1Status}`)).toBe(true);
    await expect(figure("Impact", 1).classList.contains(`cu-figure--${TAXABLE.impact2Status}`)).toBe(true);
    await expect(figure("Short term gains").classList.contains("cu-text-heading")).toBe(true);
    await expect(figure("Impact", 0).classList.contains("cu-text-label-strong")).toBe(true);
  },
};

/**
 * Change, Breakdown and Target allocation are buttons, reached by Tab in order. Change and Target allocation are reported
 * when activated; Breakdown opens its pop-up with the breakdown the story places in the banner's breakdown slot.
 */
export const Buttons: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Change" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.change).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    const breakdown = canvas.getByRole("button", { name: "Breakdown" });
    await expect(breakdown).toHaveFocus();
    await expect(breakdown).toHaveAttribute("aria-expanded", "false");
    await userEvent.keyboard(" ");
    await waitFor(() => expect(breakdown).toHaveAttribute("aria-expanded", "true"));
    const panel = document.getElementById(breakdown.getAttribute("aria-controls") ?? "") as HTMLElement;
    await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
    await expect(panel).toHaveTextContent(breakdownLines()[3].figure);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(panel.matches(":popover-open")).toBe(false));
    await waitFor(() => expect(breakdown).toHaveFocus());
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Target allocation" })).toHaveFocus();
    await userEvent.click(canvas.getByRole("button", { name: "Target allocation" }));
    await expect(args.targetAllocation).toHaveBeenCalledTimes(1);
  },
};
