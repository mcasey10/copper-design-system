// Navigation/Page title's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. The toggle's words are the mode toggle's
// (definitions/words.ts) and the beacon's tip the modes' (definitions/tips.ts); the title is the library's placeholder.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { TIPS } from "../../../definitions/tips";
import { CHOICES } from "../../../definitions/words";
import { PageTitle } from "./page-title";

const NAME = "Navigation/Page title";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const [AUTOMATED, MANUAL] = CHOICES.modes.options;

const meta: Meta<PageTitle> = {
  title: "Components/Navigation/Page title",
  component: PageTitle,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [PageTitle] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), modeChange: fn() },
  render: (args) => ({ props: args, template: `<cu-page-title ${argsToTemplate(args)}></cu-page-title>` }),
};
export default meta;
type Story = StoryObj<PageTitle>;

/** A fund-selection screen's title: the mode toggle and its beacon at the right. */
export const Default: Story = {};

/** The order screens' and the history's title: no toggle. */
export const WithoutModeToggle: Story = { name: "Without mode toggle", args: { showModeToggle: false } };

/** Narrow (320): the toggle and its beacon wrap under the title, at the left. */
export const Narrow: Story = {
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-page-title ${argsToTemplate(args)}></cu-page-title></div>` }),
};

/** Its one variant, as the Figma component (a single component). */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({ grid: angularVariantGrid(def, CONTRACT[NAME]), selector: "cu-page-title", className: "cu-variants cu-variants--stacked", captionClass: "cu-text-caption" }),
};

/**
 * The title is the page's one h1; the toggle is a radio group named Mode with Automated and Manual; the beacon is a
 * button named by the modes' tip. Choosing Manual reports modeChange (second). Show coach mark off removes the beacon
 * alone; Show mode toggle off removes both.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  render: (args) => ({
    props: args,
    template:
      `<div data-case="full"><cu-page-title ${argsToTemplate(args)}></cu-page-title></div>` +
      `<div data-case="no-beacon"><cu-page-title title="No beacon" [showCoachMark]="false"></cu-page-title></div>` +
      `<div data-case="no-toggle"><cu-page-title title="No toggle" [showModeToggle]="false"></cu-page-title></div>`,
  }),
  play: async ({ canvasElement, args, userEvent }) => {
    const part = (c: string) => canvasElement.querySelector(`[data-case="${c}"]`) as HTMLElement;
    const full = part("full");
    const headings = full.querySelectorAll("h1");
    await expect(headings.length).toBe(1);
    await expect(headings[0].textContent?.trim()).toBe("Page title");
    const group = full.querySelector("[role=radiogroup]") as HTMLElement;
    await expect(group).toHaveAttribute("aria-label", CHOICES.modes.label);
    const radios = [...group.querySelectorAll("input[type=radio]")] as HTMLInputElement[];
    await expect(radios.map((r) => r.closest("label")?.textContent?.trim())).toEqual([AUTOMATED, MANUAL]);
    await expect(full.querySelector(`button[aria-label="${TIPS.modes.label}"]`)).not.toBeNull();
    await userEvent.click(radios[1]);
    await waitFor(() => expect(args.modeChange).toHaveBeenLastCalledWith("second"));
    const noBeacon = part("no-beacon");
    await expect(noBeacon.querySelector("[role=radiogroup]")).not.toBeNull();
    await expect(noBeacon.querySelector(`button[aria-label="${TIPS.modes.label}"]`)).toBeNull();
    const noToggle = part("no-toggle");
    await expect(noToggle.querySelector("[role=radiogroup]")).toBeNull();
    await expect(noToggle.querySelector("button")).toBeNull();
  },
};

/**
 * Wide, the title and the toggle share a line, the toggle at the right edge and the beacon space/8 after it; narrow
 * (320), the toggle wraps under the title, its left edge on the title's.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div data-case="wide" class="cu-story-canvas-1440"><cu-page-title></cu-page-title></div>` +
      `<div data-case="narrow" class="cu-story-narrow"><cu-page-title></cu-page-title></div>`,
  }),
  play: async ({ canvasElement }) => {
    const box = (c: string, sel: string) => (canvasElement.querySelector(`[data-case="${c}"] ${sel}`) as HTMLElement).getBoundingClientRect();
    const wide = { row: box("wide", ".cu-page-title"), title: box("wide", "h1"), mode: box("wide", ".cu-page-title__mode"), toggle: box("wide", "cu-segmented-control"), beacon: box("wide", "cu-coach-mark") };
    await expect(Math.round(wide.mode.right)).toBe(Math.round(wide.row.right));
    await expect(wide.mode.top).toBeLessThan(wide.title.bottom);
    await expect(Math.round(wide.beacon.left - wide.toggle.right)).toBe(8);
    const narrow = { title: box("narrow", "h1"), mode: box("narrow", ".cu-page-title__mode") };
    await expect(narrow.mode.top).toBeGreaterThanOrEqual(narrow.title.bottom);
    await expect(Math.round(narrow.mode.left)).toBe(Math.round(narrow.title.left));
  },
};
