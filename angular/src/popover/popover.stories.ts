// Overlay/Popover's stories. The Docs text, controls and defaults come from the definitions, the contract and the
// documentation registry, through Foundry's Angular story helpers. On its own the popover is a plain surface; "Opened
// from a button" gives it the popover attribute and a native button that opens it, as a component that uses it does.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, waitFor } from "storybook/test";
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
import { TIPS } from "../../../definitions/tips";
import { withContent } from "../stories/measure";
import { Popover } from "./popover";

const NAME = "Overlay/Popover";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** What the stories place in it: a paragraph, as a coach mark's words. */
const CONTENT = `<p class="cu-text-body cu-story-flush">${TIPS.priority.words}</p>`;

const meta: Meta<Popover> = {
  title: "Components/Overlay/Popover",
  component: Popover,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Popover] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]) },
  render: (args) => ({ props: args, template: `<cu-popover ${argsToTemplate(args)}>${CONTENT}</cu-popover>` }),
};
export default meta;
type Story = StoryObj<Popover>;

/** The surface, the definitions' defaults: no accent. */
export const Default: Story = {};

/** Show accent: the beacon-colored bar across the top, as a coach mark's tip. */
export const WithAccent: Story = { name: "With accent", args: { showAccent: true } };

/** The one variant (a single component), as the Figma component, with the stories' example content. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: angularVariantGrid(def, CONTRACT[NAME]),
        selector: "cu-popover",
        className: "cu-variants",
        captionClass: "cu-text-caption",
      }),
      "cu-popover",
      CONTENT
    ),
};

/** "All variants" shows the popover with its example content, not an empty surface. */
export const AllVariantsShowTheContent: Story = {
  name: "All variants show the content",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement }) => {
    const popovers = [...canvasElement.querySelectorAll("cu-popover")];
    await expect(popovers.length).toBeGreaterThan(0);
    for (const p of popovers) await expect(p).toHaveTextContent(TIPS.priority.words);
  },
};

/**
 * Its box: 320 wide, space/16 inside, a 1px edge and radius/md, and the popover shadow; with its accent, a 4px bar at
 * the top that doesn't move the content. The same under the class cu-density-compact.
 */
export const Box: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-row"><cu-popover data-testid="plain">${CONTENT}</cu-popover>` +
      `<cu-popover data-testid="accent" [showAccent]="true">${CONTENT}</cu-popover>` +
      `<div class="cu-density-compact"><cu-popover data-testid="compact">${CONTENT}</cu-popover></div></div>`,
  }),
  play: async ({ canvas }) => {
    for (const id of ["plain", "accent", "compact"]) {
      const box = canvas.getByTestId(id);
      const style = getComputedStyle(box);
      await expect(box.getBoundingClientRect().width).toBe(320);
      await expect([style.paddingTop, style.paddingLeft, style.borderTopWidth, style.borderTopLeftRadius]).toEqual(["16px", "16px", "1px", "8px"]);
      await expect(style.boxShadow).toContain("0px 8px 24px 0px");
    }
    const bar = getComputedStyle(canvas.getByTestId("accent"), "::before");
    await expect([bar.height, bar.position]).toEqual(["4px", "absolute"]);
    await expect(getComputedStyle(canvas.getByTestId("plain"), "::before").content).toBe("none");
    // The bar sits over the padding: the words start at the same place with or without it.
    const top = (id: string) => canvas.getByTestId(id).querySelector("p")!.getBoundingClientRect().top - canvas.getByTestId(id).getBoundingClientRect().top;
    await expect(top("accent")).toBe(top("plain"));
  },
};

/**
 * As a native pop-up: given the popover attribute, it's hidden until a native button opens it (popovertarget), and the
 * button closes it again; the browser also closes it on Escape or a click outside (which a test's simulated keys and
 * clicks can't trigger, so they aren't checked here). A component that uses it (the coach mark) also places it below
 * its control.
 */
export const OpenedFromAButton: Story = {
  name: "Opened from a button",
  tags: ["play-fn"],
  render: () => ({
    template:
      `<button type="button" popovertarget="cu-story-popover">Show the popover</button>` +
      `<cu-popover id="cu-story-popover" popover="auto">${CONTENT}</cu-popover>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const popover = canvasElement.querySelector("#cu-story-popover") as HTMLElement;
    await expect(popover.matches(":popover-open")).toBe(false);
    await expect(popover.getBoundingClientRect().width).toBe(0);
    await userEvent.click(canvas.getByRole("button", { name: "Show the popover" }));
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(true));
    await expect(popover.getBoundingClientRect().width).toBe(320);
    await userEvent.click(canvas.getByRole("button", { name: "Show the popover" }));
    await waitFor(() => expect(popover.matches(":popover-open")).toBe(false));
  },
};
