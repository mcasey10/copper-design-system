// Data/Processing timeline: what happens to an order after it's placed, from definitions/components.ts and
// definitions/contract.ts. Four steps (definitions/words.ts): submitted, executed at the day's price, settled, lot records
// updated. Progress is how many are done ("1" to "4"): a done step's mark is the success fill with a check, a step not
// done yet a ring with its number, so fill and shape differ, never color alone. An ordered list: each mark is a picture
// hidden from screen readers, each step's state is words hidden on screen ("Done", "Not yet"), and the first step not
// done is the current one (aria-current="step"). It fills the width it's given, the steps side by side; narrower than
// four readable columns (480), they stack, one per line (processing-timeline.css). The same in both densities.
import { ChangeDetectionStrategy, Component, computed, input, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { TAX_YEAR } from "../../../definitions/sample";
import { processingSteps } from "../../../definitions/words";

/** One step as the template draws it. */
interface Step {
  number: number;
  title: string;
  line: string;
  done: boolean;
  current: boolean;
}

@Component({
  selector: "cu-processing-timeline",
  templateUrl: "./processing-timeline.html",
  styleUrl: "./processing-timeline.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class ProcessingTimeline {
  /** Progress: 1 | 2 | 3 | 4. How many steps are done; an order on screen has been submitted. */
  readonly progress = input<VariantValue<"Data/Processing timeline", "Progress">>("1");
  /** The tax year the last step's line names. */
  readonly taxYear = input<string>(TAX_YEAR);

  /** The steps, each with its state. */
  protected readonly steps = computed<Step[]>(() => {
    const done = Number(this.progress());
    return processingSteps(this.taxYear()).map((s, i) => ({ number: i + 1, title: s.title, line: s.line, done: i < done, current: i === done }));
  });
  /** The done mark's check, on the 16 × 16 grid the Figma component uses too. */
  protected readonly check = GLYPHS.check;
}
