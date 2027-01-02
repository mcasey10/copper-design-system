// Navigation/Bottom navigation's stories. The Docs text, controls and defaults come from the definitions, the contract and
// the documentation registry, through Foundry's Angular story helpers. The places are the library's (NAV_PLACES,
// definitions/words.ts). The stories tagged "narrow" are opened on phone-sized pages too (npm run check:narrow).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, within } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, docsText } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { NAV_LABELS, NAV_PLACES } from "../../../definitions/words";
import { doubleText, expectNothingCut, expectWordsWhole } from "../stories/text-size";
import { BottomNavigation, type NavigationPlace } from "./bottom-navigation";

const NAME = "Navigation/Bottom navigation";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The first `count` places. Each goes to a part of this page that isn't there, so choosing one changes nothing. */
const places = (count: number): NavigationPlace[] => NAV_PLACES.slice(0, count).map((place) => ({ ...place, href: `#${place.label.toLowerCase()}` }));

const meta: Meta<BottomNavigation> = {
  title: "Components/Navigation/Bottom navigation",
  component: BottomNavigation,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [BottomNavigation] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), items: places(4), current: 0, label: NAV_LABELS.main },
  render: (args) => ({ props: args, template: `<div class="cu-story-phone"><cu-bottom-navigation ${argsToTemplate(args)}></cu-bottom-navigation></div>` }),
};
export default meta;
type Story = StoryObj<BottomNavigation>;

/** One navigation per place, that place current, one above the other. */
const eachCurrent = (count: number): Story["render"] => () => ({
  props: { places: places(count) },
  template: `<div class="cu-story-phone">${places(count)
    .map((place, i) => `<cu-bottom-navigation [items]="places" [current]="${i}" label="${count} places, ${place.label} current"></cu-bottom-navigation>`)
    .join("")}</div>`,
});

/** Four places, the first current. */
export const Default: Story = { name: "Four places (default)", tags: ["narrow"] };

/** Four places, each one current: bold words in the accent and a bar, so it is never told by color alone. */
export const FourPlaces: Story = { name: "Four places, each current", tags: ["narrow"], parameters: { controls: { disable: true } }, render: eachCurrent(4) };

/** Five places, the most there can be, each one current. */
export const FivePlaces: Story = { name: "Five places, each current", tags: ["narrow"], parameters: { controls: { disable: true } }, render: eachCurrent(5) };

/** Three places, the fewest. */
export const ThreePlaces: Story = { name: "Three places", tags: ["narrow"], args: { items: places(3) } };

/** Under the pointer and focused, on the current place and on another. */
export const States: Story = {
  name: "Under the pointer and focused",
  parameters: {
    controls: { disable: true },
    pseudo: {
      hover: [".cu-story-hover .cu-bottom-navigation__link"],
      focusVisible: [".cu-story-focus .cu-bottom-navigation__link"],
    },
  },
  render: () => ({
    props: { places: places(4) },
    template:
      `<div class="cu-story-phone">` +
      `<cu-bottom-navigation class="cu-story-hover" [items]="places" label="Under the pointer"></cu-bottom-navigation>` +
      `<cu-bottom-navigation class="cu-story-focus" [items]="places" label="Focused"></cu-bottom-navigation></div>`,
  }),
};

/** Words that need more than one line take it, and the navigation grows, the others staying centered. */
export const LongWords: Story = {
  name: "Long words",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { places: places(4).map((place, i) => (i === 1 ? { ...place, label: "Buy, sell and exchange" } : i === 2 ? { ...place, label: "Learning and resources" } : place)) },
    template: `<div class="cu-story-phone"><cu-bottom-navigation [items]="places"></cu-bottom-navigation></div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: "Buy, sell and exchange" })).toBeInTheDocument();
    const columns = canvas.getAllByRole("link").map((link) => link.getBoundingClientRect());
    await expect(new Set(columns.map((c) => `${Math.round(c.width)} by ${Math.round(c.height)}`)).size).toBe(1);
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    await expectNothingCut(frame);
    await expectWordsWhole(frame);
  },
};

/** The places of a navigation, row by row, from where they are drawn. */
const rowsOf = (nav: Element): DOMRect[][] => {
  const rows = new Map<number, DOMRect[]>();
  for (const link of nav.querySelectorAll("a")) {
    const box = link.getBoundingClientRect();
    rows.set(Math.round(box.top), [...(rows.get(Math.round(box.top)) ?? []), box]);
  }
  return [...rows.values()];
};

/** Text at twice its size: the icons stay, and the places take a second row, each row as wide as the screen. No word breaks. */
export const LargeText: Story = {
  name: "Text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { four: places(4), five: places(5) },
    template: `<div class="cu-story-phone"><cu-bottom-navigation [items]="four" label="Four places"></cu-bottom-navigation><cu-bottom-navigation [items]="five" [current]="2" label="Five places"></cu-bottom-navigation></div>`,
  }),
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
    await expectWordsWhole(frame);
    for (const nav of canvas.getAllByRole("navigation")) {
      const rows = rowsOf(nav);
      await expect(rows, "two rows").toHaveLength(2);
      for (const row of rows) {
        await expect(row.length, "no place alone in its row").toBeGreaterThan(1);
        await expect(Math.abs(row.reduce((sum, box) => sum + box.width, 0) - nav.clientWidth), "a row as wide as the screen").toBeLessThan(0.5);
      }
      await expect(rows.flat().length).toBe(nav.querySelectorAll("a").length);
    }
  },
};

/** What a screen reader and the keyboard get: a navigation named Main, its links in order named by their words, one current. */
export const Structure: Story = {
  tags: ["play-fn"],
  args: { current: 1 },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const nav = canvas.getByRole("navigation", { name: NAV_LABELS.main });
    await expect(within(within(nav).getByRole("list")).getAllByRole("listitem")).toHaveLength(4);
    const links = canvas.getAllByRole("link");
    await expect(links.every((link) => link.parentElement!.role === "listitem")).toBe(true);
    await expect(links.map((link) => link.getAttribute("aria-current"))).toEqual([null, "page", null, null]);
    for (const [i, { label }] of places(4).entries()) {
      await userEvent.tab();
      await expect(canvas.getByRole("link", { name: label })).toBe(links[i]);
      await expect(links[i]).toHaveFocus();
      await expect([getComputedStyle(links[i]).outlineStyle, getComputedStyle(links[i]).outlineOffset]).toEqual(["solid", "-2px"]);
    }
    await expect(canvasElement.querySelectorAll("svg:not([aria-hidden='true'])")).toHaveLength(0);
  },
};

/** The sizes: 64 tall in both densities, equal columns; at 320 wide, whichever place is current, no word takes a second line. */
export const Sizes: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { four: places(4), five: places(5) },
    template: ["", "cu-density-compact"]
      .map(
        (density) =>
          `<div class="cu-story-narrow ${density}">${[0, 1, 2, 3, 4]
            .map(
              (i) =>
                `<cu-bottom-navigation [items]="four" [current]="${i}" label="Four ${i} ${density}"></cu-bottom-navigation>` +
                `<cu-bottom-navigation [items]="five" [current]="${i}" label="Five ${i} ${density}"></cu-bottom-navigation>`,
            )
            .join("")}</div>`,
      )
      .join(""),
  }),
  play: async ({ canvas }) => {
    await document.fonts.ready;
    for (const nav of canvas.getAllByRole("navigation")) {
      const links = [...nav.querySelectorAll("a")];
      await expect(nav.getBoundingClientRect().height).toBe(64);
      for (const link of links) {
        await expect(Math.abs(link.getBoundingClientRect().width - nav.clientWidth / links.length)).toBeLessThan(0.1);
        await expect(link.querySelector(".cu-bottom-navigation__words")!.getBoundingClientRect().height).toBe(16);
      }
    }
  },
};
