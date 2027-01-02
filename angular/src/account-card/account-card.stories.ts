// Data/Account card's stories. The Docs text, controls, defaults and the press action come from the definitions, the
// contract and the documentation registry, through Foundry's Angular story helpers. The accounts are the sample's three
// (accountCards, definitions/words.ts, from definitions/sample.ts); the traditional IRA's remaining RMD is a cu-badge in the
// badge slot. A list of cards is the page's: the stories put them in a list under a heading. The stories tagged "narrow"
// are opened on phone-sized pages too (npm run check:narrow).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
import { FORCED_STATES, angularArgTypes, angularDefaultArgs, angularVariantGrid, docsText, variantsTemplate } from "@mcasey10/foundry/targets/angular/stories";
import { COMPONENTS } from "../../../definitions/components";
import { CONTRACT } from "../../../definitions/contract";
import { docFor } from "../../../definitions/docs";
import { dollars, portfolioBalance } from "../../../definitions/sample";
import { ACCOUNT_BADGE, accountCards } from "../../../definitions/words";
import { Badge } from "../badge/badge";
import { ValueRow } from "../value-row/value-row";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { AccountCard } from "./account-card";

const NAME = "Data/Account card";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<AccountCard> = {
  title: "Components/Data/Account card",
  component: AccountCard,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [AccountCard, Badge, ValueRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), href: undefined, press: fn() },
  render: (args) => ({ props: args, template: `<div class="cu-story-phone"><cu-account-card ${argsToTemplate(args)}></cu-account-card></div>` }),
};
export default meta;
type Story = StoryObj<AccountCard>;

type Card = Omit<ReturnType<typeof accountCards>[number], "accountName"> & { accountName: string };
const INPUTS = `[accountName]="a.accountName" [accountNumber]="a.accountNumber" [balance]="a.balance" [allocation]="a.allocation"`;
/** Cards in a list under the heading Accounts, each with its badge if it has one. */
const list = (accounts: readonly Card[]) => ({
  props: { accounts, badge: ACCOUNT_BADGE, press: fn() },
  template: `<div class="cu-story-phone">
    <h2 class="cu-story-flush cu-text-heading">Accounts</h2>
    <ul class="cu-story-list">
      @for (a of accounts; track a.key) {
        <li><cu-account-card ${INPUTS} (press)="press(a.key)">@if (a.badge) { <cu-badge badge [tone]="badge.tone" [icon]="badge.icon" [label]="a.badge"></cu-badge> }</cu-account-card></li>
      }
    </ul>
  </div>`,
});
/** A long name and a balance of seven figures: ten times the sample portfolio's. */
const long = (): Card[] =>
  accountCards().map((account) => ({ ...account, accountName: `${account.accountName}, joint with rights of survivorship`, balance: dollars(portfolioBalance() * 10) }));

/** One account, as a button. */
export const Default: Story = {};

/** The three sample accounts in a list. The traditional IRA's badge says what remains to be taken this year. */
export const Accounts: Story = { name: "Three accounts", tags: ["narrow"], parameters: { controls: { disable: true } }, render: () => list(accountCards()) };

/** Every variant, as the Figma set: at rest, under the pointer and focused. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({ grid: angularVariantGrid(def, CONTRACT[NAME]), selector: "cu-account-card", className: "cu-variants cu-story-rows-grid", captionClass: "cu-text-caption" }),
};

/** A long name takes the lines it needs, and the balance, seven figures here, stays on one, level with the name's first. */
export const LongNames: Story = { name: "Long names and a large balance", tags: ["narrow"], parameters: { controls: { disable: true } }, render: () => list(long()) };

/** Text at twice its size: the balance goes under the name, at the left, and nothing is cut. */
export const LargeText: Story = {
  name: "Text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => list([...accountCards(), ...long().map((account) => ({ ...account, key: `long ${account.key}` as Card["key"] }))]),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
  },
};

/** What a screen reader and the keyboard get: one button or link per card, named by its words in reading order, its badge last. */
export const Structure: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { a: accountCards()[0], b: accountCards()[1], press: fn() },
    template: `<div class="cu-story-phone">
      <cu-account-card ${INPUTS} (press)="press('taxable')"></cu-account-card>
      <cu-account-card ${INPUTS.split("a.").join("b.")} href="#account" (press)="press('never')"><cu-badge badge [label]="b.badge"></cu-badge></cu-account-card>
    </div>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const [taxable, ira] = accountCards();
    const button = canvas.getByRole("button");
    await expect(button).toHaveAccessibleName(`${taxable.accountName}, ending in 4782, ${taxable.balance}, ${taxable.allocation}`);
    const link = canvas.getByRole("link");
    await expect(link).toHaveAccessibleName(`${ira.accountName}, ending in 2973, ${ira.balance}, ${ira.allocation} ${ira.badge}`);
    await expect(link).toHaveAttribute("href", "#account");
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect([getComputedStyle(button).outlineStyle, getComputedStyle(button).outlineOffset]).toEqual(["solid", "3px"]);
    await userEvent.tab();
    await expect(link).toHaveFocus();
    // The whole card is the target.
    const card = button.closest("cu-account-card")!.getBoundingClientRect();
    await expect([button.getBoundingClientRect().width, button.getBoundingClientRect().height]).toEqual([card.width, card.height]);
  },
};

/**
 * The name is whole; the balance is level with its first line; the number and the mix follow; the chevron is at the middle
 * of the card. And the balance goes under the name at exactly the widths where a Value row's value goes under its name.
 */
export const Measured: Story = {
  name: "A long name, measured",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { a: long()[0] },
    template: `<div class="cu-story-phone"><cu-account-card ${INPUTS}></cu-account-card>
      <div data-row><cu-value-row kind="line" [strongLabel]="true" [label]="a.accountName" [value]="a.balance"></cu-value-row></div></div>`,
  }),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    const row = canvasElement.querySelector<HTMLElement>("[data-row]")!;
    // The balance's figures are tabular; the row's are made so here, so both are as wide.
    for (const part of row.querySelectorAll<HTMLElement>("*")) part.style.fontVariantNumeric = "tabular-nums";
    const box = (selector: string) => canvasElement.querySelector(selector)!.getBoundingClientRect();
    const [card, name, balance, details, chevron] = [".cu-account-card", "__name", "__balance", "__details", "__glyph"].map((part) => box(part.startsWith("__") ? `.cu-account-card${part}` : part));
    await expect(Math.abs(balance.top - name.top), "the balance is level with the name's first line").toBeLessThan(0.5);
    await expect(name.height, "the name takes more than one line").toBeGreaterThan(24);
    await expect(balance.height, "the balance takes one").toBe(24);
    await expect(details.top - name.bottom, "the number follows the name").toBe(4);
    await expect(Math.abs(chevron.top + chevron.bottom - card.top - card.bottom) / 2, "the chevron is at the middle of the card").toBeLessThan(0.5);
    const under = (nameBox: DOMRect, valueBox: DOMRect) => valueBox.top >= nameBox.bottom - 1;
    const seen = new Set<boolean>();
    for (let width = 240; width <= 384; width += 8) {
      frame.style.width = `${width}px`;
      row.style.width = `${box(".cu-account-card__line").width}px`;
      const inCard = under(box(".cu-account-card__name"), box(".cu-account-card__balance"));
      await expect(inCard, `${width} wide: as the Value row`).toBe(under(box(".cu-value-row__name"), box(".cu-value-row .cu-figure")));
      seen.add(inCard);
    }
    await expect(seen.size, "both ways were seen").toBe(2);
  },
};
