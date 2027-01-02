// Controls/Kebab menu's stories. The Docs text, controls, defaults and the actions (expandedChange, select) come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. Each kebab menu sits
// at the end of a scenario card's heading line, with room below for its menu; the items are a scenario's Duplicate and
// Delete (definitions/words.ts).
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
import { SCENARIO_MENU } from "../../../definitions/words";
import { expectFocus, tap } from "../stories/after-a-tap";
import { KebabMenu } from "./kebab-menu";

const NAME = "Controls/Kebab menu";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const [DUPLICATE, DELETE] = SCENARIO_MENU.items;

/** The menu that `button` controls. */
const menuOf = (button: HTMLElement) => document.getElementById(button.getAttribute("aria-controls") ?? "") as HTMLElement;
const isOpen = (button: HTMLElement) => menuOf(button).matches(":popover-open");

const meta: Meta<KebabMenu> = {
  title: "Components/Controls/Kebab menu",
  component: KebabMenu,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [KebabMenu] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), items: [...SCENARIO_MENU.items], label: SCENARIO_MENU.label, expandedChange: fn(), select: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-kebab-line"><span class="cu-text-body-strong">Scenario 1</span><cu-kebab-menu ${argsToTemplate(args)}></cu-kebab-menu></div>`,
  }),
};
export default meta;
type Story = StoryObj<KebabMenu>;

/** Closed, the definitions' defaults: the three-dot button alone. */
export const Default: Story = {};

/** Open: the menu below the button, its right edge on the button's, 160 wide. */
export const Open: Story = { args: { expanded: "true" } };

/** Every variant, laid out like the Figma variant set, with hover and focus forced on the button. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-kebab-menu",
      className: "cu-variants cu-story-kebab-grid",
      captionClass: "cu-text-caption",
    }),
};

/** A click opens the menu; choosing Delete reports select (1), closes the menu and puts focus back on the button. */
export const ChooseAnItem: Story = {
  name: "Choose an item",
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    await expect(button).toHaveAttribute("aria-haspopup", "menu");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    const items = [...menuOf(button).querySelectorAll("[role=menuitem]")] as HTMLElement[];
    await expect(items.map((i) => i.textContent?.trim())).toEqual([DUPLICATE, DELETE]);
    // The menu focuses its first item a frame after it opens: choose once it has (Choose at once chooses before).
    await waitFor(() => expect(items[0]).toHaveFocus());
    await userEvent.click(items[1]);
    await expect(args.select).toHaveBeenLastCalledWith(1);
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/**
 * An item chosen before the menu has focused its first item, as a script or an assistive tool can: focus goes back to
 * the button and stays there. The frame the menu waits for is held until the choice, so the order is the same each time.
 */
export const ChooseAtOnce: Story = {
  name: "Choose at once",
  tags: ["play-fn"],
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    const real = window.requestAnimationFrame;
    const held: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (callback) => held.push(callback);
    try {
      button.click();
      await waitFor(() => expect(isOpen(button)).toBe(true));
      const items = [...menuOf(button).querySelectorAll("[role=menuitem]")] as HTMLElement[];
      await expect(items[0]).not.toHaveFocus();
      // The choice and the late frame in one step: the menu is still showing when the frame comes.
      items[1].click();
      for (const callback of held.splice(0)) callback(performance.now());
    } finally {
      window.requestAnimationFrame = real;
      for (const callback of held) real(callback);
    }
    await expect(args.select).toHaveBeenLastCalledWith(1);
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await expect(button).toHaveFocus();
  },
};

/**
 * By keyboard: Enter opens the menu with the first item focused; Down moves and wraps, End goes to the last; Escape
 * closes it and focus returns; Up on the button opens it at the last item; Enter on an item chooses it.
 */
export const Keyboard: Story = {
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(button)).toBe(true));
    const items = [...menuOf(button).querySelectorAll("[role=menuitem]")] as HTMLElement[];
    await waitFor(() => expect(items[0]).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await expect(items[1]).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(items[1]).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await waitFor(() => expect(button).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await waitFor(() => expect(items[1]).toHaveFocus());
    await userEvent.keyboard("{ArrowUp}");
    await expect(items[0]).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(args.select).toHaveBeenLastCalledWith(0);
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await waitFor(() => expect(button).toHaveFocus());
  },
};

/**
 * By tap: focus moves into the menu and, an item chosen, back to the button, as by keyboard, so a screen reader follows
 * it; the focus ring shows on neither.
 */
export const AfterATap: Story = {
  name: "After a tap",
  tags: ["play-fn", "tap"],
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    await tap(userEvent, button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    const items = [...menuOf(button).querySelectorAll("[role=menuitem]")];
    await expectFocus(items[0], false, "on the first item, after a tap");
    await tap(userEvent, items[0]);
    await expect(args.select).toHaveBeenLastCalledWith(0);
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await expectFocus(button, false, "back on the button, after a tap");
  },
};

/** A tap opens it, then a key is used: the focus ring shows, in the menu and back on the button. */
export const AKeyAfterATap: Story = {
  name: "A key after a tap",
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    await tap(userEvent, button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    const items = [...menuOf(button).querySelectorAll("[role=menuitem]")];
    await expectFocus(items[0], false, "on the first item, after a tap");
    await userEvent.keyboard("{ArrowDown}");
    await expectFocus(items[1], true, "on the next item, after Down");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await expectFocus(button, true, "back on the button, after Escape");
  },
};

/** A click outside the kebab menu closes it. */
export const ClickOutside: Story = {
  name: "Click outside",
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: SCENARIO_MENU.label });
    await userEvent.click(button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await userEvent.click(canvas.getByText("Scenario 1"));
    await waitFor(() => expect(isOpen(button)).toBe(false));
  },
};

/**
 * Where the menu sits: 8 below the 24px button, its right edge on the button's, 160 wide; items 32 tall; the same in
 * both densities.
 */
export const Placement: Story = {
  tags: ["play-fn"],
  render: () => ({
    template:
      `<div class="cu-story-row"><div class="cu-story-kebab-line"><span class="cu-text-body-strong">Default</span><cu-kebab-menu label="Default" expanded="true"></cu-kebab-menu></div>` +
      `<div class="cu-story-kebab-line cu-density-compact"><span class="cu-text-body-strong">Compact</span><cu-kebab-menu label="Compact" expanded="true"></cu-kebab-menu></div></div>`,
  }),
  play: async ({ canvas }) => {
    for (const name of ["Default", "Compact"]) {
      const button = canvas.getByRole("button", { name });
      await waitFor(() => expect(isOpen(button)).toBe(true));
      const b = button.getBoundingClientRect();
      const m = menuOf(button).getBoundingClientRect();
      await expect([b.width, b.height]).toEqual([24, 24]);
      await expect([m.width, Math.round(m.top - b.bottom), Math.round(m.right - b.right)]).toEqual([160, 8, 0]);
      const item = menuOf(button).querySelector("[role=menuitem]") as HTMLElement;
      await expect(item.getBoundingClientRect().height).toBe(32);
    }
  },
};
