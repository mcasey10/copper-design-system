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
import { STATUS_BADGES } from "../../../definitions/words";
import { WAIT_AND_SAVE } from "../stories/lots";
import { inkOf, middleOf, rowsGrid, withExtraRows } from "../stories/measure";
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

/** An order's statuses: info with the clock while it's processing (the order screens), success with the check once it's executed (the transaction history). */
export const Statuses: Story = {
  render: () => ({
    template:
      `<div class="cu-story-row">` +
      `<cu-badge tone="${STATUS_BADGES.Processing.tone}" icon="${STATUS_BADGES.Processing.icon}" label="${STATUS_BADGES.Processing.label}"></cu-badge>` +
      `<cu-badge tone="${STATUS_BADGES.Executed.tone}" icon="${STATUS_BADGES.Executed.icon}" label="${STATUS_BADGES.Executed.label}"></cu-badge>` +
      `<cu-badge tone="neutral" icon="info" label="Note"></cu-badge></div>`,
  }),
};

/**
 * Every variant, laid out like the Figma variant set: each tone (columns) with each icon (rows). Then each tone without
 * its icon, and every variant again under the class cu-density-compact (a badge is the same in both densities).
 */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = angularVariantGrid(def, CONTRACT[NAME]);
    const draw = (g: typeof grid) =>
      variantsTemplate({ grid: g, selector: "cu-badge", inputs: (props) => ({ ...props, label: "Required" }), className: "cu-variants", captionClass: "cu-text-caption" });
    const extra = rowsGrid(grid.columns, [
      { label: "No icon", cells: grid.columns.map((tone) => ({ tone, showIcon: false })) },
      ...grid.rows.map((row) => ({ label: `${row.label} · Compact`, cells: row.cells.map((c) => c.props) })),
    ]);
    return withExtraRows(draw(grid), draw(extra), (label) => (label.endsWith("Compact") ? "cu-density-compact" : ""));
  },
};

/**
 * "All variants" holds every tone with every icon, each tone without its icon, and every variant at Compact; in each
 * badge the label's glyphs (as the loaded font draws them, uppercase) and the icon are centered on the badge's middle,
 * within half a pixel, and every badge is 20 tall.
 */
export const LabelAndIconCentered: Story = {
  name: "Label and icon centered",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement }) => {
    const badges = [...canvasElement.querySelectorAll(".cu-badge")] as HTMLElement[];
    await expect(badges.length).toBe(16 + 4 + 16);
    await expect(badges.filter((b) => !b.querySelector(".cu-badge__icon")).length).toBe(4);
    await expect(badges.filter((b) => b.closest(".cu-density-compact")).length).toBe(16);
    const off = (a: number, b: number) => (Math.abs(a - b) <= 0.5 ? "centered" : Math.round((a - b) * 100) / 100);
    for (const badge of badges) {
      const middle = middleOf(badge);
      const icon = badge.querySelector(".cu-badge__icon");
      const label = await inkOf(badge.querySelector(".cu-badge__label") as Element);
      await expect({
        height: badge.getBoundingClientRect().height,
        label: off(label.middle, middle),
        icon: icon ? off(middleOf(icon), middle) : "none",
      }).toEqual({ height: 20, label: "centered", icon: icon ? "centered" : "none" });
    }
  },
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

/**
 * Each tone's fill and ink, from its tokens: warning amber with text/on-warning, neutral, info and success their solid
 * fills with text/on-solid; the icon is the label's color, and the info and check glyphs are the definitions'.
 */
export const ToneColors: Story = {
  name: "Tone colors",
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-row"><cu-badge label="Warning"></cu-badge><cu-badge tone="neutral" icon="info" label="Neutral"></cu-badge>` +
      `<cu-badge tone="info" icon="clock" label="Info"></cu-badge><cu-badge tone="success" icon="check" label="Success"></cu-badge></div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    /** A token's color as the browser computes it (a probe element takes it). */
    const rgb = (token: string) => {
      const probe = document.createElement("span");
      probe.style.color = `var(${token})`;
      canvasElement.appendChild(probe);
      const value = getComputedStyle(probe).color;
      probe.remove();
      return value;
    };
    const looks: [string, string, string][] = [
      ["Warning", "--cu-color-status-warning-solid", "--cu-color-text-on-warning"],
      ["Neutral", "--cu-color-status-neutral-solid", "--cu-color-text-on-solid"],
      ["Info", "--cu-color-status-info-solid", "--cu-color-text-on-solid"],
      ["Success", "--cu-color-status-success-solid", "--cu-color-text-on-solid"],
    ];
    for (const [label, fill, ink] of looks) {
      const badge = canvas.getByText(label).closest(".cu-badge") as HTMLElement;
      await expect(getComputedStyle(badge).backgroundColor).toBe(rgb(fill));
      await expect(getComputedStyle(badge).color).toBe(rgb(ink));
      await expect(getComputedStyle(badge.querySelector(".cu-badge__icon") as Element).fill).toBe(rgb(ink));
    }
    const path = (label: string) => (canvas.getByText(label).closest(".cu-badge") as HTMLElement).querySelector("path")?.getAttribute("d");
    await expect(path("Neutral")).toBe(GLYPHS.info);
    await expect(path("Success")).toBe(GLYPHS.check);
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
