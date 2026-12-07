// Data/Processing timeline's stories. The Docs text, controls and defaults come from the definitions, the contract and
// the documentation registry, through Foundry's Angular story helpers. The words are definitions/words.ts's, the
// sample order's (one step done). The timeline fills the width it's given: the stories give it 800 (its Figma width),
// 480 (four columns of size/120, still across) and 320 (narrow: stacked).
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect } from "storybook/test";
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
import { GLYPHS } from "../../../definitions/glyphs";
import { ORDER } from "../../../definitions/sample";
import { processingSteps } from "../../../definitions/words";
import { caption, captionOf } from "../stories/captions";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { ProcessingTimeline } from "./processing-timeline";

const NAME = "Data/Processing timeline";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

const meta: Meta<ProcessingTimeline> = {
  title: "Components/Data/Processing timeline",
  component: ProcessingTimeline,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [ProcessingTimeline] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), progress: String(ORDER.progress) as "1" },
  render: (args) => ({ props: args, template: `<div class="cu-story-width-800"><cu-processing-timeline ${argsToTemplate(args)}></cu-processing-timeline></div>` }),
};
export default meta;
type Story = StoryObj<ProcessingTimeline>;

/** The sample order: submitted, the other three steps not yet done. */
export const Default: Story = { name: "Submitted (default)" };

/** Every step done. */
export const Completed: Story = { args: { progress: "4" } };

/** Narrow (320): the steps stack, one per line, the marks in a column joined by a line. */
export const Narrow: Story = {
  render: (args) => ({ props: args, template: `<div class="cu-story-narrow"><cu-processing-timeline ${argsToTemplate(args)}></cu-processing-timeline></div>` }),
};

/** Every variant, one per row (a timeline is as wide as its container): Progress. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    variantsTemplate({
      grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Processing timeline"),
      selector: "cu-processing-timeline",
      className: "cu-variants cu-variants--stacked",
      captionClass: "cu-text-caption",
    }),
};

/** The States story's cases, each with its caption: each Progress, then Progress 1 again with another tax year. */
const STATE_CASES: { id: string; progress: string; taxYear?: string; caption: string }[] = [
  { id: "1", progress: "1", caption: "Progress 1: one step done (the sample order, just submitted)" },
  { id: "2", progress: "2", caption: "Progress 2: two steps done" },
  { id: "3", progress: "3", caption: "Progress 3: three steps done" },
  { id: "4", progress: "4", caption: "Progress 4: every step done (no current step)" },
  {
    id: "year",
    progress: "1",
    taxYear: "2027",
    caption: "Progress 1 again, with the tax year 2027: the same steps, and the last step's line names the tax year it's given",
  },
];

/**
 * For each Progress: an ordered list of four steps; as many marks done (the check, filled status/success-solid) as the
 * Progress, the rest a ring with the step's number; each step's state in words a screen reader reads ("Done:" or "Not
 * yet:") and the marks hidden from it; the first step not done marked aria-current="step" (none when all are done). The
 * words are definitions/words.ts's, the tax year the input's: the last case is Progress 1 again with another tax year.
 * Each case is captioned with what it shows.
 */
export const States: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: STATE_CASES.map(
      (c) => `${caption(c.caption)}<cu-processing-timeline data-case="${c.id}" progress="${c.progress}"${c.taxYear ? ` taxYear="${c.taxYear}"` : ""}></cu-processing-timeline>`
    ).join(""),
  }),
  play: async ({ canvasElement }) => {
    for (const c of STATE_CASES) {
      await expect(captionOf(canvasElement.querySelector(`cu-processing-timeline[data-case="${c.id}"]`) as HTMLElement), `case ${c.id}'s caption`).toBe(c.caption);
    }
    const probe = document.createElement("span");
    probe.style.color = "var(--cu-color-status-success-solid)";
    canvasElement.appendChild(probe);
    const solid = getComputedStyle(probe).color;
    probe.remove();
    const steps = processingSteps();
    for (const p of [1, 2, 3, 4]) {
      const timeline = canvasElement.querySelector(`cu-processing-timeline[data-case="${p}"]`) as HTMLElement;
      const list = timeline.querySelector("ol") as HTMLOListElement;
      const items = [...list.children] as HTMLLIElement[];
      await expect(items.length).toBe(4);
      for (const [i, item] of items.entries()) {
        const done = i < p;
        const mark = item.querySelector(".cu-processing-timeline__mark") as HTMLElement;
        await expect(item.querySelector(".cu-processing-timeline__marker")?.getAttribute("aria-hidden")).toBe("true");
        await expect(item.querySelector(".cu-processing-timeline__state")?.textContent).toBe(done ? "Done: " : "Not yet: ");
        await expect(item.querySelector(".cu-processing-timeline__title")?.textContent?.trim()).toBe(`${done ? "Done" : "Not yet"}: ${steps[i].title}`);
        await expect(item.querySelector(".cu-processing-timeline__text")?.textContent?.trim()).toBe(steps[i].line);
        await expect(!!mark.querySelector("svg")).toBe(done);
        if (done) {
          await expect(mark.querySelector("path")?.getAttribute("d")).toBe(GLYPHS.check);
          await expect(getComputedStyle(mark).backgroundColor).toBe(solid);
        } else {
          await expect(mark.textContent?.trim()).toBe(String(i + 1));
          await expect(getComputedStyle(mark).backgroundColor).not.toBe(solid);
        }
        await expect(item.getAttribute("aria-current")).toBe(i === p ? "step" : null);
      }
    }
    const year = canvasElement.querySelector('cu-processing-timeline[data-case="year"] li:last-child .cu-processing-timeline__text') as HTMLElement;
    await expect(year.textContent?.trim()).toBe(processingSteps("2027")[3].line);
  },
};

/** The Layout story's densities (class, name) and widths (class, layout, caption words). */
const LAYOUT_DENSITIES: [string, string][] = [["", "Default"], ["cu-density-compact", "Compact"]];
const LAYOUT_WIDTHS: [string, string, string][] = [
  ["cu-story-width-800", "across", "800 wide: the steps across"],
  ["cu-story-width-480", "across", "480 wide (four columns of size/120): still across"],
  ["cu-story-narrow", "stacked", "320 wide: the steps stacked"],
];

/**
 * Across at 800 and at 480 (four columns of size/120), in both densities: the steps side by side, equally wide, their
 * tops level; each mark 24 × 24, centered in its step; the lines level with the marks' middles. Stacked at 320: each
 * step below the one before, the marks in one column at the left, the words left-aligned beside them, each title's first
 * line centered on its mark. The state words take no room. Each case is captioned with its density and width.
 */
export const Layout: Story = {
  tags: ["play-fn"],
  render: () => ({
    template: LAYOUT_DENSITIES.map(
      ([d, name]) =>
        `<div class="${d}">` +
        LAYOUT_WIDTHS.map(([box, layout, words]) => `${caption(`${name} density, ${words}`)}<div class="${box}"><cu-processing-timeline data-case="${layout}" progress="2"></cu-processing-timeline></div>`).join("") +
        `</div>`
    ).join(""),
  }),
  play: async ({ canvasElement }) => {
    const wanted = LAYOUT_DENSITIES.flatMap(([, name]) => LAYOUT_WIDTHS.map(([, , words]) => `${name} density, ${words}`));
    const got = [...canvasElement.querySelectorAll("cu-processing-timeline")].map((t) => captionOf(t.parentElement as HTMLElement));
    await expect(got).toEqual(wanted);
    const box = (e: Element) => e.getBoundingClientRect();
    const mid = (r: DOMRect) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 });
    for (const timeline of [...canvasElement.querySelectorAll("cu-processing-timeline")] as HTMLElement[]) {
      const items = [...timeline.querySelectorAll("li")];
      const marks = items.map((li) => li.querySelector(".cu-processing-timeline__mark") as HTMLElement);
      for (const m of marks) {
        await expect(box(m).width).toBe(24);
        await expect(box(m).height).toBe(24);
      }
      for (const s of [...timeline.querySelectorAll(".cu-processing-timeline__state")]) await expect(box(s).width).toBeLessThanOrEqual(1);
      if (timeline.dataset["case"] === "across") {
        const width = box(timeline).width / 4;
        for (const [i, li] of items.entries()) {
          await expect(Math.abs(box(li).top - box(items[0]).top)).toBeLessThanOrEqual(0.5);
          await expect(Math.abs(box(li).width - width)).toBeLessThanOrEqual(0.5);
          await expect(Math.abs(mid(box(marks[i])).x - mid(box(li)).x)).toBeLessThanOrEqual(0.5);
          // A drawn line's rule (its bottom pixel) is the mark's middle row.
          for (const line of [...li.querySelectorAll(".cu-processing-timeline__line")] as HTMLElement[]) {
            if (getComputedStyle(line).borderBottomColor === "rgba(0, 0, 0, 0)") continue;
            await expect(Math.abs(box(line).bottom - 0.5 - mid(box(marks[i])).y)).toBeLessThanOrEqual(0.5);
          }
        }
      } else {
        for (const [i, li] of items.entries()) {
          if (i > 0) await expect(box(li).top).toBeGreaterThanOrEqual(box(items[i - 1]).bottom - 0.5);
          await expect(Math.abs(box(marks[i]).left - box(timeline).left)).toBeLessThanOrEqual(0.5);
          const title = li.querySelector(".cu-processing-timeline__title") as HTMLElement;
          await expect(getComputedStyle(title.parentElement!).textAlign).toBe("start");
          await expect(box(title).left).toBeGreaterThan(box(marks[i]).right);
          const firstLine = box(title).top + parseFloat(getComputedStyle(title).lineHeight) / 2;
          await expect(Math.abs(firstLine - mid(box(marks[i])).y)).toBeLessThanOrEqual(0.5);
        }
      }
    }
  },
};
