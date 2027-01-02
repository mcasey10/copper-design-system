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
//
// Placement bottom, for a narrow screen, is the same dialog at the screen's bottom edge, and adds:
//   • lg Buttons, one above the other; a warning always shows the secondary one;
//   • a tap on the scrim closes it, except in the warning tone;
//   • when the first field is one of a group of options, focus starts on the one already chosen;
//   • the page behind doesn't scroll (hold-page.ts);
//   • it slides up, unless the user asked for less motion.
// The attribute autofocus on <cu-dialog> itself starts focus on the title, for content that is to be read first; so does a
// dialog at the bottom of a screen so short that the whole panel scrolls, when it has no field to start on.
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostAttributeToken, Injector, ViewEncapsulation,
  afterNextRender, computed, effect, inject, input, model, output, signal, viewChild,
} from "@angular/core";
import type { VariantValue } from "../../../definitions/components";
import { GLYPHS } from "../../../definitions/glyphs";
import { Button } from "../button/button";
import { focusToReturnTo, moveFocus } from "../focus/move-focus";
import { holdPage, outside } from "./hold-page";

/** Each dialog's title and content get their own ids (aria-labelledby, aria-describedby). */
let nextId = 0;

/** The fields focus can start on, in the content. */
const FIELDS = 'input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled)';

/** What Tab reaches, in the content. */
const REACHED_BY_KEY = `a[href], button:not(:disabled), summary, [tabindex]:not([tabindex="-1"]), ${FIELDS}`;

/** How a dialog at the bottom slides up: a fifth of a second, slowing down. Copper has no tokens for motion. */
const SLIDE_UP = { duration: 200, easing: "ease-out" };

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
  /** Placement: center, over the middle of the page | bottom, the full width of a narrow screen's bottom edge. */
  readonly placement = input<VariantValue<"Overlay/Dialog", "Placement">>("center");
  /**
   * Size: sm (520) | md (560) | lg (800), a centered panel's width; narrower windows give it their width less space/24 a
   * side. At the bottom every size looks the same.
   */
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
  private readonly heading = viewChild.required<ElementRef<HTMLElement>>("heading");
  private readonly injector = inject(Injector);
  /** The attribute autofocus on <cu-dialog> itself: focus starts on the title. */
  private readonly startsOnTitle = inject(new HostAttributeToken("autofocus"), { optional: true }) !== null;

  private readonly id = nextId++;
  /** The title's id, which names the dialog. */
  protected readonly titleId = `cu-dialog-title-${this.id}`;
  /** The content's id, which describes a warning dialog. */
  protected readonly contentId = `cu-dialog-content-${this.id}`;
  protected readonly warning = computed(() => this.tone() === "warning");
  private readonly atBottom = computed(() => this.placement() === "bottom");
  /**
   * At the bottom the title can have focus from the start, the Buttons are at the touch size, and a warning always shows
   * the secondary one, its safe answer.
   */
  protected readonly titleTakesFocus = computed(() => this.startsOnTitle || this.atBottom());
  protected readonly buttonSize = computed(() => (this.atBottom() ? "lg" : "sm"));
  protected readonly showsSecondary = computed(() => this.showSecondaryButton() || (this.atBottom() && this.warning()));
  /** The placement's, the size's and the tone's classes. */
  protected readonly classes = computed(() => `cu-dialog cu-dialog--${this.placement()} cu-dialog--${this.size()} cu-dialog--${this.tone()}`);
  /** The warning sign and the close mark, on the 16 × 16 grid the Figma component uses too. */
  protected readonly warningGlyph = GLYPHS.warning;
  protected readonly closeGlyph = GLYPHS.close;

  /** What had focus before the dialog opened, to get it back on closing. */
  private returnTo: HTMLElement | null = null;
  /** Stops what runs while a dialog at the bottom is open: holding the page behind still, and watching its content's size. */
  private letGo: AbortController | null = null;
  /**
   * At the bottom, whether the content is reached with Tab itself: it scrolls and holds nothing else a key can reach, so
   * the arrow keys can scroll it. Chrome and Firefox do this for any box that scrolls; Safari doesn't.
   */
  protected readonly reachable = signal(false);
  /** Whether the last press began on the scrim: a press that only ends there, such as a selection of text, closes nothing. */
  private pressedScrim = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.letGo?.abort());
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
    this.letGo?.abort();
    if (this.open()) this.open.set(false);
    this.giveFocusBack();
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pressedScrim = this.isOnScrim(event);
  }

  /** A tap on the scrim closes a dialog at the bottom, except in the warning tone. */
  protected onClick(event: MouseEvent): void {
    if (this.pressedScrim && this.isOnScrim(event) && this.atBottom() && !this.warning()) this.dismiss();
    this.pressedScrim = false;
  }

  /** The scrim is the dialog's backdrop: a press on it reaches the dialog itself, at a point outside its box. */
  private isOnScrim(event: MouseEvent): boolean {
    const element = this.dialog().nativeElement;
    return event.target === element && outside(element, event);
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
    if (!this.atBottom()) {
      this.firstFocus(element);
      return;
    }
    this.letGo?.abort();
    this.letGo = new AbortController();
    const hold = { passive: false, signal: this.letGo.signal };
    // Heard on the whole page: Chrome doesn't wait for a listener on the dialog when the gesture is over its backdrop.
    document.addEventListener("touchmove", (event) => holdPage(event, element), hold);
    document.addEventListener("wheel", (event) => holdPage(event, element), hold);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.animate([{ transform: "translateY(100%)" }, { transform: "none" }], SLIDE_UP);
    }
    const content = this.content().nativeElement;
    const measure = () => this.reachable.set(content.scrollHeight > content.clientHeight && getComputedStyle(content).overflowY === "auto" && !content.querySelector(REACHED_BY_KEY));
    const sizes = new ResizeObserver(measure);
    sizes.observe(content);
    sizes.observe(content.firstElementChild!);
    this.letGo.signal.addEventListener("abort", () => sizes.disconnect());
    // Once the content is drawn: the option already chosen may have been set as the dialog was opened.
    afterNextRender(
      () => {
        if (!element.open) return;
        measure(); // the observer reports only with the browser's next frame
        this.firstFocus(element);
      },
      { injector: this.injector }
    );
  }

  /** The first field of the content; at the bottom, in a group of options, the chosen one. */
  private firstField(content: HTMLElement): HTMLElement | null {
    const first = content.querySelector<HTMLInputElement>(FIELDS);
    if (!this.atBottom() || first?.type !== "radio") return first;
    const group = [...content.querySelectorAll<HTMLInputElement>('input[type="radio"]:not(:disabled)')].filter((radio) => radio.name === first.name);
    return group.find((radio) => radio.checked) ?? first;
  }

  /** Focus's first place: see the header. */
  private firstFocus(element: HTMLDialogElement): void {
    const content = this.content().nativeElement;
    const title = this.heading().nativeElement;
    const marked = this.startsOnTitle ? title : content.querySelector<HTMLElement>("[autofocus]");
    const field = marked ?? this.firstField(content);
    // On a short screen the whole panel scrolls, and giving focus to a button would open it at its end.
    if (this.atBottom() && element.scrollHeight > element.clientHeight && (!field || this.warning())) {
      moveFocus(title);
      return;
    }
    const primary = element.querySelector<HTMLButtonElement>(".cu-dialog__primary button:not(:disabled)");
    const secondary = element.querySelector<HTMLButtonElement>(".cu-dialog__secondary button");
    const close = element.querySelector<HTMLButtonElement>(".cu-dialog__close");
    const order = this.warning() ? [secondary, close, primary] : [field, primary, secondary, close];
    moveFocus(order.find((candidate) => !!candidate));
  }
}
