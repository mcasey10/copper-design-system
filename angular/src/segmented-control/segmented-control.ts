// Controls/Segmented control: two options side by side in a pill, of which exactly one is selected, from
// definitions/components.ts and definitions/contract.ts. A radio group (role radiogroup, named by label) of two native
// radios drawn as segments, so Tab enters at the selected segment and the arrow keys move and select, as native radios
// do. Selected is the variant property ("first" | "second"); with selectedChange it is one model(), bound as
// [(selected)]. md is the mode toggle (32-tall segments in a 1.5px border, with the automated and manual icons); sm a
// setting's toggle, such as the optimization priority (28-tall segments in a 1px border, no icons); lg the mode toggle's
// touch size (two equal segments, 48 tall, across its container). Hover tints the
// unselected segment; the focus ring goes round the whole control (CSS). The same in both densities
// (segmented-control.css).
import { ChangeDetectionStrategy, Component, computed, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

type Selected = VariantValue<"Controls/Segmented control", "Selected">;

/** Each segmented control's radios share a name of their own. */
let nextId = 0;

@Component({
  selector: "cu-segmented-control",
  templateUrl: "./segmented-control.html",
  styleUrl: "./segmented-control.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  host: { "[class.cu-fills]": "size() === 'lg'" },
})
export class SegmentedControl {
  /** Size: md | sm | lg. md is the mode toggle, with icons; sm a setting's toggle, without; lg the mode toggle's touch size, filling its container. */
  readonly size = input<VariantValue<"Controls/Segmented control", "Size">>("md");
  /** Selected: first | second. Reports each selection as selectedChange: bind it as [(selected)]. */
  readonly selected = model<VariantValue<"Controls/Segmented control", "Selected">>("first");
  /** Label 1 (text property): the first segment's words. */
  readonly label1 = input<string>("Option 1");
  /** Label 2 (text property): the second segment's words. */
  readonly label2 = input<string>("Option 2");
  /** Show icons (boolean property): the automated and manual icons before the words, at md and lg; sm has none. */
  readonly showIcons = input<boolean>(true);
  /** The group's accessible name, such as Mode or Optimization priority. */
  readonly label = input<string>("Options");

  /** The radios' shared name. */
  protected readonly name = `cu-segmented-control-${nextId++}`;
  /** The size's class. */
  protected readonly sizeClass = computed(() => `cu-segmented cu-segmented--${this.size()}`);
  /** Whether the icons show: never at sm. */
  protected readonly iconsShown = computed(() => this.size() !== "sm" && this.showIcons());
  /** The two segments: value, words, icon. */
  protected readonly segments = computed(() => [
    { value: "first" as Selected, words: this.label1(), glyph: GLYPHS.automated },
    { value: "second" as Selected, words: this.label2(), glyph: GLYPHS.manual },
  ]);

  protected choose(value: Selected): void {
    if (this.selected() !== value) this.selected.set(value);
  }
}
