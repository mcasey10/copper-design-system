// Data/Disclosure's stories. The Docs text, controls, defaults and the expandedChange action come from the definitions, the
// contract and the documentation registry, through Foundry's Angular story helpers. The words are definitions/words.ts's,
// their figures definitions/sample.ts's. The stories tagged "narrow" are opened on phone-sized pages too (npm run
// check:narrow).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn } from "storybook/test";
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
import { lotGroups, saleReasons, whyThisSale } from "../../../definitions/words";
import { Figure } from "../figure/figure";
import { withContent } from "../stories/measure";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { ValueRow } from "../value-row/value-row";
import { Disclosure } from "./disclosure";

const NAME = "Data/Disclosure";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** A paragraph as an application places it in the content, which has no space of its own. */
const PARAGRAPH = `<p class="cu-story-flush cu-story-lot cu-text-body">${saleReasons()[1].text}</p>`;

const [longTerm, shortTerm] = lotGroups();

const meta: Meta<Disclosure> = {
  title: "Components/Data/Disclosure",
  component: Disclosure,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Disclosure, ValueRow, Figure] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), title: shortTerm.title, summary: shortTerm.summary, expandedChange: fn() },
  render: (args) => ({
    props: args,
    template: `<div class="cu-story-phone"><cu-disclosure ${argsToTemplate(args)}>${PARAGRAPH}</cu-disclosure></div>`,
  }),
};
export default meta;
type Story = StoryObj<Disclosure>;

/** Closed: the title, what is inside, and the chevron. */
export const Default: Story = {};

/** Open: the chevron turned over, and the content after a line. */
export const Open: Story = { args: { expanded: "true" } };

/** Every variant, laid out like the Figma variant set, with hover and focus forced on the row; each holds a paragraph. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: {
    pseudo: { hover: '[data-state~="hover"] .cu-disclosure__row', focusVisible: '[data-state~="focus"] .cu-disclosure__row' },
    controls: { disable: true },
  },
  render: () =>
    withContent(
      variantsTemplate({
        grid: angularVariantGrid(def, CONTRACT[NAME]),
        selector: "cu-disclosure",
        inputs: (props) => ({ ...props, title: shortTerm.title, summary: shortTerm.summary }),
        className: "cu-variants cu-story-rows-grid",
        captionClass: "cu-text-caption",
      }),
      "cu-disclosure",
      PARAGRAPH
    ),
};

/** A fund's lots by term. Each part says how many lots it holds, and how many of them are being sold, before it opens. */
const lotGroupsStory = (open: string) => ({
  props: { groups: lotGroups(), open },
  template: `<div class="cu-story-phone">
    @for (group of groups; track group.title) {
      <cu-disclosure [title]="group.title" [summary]="group.summary" [expanded]="group.title === open ? 'true' : 'false'">
        @for (lot of group.lots; track lot[0].label) {
          <div class="cu-story-lot">
            @for (r of lot; track r.label) {
              <cu-value-row [label]="r.label" [value]="r.value" [direction]="r.direction ?? 'none'" [strongLabel]="!!r.strong"></cu-value-row>
            }
          </div>
        }
      </cu-disclosure>
    }
  </div>`,
});

export const Lots: Story = {
  name: "A fund's lots",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => lotGroupsStory(shortTerm.title),
};

/** On a wide page: a title alone says enough (Show summary off), and the content is the application's own layout. */
export const Wide: Story = {
  name: "Why this sale?, on a wide page",
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { why: whyThisSale() },
    template: `<div class="cu-story-width-1375">
      <cu-disclosure expanded="true" [title]="why.title" [showSummary]="false">
        <div class="cu-story-why">
          <div class="cu-story-why__part">
            <span class="cu-story-why__tag cu-text-label-strong">{{ why.written.tag }}</span>
            <p class="cu-story-flush cu-text-body-large">{{ why.summary }}</p>
            <p class="cu-story-flush cu-story-why__muted cu-text-body">{{ why.written.note }}</p>
          </div>
          <div class="cu-story-why__part">
            <h3 class="cu-story-flush cu-text-heading">{{ why.tradeOff.title }}</h3>
            <p class="cu-story-flush cu-text-body">{{ why.tradeOff.text }}</p>
            <table class="cu-story-why__table cu-text-body">
              <thead>
                <tr><td></td>@for (c of why.tradeOff.columns; track c) { <th scope="col" class="cu-text-body-strong">{{ c }}</th> }</tr>
              </thead>
              <tbody>
                @for (row of why.tradeOff.rows; track row.label) {
                  <tr>
                    <th scope="row">{{ row.label }}</th>
                    @for (v of row.values; track $index) { <td><cu-figure [value]="v.value" [direction]="v.direction"></cu-figure></td> }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
        <p class="cu-story-flush cu-story-why__assumes cu-text-body"><strong>{{ why.assumes.label }}</strong> {{ why.assumes.text }}</p>
      </cu-disclosure>
    </div>`,
  }),
};

const LONG = {
  title: "Long-term lots of Sample International Fund With A Long Name",
  summary: "7 lots, none being sold, because selling any of them would add more to your estimated tax than the lots already chosen",
};

/** The title and the summary wrap, however long, and the chevron stays beside them. */
export const LongWords: Story = {
  name: "Long words",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: LONG,
    template: `<div class="cu-story-phone"><cu-disclosure [title]="title" [summary]="summary"></cu-disclosure></div>`,
  }),
};

/** Text at twice its size: the row grows with its words, and nothing is cut. */
export const LargeText: Story = {
  name: "Text at 200%",
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  render: () => lotGroupsStory(shortTerm.title),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>(".cu-story-phone")!;
    doubleText(frame);
    await expectNothingCut(frame);
  },
};

/**
 * What the keyboard and a screen reader get: a heading holding one button as large as the row, named by the title and the
 * summary, which says whether it is open and names what it opens. The content stays in the page, hidden while closed, so
 * what was typed in it is still there.
 */
export const Toggle: Story = {
  name: "Opens and closes",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { changed: fn(), group: longTerm },
    template: `<div class="cu-story-phone">
      <cu-disclosure [title]="group.title" [summary]="group.summary" [headingLevel]="3" (expandedChange)="changed($event)">
        <label class="cu-story-lot cu-text-body">A note <input type="text" /></label>
      </cu-disclosure>
      <cu-disclosure [title]="'No summary'" [showSummary]="false"></cu-disclosure>
    </div>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const heading = canvas.getByRole("heading", { level: 3 });
    const row = canvas.getByRole("button", { name: `${longTerm.title} ${longTerm.summary}` });
    const content = document.getElementById(row.getAttribute("aria-controls") ?? "")!;
    const note = content.querySelector("input")!;
    await expect(heading).toContainElement(row);
    await expect(canvas.getByRole("heading", { level: 2 })).toHaveTextContent("No summary");
    await expect(content).not.toBeVisible();

    await userEvent.tab();
    await expect(row).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(row).toHaveAttribute("aria-expanded", "true");
    await expect(row).toHaveFocus();
    await expect(content).toBeVisible();
    await userEvent.type(note, "Ask first");
    await userEvent.click(row);
    await expect(row).toHaveAttribute("aria-expanded", "false");
    await expect(content).not.toBeVisible();
    await userEvent.keyboard(" ");
    await expect(content).toBeVisible();
    await expect(note).toHaveValue("Ask first");

    // The row: 48 without a summary, 60 with one, and the whole of it is the button.
    const [first, second] = [...canvasElement.querySelectorAll(".cu-disclosure__row")].map((r) => r.getBoundingClientRect());
    await expect([first.height, second.height]).toEqual([60, 48]);
    await expect(heading.getBoundingClientRect().width).toBe(first.width);
  },
};
