// Feedback/Coach mark's stories. The Docs text, controls, defaults and the expandedChange action come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. Each coach mark sits
// at the end of a line, as beside a page title's toggle, with room below for its tip. The tips' words come from
// definitions/tips.ts, as the Figma previews' do.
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
import { TIPS } from "../../../definitions/tips";
import { CoachMark } from "./coach-mark";

const NAME = "Feedback/Coach mark";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The tip element of the coach mark whose beacon is `beacon`. */
const tipOf = (beacon: HTMLElement) => document.getElementById(beacon.getAttribute("aria-controls") ?? "") as HTMLElement;
const isOpen = (beacon: HTMLElement) => tipOf(beacon).matches(":popover-open");

const meta: Meta<CoachMark> = {
  title: "Components/Feedback/Coach mark",
  component: CoachMark,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [CoachMark] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), tip: TIPS.modes.words, label: TIPS.modes.label, expandedChange: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-coach-line"><span class="cu-text-body-strong">Automated · Manual</span><cu-coach-mark ${argsToTemplate(args)}></cu-coach-mark></div>`,
  }),
};
export default meta;
type Story = StoryObj<CoachMark>;

/** Closed, the definitions' defaults: the beacon alone. */
export const Default: Story = {};

/** Open: the tip below the beacon, its right edge on the beacon's, with its accent bar, the words and Got it. */
export const Open: Story = { args: { expanded: "true" } };

/** Every variant, laid out like the Figma variant set, with hover and focus forced on the beacon. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-coach-mark",
      className: "cu-variants cu-story-coach-grid",
      captionClass: "cu-text-caption",
    }),
};

/** A click opens the tip and reports expandedChange; a second click closes it. */
export const OpenAndClose: Story = {
  name: "Open and close",
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const beacon = canvas.getByRole("button", { name: TIPS.modes.label });
    await expect(beacon).toHaveAttribute("aria-expanded", "false");
    await expect(isOpen(beacon)).toBe(false);
    await userEvent.click(beacon);
    await waitFor(() => expect(isOpen(beacon)).toBe(true));
    await expect(beacon).toHaveAttribute("aria-expanded", "true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    await expect(tipOf(beacon)).toHaveTextContent(TIPS.modes.words);
    await userEvent.click(beacon);
    await waitFor(() => expect(isOpen(beacon)).toBe(false));
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
  },
};

/** By keyboard: Tab reaches the beacon, Enter opens the tip, Tab moves into it to Got it, Enter closes it and focus returns. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const beacon = canvas.getByRole("button", { name: TIPS.modes.label });
    await userEvent.tab();
    await expect(beacon).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(beacon)).toBe(true));
    await userEvent.tab();
    const got = tipOf(beacon).querySelector("button") as HTMLButtonElement;
    await expect(got).toHaveFocus();
    await expect(got).toHaveTextContent("Got it");
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(beacon)).toBe(false));
    await expect(beacon).toHaveFocus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(isOpen(beacon)).toBe(true));
  },
};

/** Escape closes the open tip from inside it, and focus returns to the beacon. */
export const Escape: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const beacon = canvas.getByRole("button", { name: TIPS.modes.label });
    await userEvent.click(beacon);
    await waitFor(() => expect(isOpen(beacon)).toBe(true));
    (tipOf(beacon).querySelector("button") as HTMLButtonElement).focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(beacon)).toBe(false));
    await expect(beacon).toHaveFocus();
  },
};

/** A click outside the coach mark closes the tip; a click inside the tip doesn't. */
export const ClickOutside: Story = {
  name: "Click outside",
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const beacon = canvas.getByRole("button", { name: TIPS.modes.label });
    await userEvent.click(beacon);
    await waitFor(() => expect(isOpen(beacon)).toBe(true));
    await userEvent.click(tipOf(beacon).querySelector("p") as HTMLElement);
    await expect(isOpen(beacon)).toBe(true);
    await userEvent.click(canvas.getByText("Automated · Manual"));
    await waitFor(() => expect(isOpen(beacon)).toBe(false));
  },
};

/**
 * Where the tip sits: 8 below the beacon's 24px target, its right edge on the beacon's, 320 wide, its accent bar on; the
 * beacon 24 × 24 with a 12px dot, in both densities; Got it across the tip's width, 36 tall (32 compact).
 */
export const Placement: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-row"><div class="cu-story-coach-line"><cu-coach-mark label="Default" expanded="true" tip="${TIPS.priority.words}"></cu-coach-mark></div>` +
      `<div class="cu-story-coach-line cu-density-compact"><cu-coach-mark label="Compact" expanded="true" tip="${TIPS.priority.words}"></cu-coach-mark></div></div>`,
  }),
  play: async ({ canvas }) => {
    for (const [name, gotHeight] of [["Default", 36], ["Compact", 32]] as const) {
      const beacon = canvas.getByRole("button", { name });
      await waitFor(() => expect(isOpen(beacon)).toBe(true));
      const b = beacon.getBoundingClientRect();
      const tip = tipOf(beacon);
      const t = tip.getBoundingClientRect();
      await expect([b.width, b.height]).toEqual([24, 24]);
      const dot = beacon.querySelector("span")!.getBoundingClientRect();
      await expect([dot.width, dot.height]).toEqual([12, 12]);
      await expect([t.width, Math.round(t.top - b.bottom), Math.round(t.right - b.right)]).toEqual([320, 8, 0]);
      await expect(getComputedStyle(tip, "::before").height).toBe("4px");
      const got = tip.querySelector("button")!.getBoundingClientRect();
      const inner = tip.getBoundingClientRect().width - 2 * 16 - 2;
      await expect([Math.round(got.width), got.height]).toEqual([Math.round(inner), gotHeight]);
    }
  },
};

/** Two coach marks on one line, each with its own name. */
const twoBeacons = () => ({
  template:
    `<div class="cu-story-coach-line"><cu-coach-mark label="${TIPS.priority.label}" tip="${TIPS.priority.words}"></cu-coach-mark>` +
    `<cu-coach-mark label="${TIPS.modes.label}" tip="${TIPS.modes.words}"></cu-coach-mark></div>`,
});

/** Two coach marks on one line open one at a time: opening one with a click closes the other. */
export const TwoBeacons: Story = {
  name: "Two beacons",
  tags: ["play-fn"],
  render: twoBeacons,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("button", { name: TIPS.priority.label });
    const second = canvas.getByRole("button", { name: TIPS.modes.label });
    await userEvent.click(first);
    await waitFor(() => expect(isOpen(first)).toBe(true));
    await userEvent.click(second);
    await waitFor(() => expect(isOpen(second)).toBe(true));
    await expect(isOpen(first)).toBe(false);
    await expect(tipOf(second)).toHaveTextContent(TIPS.modes.words);
  },
};

/**
 * Two coach marks by keyboard, one at a time: Enter on the first opens its tip; Tab moves through it (Got it) to the
 * second beacon, whose Enter opens its tip and closes the first; Space on the first then swaps them back. Focus stays on
 * the beacon that was pressed.
 */
export const TwoBeaconsKeyboard: Story = {
  name: "Two beacons, by keyboard",
  tags: ["play-fn"],
  render: twoBeacons,
  play: async ({ canvas, userEvent }) => {
    const first = canvas.getByRole("button", { name: TIPS.priority.label });
    const second = canvas.getByRole("button", { name: TIPS.modes.label });
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(first)).toBe(true));
    await userEvent.tab();
    await expect(tipOf(first).querySelector("button")).toHaveFocus();
    await userEvent.tab();
    await expect(second).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(second)).toBe(true));
    await expect(isOpen(first)).toBe(false);
    await expect(first).toHaveAttribute("aria-expanded", "false");
    await expect(second).toHaveFocus();
    first.focus();
    await userEvent.keyboard(" ");
    await waitFor(() => expect(isOpen(first)).toBe(true));
    await expect(isOpen(second)).toBe(false);
    await expect(first).toHaveFocus();
  },
};
