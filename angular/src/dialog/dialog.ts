// Overlay/Dialog: a panel over the page that asks for the user's attention or a decision, from definitions/components.ts
// and definitions/contract.ts. A native <dialog>, named by its title (a heading): open (with openChange, one model(),
// bound as [(open)]) true opens it with showModal(), so the page behind is inert and the scrim (surface/scrim) is its
// backdrop; false closes it. Escape (the browser's), the close button and the secondary button close it and report
// openChange false; the main button reports primary and leaves it open, for the application to decide, and so does a
// button the application puts between the two (the slot actions: <cu-button actions …>). On opening, focus
// moves in: the first field of its content (or the one marked autofocus), otherwise the main button; in the warning tone,
// the secondary button, the least destructive action (or the close button without one). On closing, focus goes back to
// what had it before. The warning tone is an alertdialog, described by its content, with the warning sign (an image named
// "Warning") before the title and a stripe down its left edge. Its Buttons follow the Density mode; its spacing doesn't
// (dialog.css). Outside the "All variants" grid it shows only when open.
import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, model, output, viewChild, ViewEncapsulation } from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { Button } from "../button/button";
import { focusToReturnTo, moveFocus } from "../focus/move-focus";

/** Each dialog's title and content get their own ids (aria-labelledby, aria-describedby). */
let nextId = 0;

/** The fields focus can start on, in the content. */
const FIELDS = 'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)';

@Component({
  selector: "cu-dialog",
  imports: [Button],
  templateUrl: "./dialog.html",
  styleUrl: "./dialog.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  // The title input would otherwise leave a title attribute on the element, which browsers show as a tooltip.
  host: { "[attr.title]": "null" },
})
export class Dialog {
  /** Size: sm (520) | md (560) | lg (800), the panel's width; narrower windows give it their width less space/24 a side. */
  readonly size = input<VariantValue<"Overlay/Dialog", "Size">>("sm");
  /** Tone: default | warning. Warning: the warning sign before the title, a stripe down the left edge, focus on Cancel. */
  readonly tone = input<VariantValue<"Overlay/Dialog", "Tone">>("default");
  /** Title (text property): the dialog's name, often its question; it wraps. */
  readonly title = input<string>("Dialog title");
  /** Show close (boolean property): the close button, an ×, after the title. */
  readonly showClose = input<boolean>(true);
  /** Show secondary button (boolean property): the second Button, after the main one. */
  readonly showSecondaryButton = input<boolean>(true);
  /** Whether the dialog is open. Reports each close by the user as openChange: bind it as [(open)]. */
  readonly open = model<boolean>(false);
  /** The main button's words, naming the action. */
  readonly primaryLabel = input<string>("Apply");
  /** The secondary button's words. */
  readonly secondaryLabel = input<string>("Cancel");
  /** Whether the main button is disabled. */
  readonly primaryDisabled = input<boolean>(false);
  /** The main button was activated. The dialog stays open. */
  readonly primary = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>("dialog");
  private readonly content = viewChild.required<ElementRef<HTMLElement>>("content");

  private readonly id = nextId++;
  /** The title's id, which names the dialog. */
  protected readonly titleId = `cu-dialog-title-${this.id}`;
  /** The content's id, which describes a warning dialog. */
  protected readonly contentId = `cu-dialog-content-${this.id}`;
  protected readonly warning = computed(() => this.tone() === "warning");
  /** The size's and the tone's classes. */
  protected readonly classes = computed(() => `cu-dialog cu-dialog--${this.size()} cu-dialog--${this.tone()}`);
  /** The warning sign and the close mark, on the 16 × 16 grid the Figma component uses too. */
  protected readonly warningGlyph = GLYPHS.warning;
  protected readonly closeGlyph = GLYPHS.close;

  /** What had focus before the dialog opened, to get it back on closing. */
  private returnTo: HTMLElement | null = null;

  constructor() {
    // The dialog follows open, whoever sets it.
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open && element.isConnected) this.show(element);
      else if (!this.open() && element.open) this.dismiss();
    });
  }

  /** The close button and the secondary button: the dialog closes (its close event reports it), and focus goes back. */
  protected dismiss(): void {
    this.dialog().nativeElement.close();
    this.giveFocusBack();
  }

  protected onPrimary(): void {
    this.primary.emit();
  }

  /**
   * The dialog closed: Escape, the close or secondary button, or open set false (the browser's close event, a moment
   * later). Reports it, and gives focus back if that hasn't been done.
   */
  protected onClose(): void {
    if (this.open()) this.open.set(false);
    this.giveFocusBack();
  }

  /**
   * Focus goes back to what had it, unless it has already moved on (to another dialog opened since). The browser does it
   * first, on closing; done again here, it follows the rule for the focus ring (focus/move-focus.ts).
   */
  private giveFocusBack(): void {
    const back = this.returnTo;
    this.returnTo = null;
    const active = document.activeElement;
    const lost = !active || active === document.body || active === back || this.dialog().nativeElement.contains(active);
    if (back && back.isConnected && lost) moveFocus(back);
  }

  private show(element: HTMLDialogElement): void {
    const back = focusToReturnTo();
    this.returnTo = element.contains(back) ? null : back;
    element.showModal();
    this.firstFocus(element);
  }

  /** Focus's first place: see the header. */
  private firstFocus(element: HTMLDialogElement): void {
    const content = this.content().nativeElement;
    const field = content.querySelector<HTMLElement>("[autofocus]") ?? content.querySelector<HTMLElement>(FIELDS);
    const primary = element.querySelector<HTMLButtonElement>(".cu-dialog__primary button:not(:disabled)");
    const secondary = element.querySelector<HTMLButtonElement>(".cu-dialog__secondary button");
    const close = element.querySelector<HTMLButtonElement>(".cu-dialog__close");
    const order = this.warning() ? [secondary, close, primary] : [field, primary, secondary, close];
    moveFocus(order.find((candidate) => !!candidate));
  }
}
