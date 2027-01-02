// Data/Value row's stories. The Docs text, controls, defaults and the press action come from the definitions, the contract
// and the documentation registry, through Foundry's Angular story helpers. The words are definitions/words.ts's, their
// figures definitions/sample.ts's. The stories tagged "narrow" are opened on phone-sized pages too (npm run check:narrow).
import { moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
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
import { dollars, fundBalance, FUNDS, fundShares, shares3 } from "../../../definitions/sample";
import { accountFunds, saleReasons, saleSettings, type ValueWords } from "../../../definitions/words";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { ValueRow } from "./value-row";

const NAME = "Data/Value row";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<ValueRow> = {
  title: "Components/Data/Value row",
  component: ValueRow,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ValueRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), ...saleSettings()[0], press: fn() },
};
export default meta;
type Story = StoryObj<ValueRow>;

/** One row with a word of ValueWords as its inputs; `r` is the template's name for it. */
const INPUTS = `[label]="r.label" [value]="r.value" [direction]="r.direction ?? 'none'" [strongLabel]="!!r.strong"
  [subLabel]="r.subLabel ?? ''" [showSubLabel]="!!r.subLabel" [subValue]="r.subValue ?? ''" [showSubValue]="!!r.subValue"`;

/** Rows in a card as wide as a phone. */
const card = (kind: string, rows: readonly ValueWords[], list = "") => ({
  props: { rows, press: fn() },
  template: `<div class="cu-story-phone"><div class="cu-story-card"${list ? ` role="list" aria-label="${list}"` : ""}>
    @for (r of rows; track r.label) {
      <cu-value-row kind="${kind}"${list ? ' role="listitem"' : ""} ${INPUTS} (press)="press(r.label)"></cu-value-row>
    }
  </div></div>`,
});

/** A line inside a card: the label, then its value at the other end. */
export const Default: Story = { name: "Line (default)" };

/** Every variant, laid out like the Figma variant set, with hover and focus forced: line and plain never change. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { pseudo: FORCED_STATES, controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: angularVariantGrid(def, CONTRACT[NAME]),
      selector: "cu-value-row",
      inputs: (props) => ({ ...props, ...saleSettings()[0] }),
      className: "cu-variants cu-story-rows-grid",
      captionClass: "cu-text-caption",
    }),
};

/** A sale's amount and its priority, each with the word that changes it. */
export const Settings: Story = {
  name: "With Change",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => card("change", saleSettings()),
};

/** An account's funds: each row opens the fund. The container is a list, so a screen reader says how many there are. */
export const Funds: Story = {
  name: "An account's funds",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => card("open", accountFunds(), "Funds"),
};

/** Two reasons behind a sale: each card's figures are lines, in the color of their direction, which their words say too. */
export const Reasons: Story = {
  name: "A reason's lines",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { reasons: saleReasons() },
    template: `<div class="cu-story-phone">
      @for (reason of reasons; track reason.title) {
        <div class="cu-story-card cu-story-card--padded">
          <div class="cu-text-heading">{{ reason.title }}</div>
          <p class="cu-story-flush cu-text-body-large">{{ reason.text }}</p>
          <div class="cu-story-card__lines">
            @for (r of reason.lines; track r.label) {
              <cu-value-row ${INPUTS}></cu-value-row>
            }
          </div>
        </div>
      }
    </div>`,
  }),
};

/** A second, quieter line: under the label, under the value, and under both. */
export const SecondLines: Story = {
  name: "Second lines",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => {
    const fund = accountFunds()[0];
    return card("plain", [
      { label: "With its shares", value: fund.value, subValue: fund.subValue },
      { label: "With its symbol", subLabel: fund.subLabel, value: fund.value },
      { ...fund, label: "With both" },
    ]);
  },
};

/** A long name takes the lines it needs, and the amount, seven figures here, stays on one, level with the name's first. */
const long = (): ValueWords[] => {
  const [fund] = accountFunds().filter((f) => f.label === FUNDS.international.name);
  const times = 10; // Ten times the sample fund: an amount of seven figures.
  return [{ ...fund, value: dollars(fundBalance("international") * times), subValue: `${shares3(fundShares("international") * times)} shares` }];
};

export const LongName: Story = {
  name: "A long name and a large amount",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => card("open", long()),
};

/**
 * The name is whole, on three lines; the value is level with its first line, each second line follows its own, and the
 * chevron is at the middle of the row. The button's name has all the words.
 */
export const LongNameTest: Story = {
  name: "A long name, measured",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => card("open", long()),
  play: async ({ canvas, canvasElement }) => {
    const [fund] = long();
    await expect(canvas.getByRole("button")).toHaveAccessibleName([fund.label, fund.subLabel, fund.value, fund.subValue].join(" "));
    const box = (selector: string) => canvasElement.querySelector(selector)!.getBoundingClientRect();
    const [row, name, value, chevron] = [".cu-value-row", ".cu-value-row__label", ".cu-figure", ".cu-value-row__glyph"].map(box);
    const [subLabel, subValue] = [...canvasElement.querySelectorAll(".cu-value-row__sub")].map((line) => line.getBoundingClientRect());
    await expect(name.height, "the name takes three lines").toBe(72);
    await expect(value.height, "the amount takes one").toBe(24);
    await expect(Math.abs(value.top - name.top), "the amount is level with the name's first line").toBeLessThan(0.5);
    await expect(Math.abs(subLabel.top - name.bottom), "the symbol follows the name").toBeLessThan(0.5);
    await expect(Math.abs(subValue.top - value.bottom), "the shares follow the amount").toBeLessThan(0.5);
    await expect(Math.abs(chevron.top + chevron.bottom - row.top - row.bottom) / 2, "the chevron is at the middle of the row").toBeLessThan(0.5);
    await expectNothingCut(canvasElement.querySelector<HTMLElement>(".cu-story-phone")!);
  },
};

/** Text at twice its size: where both don't fit, the value goes under the label, at the left, and nothing is cut. */
export const LargeText: Story = {
  name: "Text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { settings: saleSettings(), funds: accountFunds(), lines: saleReasons()[1].lines },
    template: `<div class="cu-story-phone">
      <div class="cu-story-card">@for (r of settings; track r.label) { <cu-value-row kind="change" ${INPUTS}></cu-value-row> }</div>
      <div class="cu-story-card">@for (r of funds; track r.label) { <cu-value-row kind="open" ${INPUTS}></cu-value-row> }</div>
      <div class="cu-story-card cu-story-card--padded"><div>@for (r of lines; track r.label) { <cu-value-row ${INPUTS}></cu-value-row> }</div></div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
  },
};

/** What the keyboard and a screen reader get: change and open are one button as large as the row; plain is text. */
export const Press: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { press: fn(), settings: saleSettings(), fund: accountFunds()[0] },
    template: `<div class="cu-story-phone"><div class="cu-story-card">
      <cu-value-row kind="change" [label]="settings[0].label" [value]="settings[0].value" (press)="press('amount')"></cu-value-row>
      <cu-value-row kind="plain" [label]="settings[1].label" [value]="settings[1].value" (press)="press('never')"></cu-value-row>
      <cu-value-row kind="open" [label]="fund.label" [value]="fund.value" (press)="press('fund')"></cu-value-row>
      <cu-value-row kind="open" label="A link" [showValue]="false" href="#fund" (press)="press('never')"></cu-value-row>
    </div></div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [amount] = saleSettings();
    const change = canvas.getByRole("button", { name: `Change ${amount.label} ${amount.value}` });
    const open = canvas.getByRole("button", { name: `${accountFunds()[0].label} ${accountFunds()[0].value}` });
    const link = canvas.getByRole("link", { name: "A link" });
    await userEvent.tab();
    await expect(change).toHaveFocus();
    await userEvent.tab();
    await expect(open).toHaveFocus();
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute("href", "#fund");
    await expect(canvas.getAllByRole("button")).toHaveLength(2);
    // The whole row is the target: the button is as large as its row.
    const row = change.closest("cu-value-row")!.getBoundingClientRect();
    const target = change.getBoundingClientRect();
    await expect([target.width, target.height]).toEqual([row.width, 48]);
    await expect(canvasElement.querySelectorAll("dt, dd")).toHaveLength(0);
    await userEvent.click(change);
    await expect(change).toHaveFocus();
    await userEvent.keyboard("{Enter}");
  },
};

/** The sizes: a line is 20 tall and 4 from the next; a row 48, with a line under each but the last. The same in Compact. */
export const Sizes: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { rows: saleSettings() },
    template: ["", "cu-density-compact"]
      .map((density) => `<div class="${density} cu-story-phone">${["line", "plain", "change", "open"]
        .map((kind) => `<div data-kind="${kind}">@for (r of rows; track r.label) { <cu-value-row kind="${kind}" ${INPUTS}></cu-value-row> }</div>`)
        .join("")}</div>`)
      .join(""),
  }),
  play: async ({ canvasElement }) => {
    for (const list of canvasElement.querySelectorAll("[data-kind]")) {
      const [first, second] = [...list.children].map((row) => row.getBoundingClientRect());
      const kind = list.getAttribute("data-kind");
      await expect([kind, first.height, second.height, second.top - first.top]).toEqual(kind === "line" ? [kind, 20, 20, 24] : [kind, 49, 48, 49]);
    }
    // The values of two change rows line up, whatever their length.
    const ends = [...canvasElement.querySelectorAll('[data-kind="change"] .cu-figure')].map((f) => f.getBoundingClientRect().right);
    await expect(Math.abs(ends[0] - ends[1])).toBeLessThan(0.5);
  },
};
