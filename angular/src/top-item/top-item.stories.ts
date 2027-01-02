// Navigation/Top item's stories. The Docs text, controls, defaults and the expandedChange action come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. The words are the
// library's placeholders (definitions/words.ts): Menu 1, Menu 2 and Link 1 to Link 4.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
import { FORCED_STATES, angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { MENU_LINKS, TOP_ITEMS } from "../../../definitions/words";
import { ExpandableDetail } from "../expandable-detail/expandable-detail";
import { expectFocus, tap } from "../stories/after-a-tap";
import { TopItem } from "./top-item";

const NAME = "Navigation/Top item";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);
const LINKS = MENU_LINKS.map((label, i) => ({ label, href: `#link-${i + 1}`, current: i === 0 }));
/** The menu a button controls (its aria-controls). */
const menuOf = (button: HTMLElement) => document.getElementById(button.getAttribute("aria-controls") ?? "") as HTMLElement;
const isOpen = (button: HTMLElement) => menuOf(button).matches(":popover-open");

const meta: Meta<TopItem> = {
  title: "Components/Navigation/Top item",
  component: TopItem,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [TopItem, ExpandableDetail] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), label: TOP_ITEMS[1], links: LINKS, expandedChange: fn() },
  render: (args) => ({ props: args, template: `<div class="cu-story-top-item"><cu-top-item ${argsToTemplate(args)}></cu-top-item></div>` }),
};
export default meta;
type Story = StoryObj<TopItem>;

/** An item with a menu, closed. */
export const Default: Story = {};

/** The current item: bold words and the ink line. */
export const Current: Story = { args: { current: "true", label: TOP_ITEMS[0] } };

/** An item without links: a plain link. */
export const Link: Story = { args: { links: [], href: "#menu-2" } };

/** Open: the menu below the item, its links. */
export const Open: Story = { args: { expanded: "true" } };

/** The "All variants" row heading of the plain links (no links, so no chevron and no menu). */
const PLAIN_ROW = "plain link (no links; in Figma Show chevron off)";

/**
 * The variant grid, then a row of plain links in each State (closed, not current): a boolean in Figma (Show chevron off)
 * and a top item with no links in code, so neither shows when browsing variants without this row.
 */
function gridWithPlainLinks() {
  const grid = angularVariantGrid(def, CONTRACT[NAME]);
  const closed = grid.rows.find((r) => r.cells.every((c) => c.props["current"] === "false" && c.props["expanded"] === "false"));
  if (!closed) throw new Error(`${NAME}: no closed, not current row in the variant grid`);
  const plain = { label: PLAIN_ROW, cells: closed.cells.map((c) => ({ ...c, props: { ...c.props, plain: true } })) };
  return { ...grid, rows: [...grid.rows, plain] };
}

/**
 * Every variant, laid out like the Figma variant set, with hover and focus forced (the open ones show their menus), then
 * a row of plain links: the App header's items include one on every screen.
 */
export const AllVariants: Story = {
  name: "All variants",
  tags: ["play-fn"],
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: gridWithPlainLinks(),
      selector: "cu-top-item",
      inputs: ({ plain, ...props }) =>
        plain
          ? { ...props, label: TOP_ITEMS[2], links: [], href: "#menu-3" }
          : { ...props, label: props["current"] === "true" ? TOP_ITEMS[0] : TOP_ITEMS[1], links: LINKS },
      className: "cu-variants cu-story-top-item-grid",
      captionClass: "cu-text-caption",
    }),
  // The plain-link row is there: in each State a link with no chevron and no menu button.
  play: async ({ canvasElement }) => {
    const row = [...canvasElement.querySelectorAll("tbody tr")].find((tr) => tr.querySelector("th")?.textContent?.trim() === PLAIN_ROW);
    await expect(row, `a row headed "${PLAIN_ROW}"`).toBeTruthy();
    const items = [...row!.querySelectorAll("cu-top-item")];
    await expect(items.length).toBe(def.variants["State"].length);
    for (const item of items) {
      await expect(item.querySelector("a")?.textContent?.trim()).toBe(TOP_ITEMS[2]);
      await expect(item.querySelector("button")).toBeNull();
      await expect(item.querySelector("svg")).toBeNull();
    }
  },
};

/**
 * With links, a button (aria-expanded, aria-controls) that opens a list of links, not an application menu; a click opens
 * it and reports expandedChange; the link to the page itself is aria-current="page"; Escape closes it and focus returns
 * to the button. Without links, a plain link; current, it is the page.
 */
export const OpenAndClose: Story = {
  name: "Open and close",
  tags: ["play-fn"],
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button.hasAttribute("aria-haspopup")).toBe(false);
    await userEvent.click(button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(args.expandedChange).toHaveBeenLastCalledWith("true");
    const menu = menuOf(button);
    await expect(menu.querySelector("[role=menu], [role=menuitem]")).toBeNull();
    const links = [...menu.querySelectorAll("li a")] as HTMLAnchorElement[];
    await expect(links.map((a) => a.textContent?.trim())).toEqual([...MENU_LINKS]);
    await expect(links.map((a) => a.getAttribute("aria-current"))).toEqual(["page", null, null, null]);
    links[1].focus();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await waitFor(() => expect(button).toHaveFocus());
    await expect(args.expandedChange).toHaveBeenLastCalledWith("false");
  },
};

/** By keyboard: Enter opens; Tab moves through the links; Tab past the last link closes the menu. */
export const Keyboard: Story = {
  tags: ["play-fn"],
  render: (args) => ({ props: args, template: `<div class="cu-story-top-item"><cu-top-item ${argsToTemplate(args)}></cu-top-item><a href="#after">After</a></div>` }),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(button)).toBe(true));
    const links = [...menuOf(button).querySelectorAll("li a")] as HTMLAnchorElement[];
    for (const link of links) {
      await userEvent.tab();
      await expect(link).toHaveFocus();
    }
    await userEvent.tab();
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await expect(canvas.getByRole("link", { name: "After" })).toHaveFocus();
  },
};

/** Opened by a tap, then closed with Escape on a keyboard: focus is back on the button, now with its ring. */
export const EscapeAfterATap: Story = {
  name: "Escape after a tap",
  tags: ["play-fn"],
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    await tap(userEvent, button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(isOpen(button)).toBe(false));
    await expectFocus(button, true, "on the button, after Escape");
  },
};

/** A click outside closes the menu. */
export const ClickOutside: Story = {
  name: "Click outside",
  tags: ["play-fn"],
  render: (args) => ({ props: args, template: `<div class="cu-story-top-item"><cu-top-item ${argsToTemplate(args)}></cu-top-item><p class="cu-text-body">Elsewhere</p></div>` }),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    await userEvent.click(button);
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await userEvent.click(canvas.getByText("Elsewhere"));
    await waitFor(() => expect(isOpen(button)).toBe(false));
  },
};

/** One pop-up at a time: opening the top item's menu closes an open expandable detail, and the other way round. */
export const OnePopUpAtATime: Story = {
  name: "One pop-up at a time, with a top item",
  tags: ["play-fn"],
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-top-item"><cu-top-item ${argsToTemplate(args)}></cu-top-item><cu-expandable-detail label="Breakdown"><p class="cu-text-body">Detail</p></cu-expandable-detail></div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    const trigger = canvas.getByRole("button", { name: "Breakdown" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(button)).toBe(true));
    await expect(isOpen(trigger)).toBe(false);
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(isOpen(trigger)).toBe(true));
    await expect(isOpen(button)).toBe(false);
  },
};

/**
 * Where things sit: the item 40 tall with 16 at each side; open, the menu 8 below it, its left edge on the item's, 200
 * wide, its links 32 tall; the line 2 tall at the item's foot, ink when open. A plain link has no chevron.
 */
export const Placement: Story = {
  tags: ["play-fn"],
  render: () => ({
    props: { links: LINKS },
    template:
      `<div class="cu-story-top-item"><span data-case="open"><cu-top-item label="${TOP_ITEMS[1]}" [links]="links" expanded="true"></cu-top-item></span>` +
      `<span data-case="link"><cu-top-item label="${TOP_ITEMS[2]}" href="#menu-3" current="true"></cu-top-item></span></div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: TOP_ITEMS[1] });
    await waitFor(() => expect(isOpen(button)).toBe(true));
    const b = button.getBoundingClientRect();
    const m = menuOf(button).getBoundingClientRect();
    const words = (button.querySelector(".cu-top-item__words") as HTMLElement).getBoundingClientRect();
    await expect([b.height, Math.round(words.left - b.left)]).toEqual([40, 16]);
    await expect([m.width, Math.round(m.top - b.bottom), Math.round(m.left - b.left)]).toEqual([200, 8, 0]);
    await expect((menuOf(button).querySelector("li a") as HTMLElement).getBoundingClientRect().height).toBe(32);
    const line = (button.querySelector(".cu-top-item__line") as HTMLElement).getBoundingClientRect();
    await expect([line.height, Math.round(line.bottom - b.bottom)]).toEqual([2, 0]);
    await expect(getComputedStyle(button.querySelector(".cu-top-item__line") as HTMLElement).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const link = canvasElement.querySelector("[data-case='link'] a") as HTMLAnchorElement;
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(link.querySelector("svg")).toBeNull();
  },
};
