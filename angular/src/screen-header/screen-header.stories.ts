// Navigation/Screen header's stories. The Docs text, controls, defaults and the back and messages actions come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. The words are the
// library's placeholders, or the sample accounts' and funds' (definitions/words.ts, definitions/sample.ts). The stories
// tagged "narrow" are opened on phone-sized pages too (npm run check:narrow).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { FUNDS } from "../../../definitions/sample";
import { accountFunds, accountGroups, HEADER_IDENTITY } from "../../../definitions/words";
import { expectFocus, tap } from "../stories/after-a-tap";
import { PortfolioScreens } from "../stories/portfolio-screens";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { ScreenHeader } from "./screen-header";

const NAME = "Navigation/Screen header";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<ScreenHeader> = {
  title: "Components/Navigation/Screen header",
  component: ScreenHeader,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [PortfolioScreens, ScreenHeader] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), productName: HEADER_IDENTITY.productName, backLabel: "Back", back: fn(), messages: fn() },
  render: (args) => ({ props: args, template: `<div class="cu-story-phone"><cu-screen-header ${argsToTemplate(args)}></cu-screen-header></div>` }),
};
export default meta;
type Story = StoryObj<ScreenHeader>;

const [taxable] = accountGroups();
/** A name that takes more than one line, with its second line: the sample's longest fund name. */
const long = accountFunds().find((f) => f.label === FUNDS.international.name)!;

/** Headers one above the other, each in a section of its own, so the page holds one banner per section. */
const stack = (cases: readonly (readonly [name: string, inputs: string])[]) =>
  `<div class="cu-story-phone">${cases.map(([name, inputs]) => `<section aria-label="${name}"><cu-screen-header ${inputs}></cu-screen-header></section>`).join("")}</div>`;

/** One of the product's places: the mark, the title, and Messages with how many are new. */
export const Default: Story = { name: "Main (default)", tags: ["narrow"] };

/** A screen opened from another: Back, then the account's name and number. */
export const Detail: Story = {
  tags: ["narrow"],
  args: { kind: "detail", title: taxable.accountName, subtitle: taxable.accountNumber, backLabel: "Back to Portfolio" },
};

/** Both kinds, as the Figma variant set, each in a section of its own: a page has one banner. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = variantsTemplate({ grid: angularVariantGrid(def, CONTRACT[NAME]), selector: "cu-screen-header", className: "cu-variants cu-story-rows-grid", captionClass: "cu-text-caption" });
    let n = 0;
    return { ...grid, template: grid.template.replace(/<cu-screen-header.*?<\/cu-screen-header>/g, (header) => `<section aria-label="Header ${++n}">${header}</section>`) };
  },
};

/** Each part shown or left out: Messages without its count, no Messages, and a detail screen's title alone. */
export const Parts: Story = {
  name: "With and without each part",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: stack([
      ["Messages, with a count of two digits", `messageCount="12"`],
      ["Messages, with no count", `[showMessageCount]="false"`],
      ["No Messages", `[showMessages]="false"`],
      ["Detail, with a second line", `kind="detail"`],
      ["Detail, the title alone", `kind="detail" [showSubtitle]="false"`],
    ]),
  }),
};

/** Whole screens, not for the Docs page: they take the whole window. */
const SCREENS = {
  parameters: { layout: "fullscreen", controls: { disable: true }, wholeScreen: true },
  render: () => ({ template: "<cu-story-portfolio-screens></cu-story-portfolio-screens>" }),
} satisfies Story;

/**
 * Two screens made of the components for a narrow screen: the portfolio with its accounts, and the account a card opens.
 * Back returns to the list where it was. The header and the navigation stay while the page scrolls between them.
 */
export const FromPortfolioToAnAccount: Story = { ...SCREENS, name: "From Portfolio to an account", tags: ["narrow", "!autodocs"] };

/** The same, by tap and then by keyboard: where focus goes, when its ring shows, and where the list is after Back. */
export const ThereAndBack: Story = {
  ...SCREENS,
  name: "From Portfolio to an account and back",
  tags: ["narrow", "play-fn", "!autodocs"],
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [, , last] = accountGroups();
    const bar = (part: "top" | "bottom") => [...canvasElement.querySelectorAll(`.cu-story-app__${part}`)].find((e) => e.checkVisibility())!.getBoundingClientRect();
    const main = () => canvas.getByRole("main");
    const card = canvas.getByRole("button", { name: new RegExp(`^${last.accountName}`) });
    // At the end of the page nothing is under the navigation, and the header is still at the top.
    window.scrollTo(0, document.documentElement.scrollHeight);
    await expect(Math.round(bar("top").top)).toBe(0);
    await expect(Math.round(bar("bottom").bottom)).toBe(window.innerHeight);
    await expect(card.getBoundingClientRect().bottom).toBeLessThanOrEqual(bar("bottom").top);
    const place = window.scrollY;

    await tap(userEvent, card);
    await expectFocus(main(), false, "on the account's screen, after a tap");
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(last.accountName);
    await expect(window.scrollY, "the account starts at its top").toBe(0);
    await expect(canvas.getByRole("link", { current: "page" })).toHaveTextContent("Portfolio");
    await tap(userEvent, canvas.getByRole("button", { name: "Back to Portfolio" }));
    await expectFocus(card, false, "back on the card, after a tap");
    await expect(window.scrollY, "the list is where it was").toBe(place);

    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(main()).toHaveFocus());
    await userEvent.tab({ shift: true });
    await expect(canvas.getByRole("button", { name: "Back to Portfolio" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expectFocus(card, true, "back on the card, after a key");
    await expect(window.scrollY, "the list is where it was, after a key").toBe(place);
    const ring = card.getBoundingClientRect();
    await expect(ring.top, "the card isn't under the header").toBeGreaterThanOrEqual(bar("top").bottom);
    await expect(ring.bottom, "the card isn't under the navigation").toBeLessThanOrEqual(bar("bottom").top);

    // A place that leads nowhere here leaves the page where it is; Portfolio, from an account, goes to the list.
    await tap(userEvent, canvas.getByRole("link", { name: "Transact" }));
    await expect([window.scrollY, location.hash]).toEqual([place, ""]);
    await tap(userEvent, card);
    await expectFocus(main(), false, "on the account again");
    await tap(userEvent, canvas.getByRole("link", { name: "Portfolio" }));
    await waitFor(() => expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Portfolio"));
    await expectFocus(main(), false, "on the list's screen");
  },
};

/** A long name takes the lines it needs, on both kinds, and the bar grows. Back and Messages stay their size. */
export const LongTitle: Story = {
  name: "A long title",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { title: long.label, subtitle: long.subLabel },
    template: stack([
      ["Main", `[title]="title"`],
      ["Detail", `kind="detail" [title]="title" [subtitle]="subtitle"`],
    ]),
  }),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole("heading", { level: 1, name: long.label })).toHaveLength(2);
    for (const button of canvas.getAllByRole("button")) {
      const box = button.getBoundingClientRect();
      await expect([box.width, box.height]).toEqual([48, 48]);
    }
    await expectNothingCut(canvasElement.querySelector<HTMLElement>(".cu-story-phone")!);
  },
};

/** Text at twice its size: the bar grows with it. The mark stays a square, the count covers only the envelope's corner, and nothing is cut. */
export const LargeText: Story = {
  name: "Text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { title: long.label, subtitle: long.subLabel, name: taxable.accountName, number: taxable.accountNumber },
    template: stack([
      ["Main", `messageCount="12"`],
      ["Main, a long title", `[title]="title"`],
      ["Detail", `kind="detail" [title]="name" [subtitle]="number"`],
      ["Detail, a long title", `kind="detail" [title]="title" [subtitle]="subtitle"`],
    ]),
  }),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
    const boxes = (selector: string) => [...frame.querySelectorAll(selector)].map((e) => e.getBoundingClientRect());
    const marks = boxes(".cu-screen-header__mark");
    await expect(marks).toHaveLength(2);
    for (const mark of marks) {
      await expect(mark.width, "the mark grows").toBeGreaterThan(48);
      await expect(Math.abs(mark.width - mark.height), "the mark is a square").toBeLessThan(0.5);
    }
    const counts = boxes(".cu-screen-header__count");
    const envelopes = boxes(".cu-screen-header__button--counted .cu-screen-header__icon");
    await expect(counts).toHaveLength(2);
    for (const [i, count] of counts.entries()) {
      const over = [envelopes[i].right - count.left, count.bottom - envelopes[i].top].map(Math.round);
      await expect(over, "the count covers the envelope's corner only, 8 by 8").toEqual([8, 8]);
    }
  },
};

/**
 * What a screen reader and the keyboard get: a banner; a picture named by the product; the screen's one heading; Messages
 * named with its count. On a detail screen, Back named by where it goes, and the title with its line as one heading group.
 */
export const Structure: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { back: fn(), messages: fn() },
    template:
      `<cu-screen-header title="Portfolio" productName="Product" (messages)="messages()"></cu-screen-header>` +
      `<section aria-label="Detail"><cu-screen-header kind="detail" title="Account" backLabel="Back to Portfolio" (back)="back()"></cu-screen-header></section>` +
      `<section aria-label="No count"><cu-screen-header title="No count" [showMessageCount]="false"></cu-screen-header></section>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvasElement.querySelectorAll("cu-screen-header > header")).toHaveLength(3);
    await expect(canvas.getAllByRole("img", { name: "Product" })).toHaveLength(1);
    await expect(canvas.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Portfolio", "Account", "No count"]);
    await expect(canvasElement.querySelector("hgroup p")).toHaveTextContent("...4782");
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Messages, 1 new" })).toHaveFocus();
    // The ring is white, inside the button: focus/ring doesn't show on the accent.
    const style = getComputedStyle(document.activeElement!);
    await expect([style.outlineStyle, style.outlineColor, style.outlineOffset]).toEqual(["solid", getComputedStyle(canvas.getAllByRole("heading")[0]).color, "-2px"]);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Back to Portfolio" })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Messages" })).toHaveFocus();
  },
};

/** The sizes: 64 tall, the mark 32 and 16 from the edge, Messages 48 and 8 from the other; Back 48 and 4 from the edge. */
export const Sizes: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template: ["", "cu-density-compact"]
      .map((density) => `<div class="${density}">${stack([[`Main ${density}`, ""], [`Detail ${density}`, `kind="detail"`]])}</div>`)
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    for (const frame of canvasElement.querySelectorAll(".cu-story-phone")) {
      const [main, detail] = [...frame.querySelectorAll(".cu-screen-header")];
      const box = (within: Element, part: string) => within.querySelector(`.cu-screen-header__${part}`)!.getBoundingClientRect();
      const [bar, mark, messages] = [main.getBoundingClientRect(), box(main, "mark"), box(main, "button")];
      await expect([bar.height, mark.width, mark.height, mark.left - bar.left]).toEqual([64, 32, 32, 16]);
      await expect([messages.width, messages.height, bar.right - messages.right, box(main, "title").left - mark.right]).toEqual([48, 48, 8, 12]);
      const [second, back] = [detail.getBoundingClientRect(), box(detail, "button")];
      await expect([second.height, back.width, back.height, back.left - second.left, box(detail, "icon").width]).toEqual([64, 48, 48, 4, 24]);
    }
  },
};
