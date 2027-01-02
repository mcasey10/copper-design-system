// Navigation/Screen header's stories. The Docs text, controls, defaults and the back and messages actions come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. The words are the
// library's placeholders, or the sample accounts' and funds' (definitions/words.ts, definitions/sample.ts). The stories
// tagged "narrow" are opened on phone-sized pages too (npm run check:narrow).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import { angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { FUNDS } from "../../../definitions/sample";
import { accountFunds, accountGroups, HEADER_IDENTITY } from "../../../definitions/words";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { ScreenHeader } from "./screen-header";

const NAME = "Navigation/Screen header";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<ScreenHeader> = {
  title: "Components/Navigation/Screen header",
  component: ScreenHeader,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ScreenHeader] })],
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

/** Text at twice its size: the bar grows with it, the mark and the count too, and nothing is cut. */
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
