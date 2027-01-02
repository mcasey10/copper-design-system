// Data/Expandable detail's stories. The Docs text, controls, defaults and the expandedChange action come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. Each sits at the
// start of a line with room below for its panel; what it opens is the automated sale's breakdown (definitions/words.ts,
// its figures from definitions/sample.ts).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
import {
  FORCED_STATES,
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
import { TIPS } from "../../../definitions/tips";
import { breakdownLines, SCENARIO_MENU } from "../../../definitions/words";
import { CoachMark } from "../coach-mark/coach-mark";
import { KebabMenu } from "../kebab-menu/kebab-menu";
import { expectFocus, tap } from "../stories/after-a-tap";
import { breakdownSpans } from "../stories/breakdown";
import { withContent } from "../stories/measure";
import { ExpandableDetail } from "./expandable-detail";

const NAME = "Data/Expandable detail";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The automated sale's breakdown, as an application places it in the panel. */
const BREAKDOWN = `<div class="cu-story-breakdown">${breakdownSpans(breakdownLines())}</div>`;

/** The panel that `trigger` controls. */
const panelOf = (trigger: HTMLElement) => document.getElementById(trigger.getAttribute("aria-controls") ?? "") as HTMLElement;
const isOpen = (trigger: HTMLElement) => panelOf(trigger).matches(":popover-open");

const meta: Meta<ExpandableDetail> = {
  title: "Components/Data/Expandable detail",
  component: ExpandableDetail,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ExpandableDetail, KebabMenu, CoachMark] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: "Breakdown", expandedChange: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-detail-line"><cu-expandable-detail ${argsToTemplate(args)}>${BREAKDOWN}</cu-expandable-detail></div>`,
  }),
};
export default meta;
type Story = StoryObj<ExpandableDetail>;

/** Closed, Breakdown: the label and the chevron. */
export const Default: Story = {};

/** Open: the breakdown below the trigger, left edges aligned, the chevron turned over. */
export const Open: Story = { args: { expanded: "true" } };

/**
 * Every variant, laid out like the Figma variant set, with hover and focus forced on the trigger; each holds the
 * breakdown, so the expanded ones show it below their trigger.
 */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: angularVariantGrid(def, CONTRACT[NAME]),
        selector: "cu-expandable-detail",
        inputs: (props) => ({ ...props, label: "Breakdown" }),
        className: "cu-variants cu-story-detail-grid",
        captionClass: "cu-text-caption",
      }),
      "cu-expandable-detail",
      BREAKDOWN
    ),
};

/**
 * In "All variants" every expanded detail shows the breakdown, below its own trigger and within its own cell, so no panel
 * covers another row; the closed ones show nothing.
 */
export const AllVariantsShowTheContent: Story = {
  name: "All variants show the content",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement }) => {
    const triggers = [...canvasElement.querySelectorAll(".cu-expandable__trigger")] as HTMLElement[];
    const expanded = triggers.filter((t) => t.getAttribute("aria-expanded") === "true");
    await expect(expanded.length).toBe(triggers.length / 2);
    for (const trigger of triggers) {
      const panel = panelOf(trigger);
      if (trigger.getAttribute("aria-expanded") !== "true") {
        await expect(panel.matches(":popover-open")).toBe(false);
        continue;
      }
      await waitFor(() => expect(panel.matches(":popover-open")).toBe(true));
      await expect(panel).toHaveTextContent(breakdownLines()[3].figure);
      const cell = (trigger.closest("td") as HTMLElement).getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      await expect([Math.round(p.top - trigger.getBoundingClientRect().bottom), p.bottom <= cell.bottom]).toEqual([8, true]);
    }
  },
};

/** A click opens the breakdown and reports expandedChange; a second click closes it. The chevron turns over. */
export const OpenAndClose: Story = {
  name: "Open and close",
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    await expect(panelOf(trigger)).toHaveTextContent(breakdownLines()[3].figure);
    await expect(getComputedStyle(trigger.querySelector("svg") as Element).transform).not.toBe("none");
    await expect(trigger.querySelector("path")?.getAttribute("d")).toBe(GLYPHS.chevron);
    await userEvent.click(trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(false));
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
  },
};

/** By keyboard: Enter opens it, Escape closes it and focus returns to the trigger; Space opens it again. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(trigger)).toBe(false));
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.keyboard(" ");
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
  },
};

/** Opened by a tap, then closed with Escape on a keyboard: focus is back on the trigger, now with its ring. */
export const EscapeAfterATap: Story = {
  name: "Escape after a tap",
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    await tap(userEvent, trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(trigger)).toBe(false));
    await expectFocus(trigger, true, "on the trigger, after Escape");
  },
};

/** A click outside closes it; a click inside the panel doesn't. */
export const ClickOutside: Story = {
  name: "Click outside",
  tags: ["play-fn"],
  render: () => ({
    template: `<div class="cu-story-detail-line"><span class="cu-text-body" data-outside>Est. net tax</span><cu-expandable-detail label="Breakdown">${BREAKDOWN}</cu-expandable-detail></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    await userEvent.click(trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    await userEvent.click(panelOf(trigger).querySelector("span") as HTMLElement);
    await expect(isOpen(trigger)).toBe(true);
    await userEvent.click(canvasElement.querySelector("[data-outside]") as HTMLElement);
    await waitFor(() => expect(isOpen(trigger)).toBe(false));
  },
};

/** Where the panel sits: 8 below the 16-tall trigger, left edges aligned, 320 wide; the same in both densities. */
export const Placement: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-row"><div class="cu-story-detail-line"><cu-expandable-detail label="Default" expanded="true">${BREAKDOWN}</cu-expandable-detail></div>` +
      `<div class="cu-story-detail-line cu-density-compact"><cu-expandable-detail label="Compact" expanded="true">${BREAKDOWN}</cu-expandable-detail></div></div>`,
  }),
  play: async ({ canvas }) => {
    for (const name of ["Default", "Compact"]) {
      const trigger = canvas.getByRole("button", { name });
      await waitFor(() => expect(isOpen(trigger)).toBe(true));
      const t = trigger.getBoundingClientRect();
      const p = panelOf(trigger).getBoundingClientRect();
      await expect(t.height).toBe(16);
      await expect([p.width, Math.round(p.top - t.bottom), Math.round(p.left - t.left)]).toEqual([320, 8, 0]);
    }
  },
};

/**
 * At the right edge of the screen (as a Scenario card's Breakdown in the right-hand card): with no room on the right, the
 * panel opens to the trigger's left, its right edge on the trigger's, 8 below the line, and stays on the screen.
 */
export const AtTheRightEdge: Story = {
  name: "At the right edge",
  tags: ["play-fn"],
  render: () => ({ template: `<div class="cu-story-detail-edge"><cu-expandable-detail label="Breakdown">${BREAKDOWN}</cu-expandable-detail></div>` }),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    const t = trigger.getBoundingClientRect();
    await expect(document.documentElement.clientWidth - t.right).toBeLessThan(320);
    await userEvent.click(trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    const p = panelOf(trigger).getBoundingClientRect();
    await expect(p.left).toBeGreaterThanOrEqual(0);
    await expect(p.right).toBeLessThanOrEqual(document.documentElement.clientWidth);
    await expect([p.width, Math.round(p.top - t.bottom), Math.round(p.right - t.right)]).toEqual([320, 8, 0]);
    await userEvent.click(trigger);
    await waitFor(() => expect(isOpen(trigger)).toBe(false));
  },
};

/**
 * One pop-up at a time, by keyboard: with a kebab menu's menu open, opening the expandable detail closes it; opening a
 * coach mark's tip then closes the detail.
 */
export const OnePopUpAtATime: Story = {
  name: "One pop-up at a time",
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-detail-line"><cu-expandable-detail label="Breakdown">${BREAKDOWN}</cu-expandable-detail>` +
      `<cu-kebab-menu label="${SCENARIO_MENU.label}" [items]="items"></cu-kebab-menu>` +
      `<cu-coach-mark label="${TIPS.modes.label}" tip="${TIPS.modes.words}"></cu-coach-mark></div>`,
    props: { items: [...SCENARIO_MENU.items] },
  }),
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    const kebab = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    const beacon = canvas.getByRole("button", { name: TIPS.modes.label });
    const open = (b: HTMLElement) => panelOf(b).matches(":popover-open");
    kebab.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(open(kebab)).toBe(true));
    // The menu focuses its first item a frame after it opens: move on once it has, or it takes the focus back.
    await waitFor(() => expect(panelOf(kebab).querySelector("[role=menuitem]")).toHaveFocus());
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(open(trigger)).toBe(true));
    await expect(open(kebab)).toBe(false);
    await expect(kebab).toHaveAttribute("aria-expanded", "false");
    beacon.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(open(beacon)).toBe(true));
    await expect(open(trigger)).toBe(false);
  },
};
