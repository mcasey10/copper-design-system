// Data/Details row: the line under a Fund row, from definitions/components.ts and definitions/contract.ts. A native
// table row (tr[cu-details-row]) whose one cell spans the table (columns): the details text and the badge on the left,
// the Lot details trigger on the right, and below them the lot details (the default slot), shown only when expanded.
// The trigger is a native button with aria-expanded and aria-controls (the lot details' container, which stays in the
// page, hidden while collapsed), so a click, Enter and Space toggle it and focus stays on it. Expanded is the variant
// property ("false" | "true"); with expandedChange it is one model(), bound as [(expanded)]. Hover and focus are CSS;
// disabled is the native disabled of the trigger, which then can't be focused. The application places a cu-badge in the
// badge slot (in Figma, an exposed Badge). The line's minimum height and side padding follow the Density mode.
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, model, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";

/** Each row's lot details container gets its own id, for the trigger's aria-controls. */
let nextId = 0;

@Component({
  selector: "tr[cu-details-row]",
  templateUrl: "./details-row.html",
  styleUrl: "./details-row.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class DetailsRow {
  /** Expanded: false | true. Reports each change as expandedChange: bind it as [(expanded)]. */
  readonly expanded = model<VariantValue<"Data/Details row", "Expanded">>("false");
  /** Details text (text property): one sentence that explains the row. */
  readonly detailsText = input<string>("Details message");
  /** Show details text (boolean property). */
  readonly showDetailsText = input<boolean>(true);
  /** The disabled state: the trigger is disabled until there is something to show. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** How many columns the row's one cell spans: the table's column count. */
  readonly columns = input<number>(1);

  /** The lot details container's id. */
  protected readonly panelId = `cu-details-row-lots-${nextId++}`;
  /** The trigger's chevron, on the 16 × 16 grid the Figma component uses too. */
  protected readonly chevron = GLYPHS.chevron;
  protected readonly open = computed(() => this.expanded() === "true");

  protected toggle(): void {
    if (!this.disabled()) this.expanded.set(this.open() ? "false" : "true");
  }
}
