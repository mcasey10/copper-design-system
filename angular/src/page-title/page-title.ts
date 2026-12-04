// Navigation/Page title: a screen's title row, from definitions/components.ts and definitions/contract.ts. The title is
// the page's one h1 (Display); with Show mode toggle, the mode toggle (a cu-segmented-control, md, named Mode, its
// options Automated and Manual) and after it the modes' coach mark (Show coach mark) sit at the right, as one group.
// mode and modeChange are the toggle's Selected, one model(), bound as [(mode)]. The row hugs its content: the space
// above and below is the page's. Narrower than the title and the toggle side by side, the toggle and its beacon wrap
// under the title, at the left (page-title.css). The same in both densities.
import { ChangeDetectionStrategy, Component, input, model, ViewEncapsulation } from "@angular/core";
import { CoachMark } from "../coach-mark/coach-mark";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { CHOICES } from "../../../definitions/words";
import { TIPS } from "../../../definitions/tips";

@Component({
  selector: "cu-page-title",
  imports: [SegmentedControl, CoachMark],
  templateUrl: "./page-title.html",
  styleUrl: "./page-title.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
})
export class PageTitle {
  /** Title (text property): the page's heading. */
  readonly title = input<string>("Page title");
  /** Show mode toggle (boolean property): the mode toggle and its beacon at the right. */
  readonly showModeToggle = input<boolean>(true);
  /** Show coach mark (boolean property): the beacon after the toggle. */
  readonly showCoachMark = input<boolean>(true);
  /** Which mode is selected: first (Automated) or second (Manual). Reports changes as modeChange: bind it as [(mode)]. */
  readonly mode = model<"first" | "second">("first");

  protected readonly choices = CHOICES.modes;
  protected readonly tip = TIPS.modes;
}
