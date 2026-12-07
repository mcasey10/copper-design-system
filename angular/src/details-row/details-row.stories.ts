// Data/Details row's stories. The Docs text, controls, defaults and the expandedChange action come from the definitions,
// the contract and the documentation registry, through Foundry's Angular story helpers. The component is a table row
// (tr[cu-details-row]), so every story renders it inside a table and a body, as an application does.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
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
import { Badge } from "../badge/badge";
import { LotDetailRow } from "../lot-detail-row/lot-detail-row";
import { LotDetailTotals } from "../lot-detail-totals/lot-detail-totals";
import { LotDetailsTable } from "../lot-details-table/lot-details-table";
import { LOT_DETAILS, WAIT_AND_SAVE } from "../stories/lots";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { DetailsRow } from "./details-row";

const NAME = "Data/Details row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The badge an application places in the badge slot: the clock, for a holding period. */
const BADGE = `<cu-badge badge icon="clock" label="${WAIT_AND_SAVE}"></cu-badge>`;
/** The lot details: a long-term and a short-term Lot details table, then the totals (the sample lots). */
const LOTS = LOT_DETAILS;

/** The row in a table, with the given template inside it (the badge, the lot details). */
const inTable = (args: Record<string, unknown>, content = BADGE + LOTS) => ({
  props: args,
  template: `<table class="cu-story-table"><tbody><tr cu-details-row ${argsToTemplate(args)}>${content}</tr></tbody></table>`,
});

const meta: Meta<DetailsRow> = {
  title: "Components/Data/Details row",
  component: DetailsRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [DetailsRow, Badge, LotDetailsTable, LotDetailRow, LotDetailTotals] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: {
    ...angularDefaultArgs(def, CONTRACT[NAME]),
    detailsText: "Sells long-term lots first to keep this year's tax low.",
    columns: 1,
    expandedChange: fn(),
  },
  render: (args) => inTable(args),
};
export default meta;
type Story = StoryObj<DetailsRow>;

export const Default: Story = {};

/**
 * Expanded: the chevron turns and the lot details show below, indented on the inset surface: a long-term and a
 * short-term Lot details table, then the totals of the shares chosen.
 */
export const Expanded: Story = { args: { expanded: "true" } };

/** Expanded at the Compact density. */
export const ExpandedCompact: Story = {
  args: { expanded: "true" },
  render: (args) => ({
    props: args,
    template: `<div class="cu-density-compact"><table class="cu-story-table"><tbody><tr cu-details-row ${argsToTemplate(args)}>${BADGE + LOTS}</tr></tbody></table></div>`,
  }),
};

/**
 * The lot details hold the two tables and then the totals, each starting inside the panel's indent and rule (space/32
 * and stroke/1) and filling the rest, or keeping its columns where the panel is narrower than them; all three are the
 * same width.
 */
export const LotTablesInside: Story = {
  tags: ["play-fn"],
  args: { expanded: "true" },
  play: async ({ canvasElement }) => {
    const panel = canvasElement.querySelector(".cu-details-row__lots") as HTMLElement;
    const tables = [...panel.querySelectorAll("table[cu-lot-details-table]")] as HTMLTableElement[];
    await expect(tables.map((t) => t.caption?.textContent?.trim())).toEqual(["Long-term holdings", "Short-term holdings"]);
    const totals = panel.querySelector("table[cu-lot-detail-totals]") as HTMLTableElement;
    await expect(totals.previousElementSibling).toBe(tables[1]);
    const box = panel.getBoundingClientRect();
    const [a, b, c] = [...tables, totals].map((t) => t.getBoundingClientRect());
    await expect([a.left - box.left, b.left - box.left, c.left - box.left]).toEqual([33, 33, 33]);
    await expect([b.width, c.width]).toEqual([a.width, a.width]);
    await expect(a.width >= box.width - 33 - 0.5).toBe(true);
  },
};

/** Disabled: the trigger can't be used until there is something to show, such as an amount to sell. */
export const Disabled: Story = { args: { disabled: true } };

/** Without a badge: the application places none. */
export const WithoutBadge: Story = { render: (args) => inTable(args, LOTS) };

/**
 * Every variant, one per row (a row is too wide to sit beside another; the Figma variant set puts them side by side),
 * with hover and focus forced on the trigger (the element that takes them: the row's first child is its cell).
 */
export const AllVariants: Story = {
  name: "All variants",
  parameters: {
    pseudo: { hover: '[data-state~="hover"] .cu-details-row__trigger', focusVisible: '[data-state~="focus"] .cu-details-row__trigger' },
    controls: { disable: true },
  },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Details row"),
      selector: "tr[cu-details-row]",
      inputs: (props) => ({ ...props, detailsText: "Details message" }),
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/** A click on the trigger opens and closes the lot details, reports each new value, and leaves focus on the trigger. */
export const ToggleByClick: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Lot details" });
    const panel = canvasElement.querySelector(`#${trigger.getAttribute("aria-controls")}`) as HTMLElement;
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(panel).not.toBeVisible();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(panel).toBeVisible();
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    await expect(trigger).toHaveFocus();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(panel).not.toBeVisible();
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
    await expect(args.expandedChange).toHaveBeenCalledTimes(2);
    await expect(trigger).toHaveFocus();
  },
};

/** Tab reaches the trigger; Enter opens the lot details and Space closes them, with focus staying on the trigger. */
export const ToggleByKeyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Lot details" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
    await expect(args.expandedChange).toHaveBeenCalledTimes(2);
    await expect(trigger).toHaveFocus();
  },
};

/** Disabled: the trigger is disabled, Tab passes it, and a click opens nothing and reports nothing. */
export const DisabledTrigger: Story = {
  tags: ["play-fn"],
  args: { disabled: true },
  play: async ({ canvas, args, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Lot details" });
    await expect(trigger).toBeDisabled();
    await userEvent.tab();
    await expect(trigger).not.toHaveFocus();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(args.expandedChange).not.toHaveBeenCalled();
  },
};

/** The badge slot holds the application's badge, after the details text. */
export const BadgeInTheSlot: Story = {
  tags: ["play-fn"],
  play: async ({ canvas }) => {
    const text = canvas.getByText("Sells long-term lots first to keep this year's tax low.");
    const badge = canvas.getByText(WAIT_AND_SAVE);
    await expect(badge).toBeVisible();
    await expect(text.compareDocumentPosition(badge) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  },
};

/**
 * The line is at least row/details-height tall (32 at the Default density, 28 under cu-density-compact) and grows with
 * a long details text, which wraps.
 */
export const LineHeight: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<table class="cu-story-table"><tbody><tr cu-details-row detailsText="Short text."><cu-badge badge icon="clock" label="Hold"></cu-badge></tr></tbody></table>` +
      `<div class="cu-density-compact"><table class="cu-story-table"><tbody><tr cu-details-row detailsText="Compact text."></tr></tbody></table></div>` +
      `<table class="cu-story-table cu-story-narrow"><tbody><tr cu-details-row detailsText="A long details text that explains the row in more words than fit on one line, so it wraps and the line grows with it."></tr></tbody></table>`,
  }),
  play: async ({ canvas }) => {
    const height = (text: string) => (canvas.getByText(text).closest(".cu-details-row__header") as HTMLElement).getBoundingClientRect().height;
    await expect(height("Short text.")).toBe(32);
    await expect(height("Compact text.")).toBe(28);
    await expect(height("A long details text that explains the row in more words than fit on one line, so it wraps and the line grows with it.")).toBeGreaterThan(32);
  },
};
