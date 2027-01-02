// Overlay/Dialog's stories. The Docs text, controls, defaults and the openChange and primary actions come from the
// definitions, the contract and the documentation registry, through Foundry's Angular story helpers. A dialog is modal
// when open, so each story but "All variants" shows the Button that opens it; "All variants" shows every size and tone
// in place, closed and so not modal, at its real width (stories.css). The words are placeholders: a dialog's content
// is the application's. Escape itself is the browser's, which a test's simulated keys can't press: the tests close the
// dialog as the browser does on Escape (requestClose(), its cancel and close events) and check what follows.
//
// Placement bottom is for a narrow screen: its stories are tagged "narrow" and opened on phone-sized pages too (npm run
// check:narrow). Each opens its dialog by a simulated tap, so the page shows what a finger leaves: no focus ring. On the
// Docs page, where no test runs, each shows its Button. Their words are definitions/words.ts's, their figures
// definitions/sample.ts's.
import { argsToTemplate, moduleMetadata, type Meta, type StoryObj } from "@storybook/angular";
import { expect, fn, waitFor } from "storybook/test";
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
import { accountFunds, CHOICES, METHOD_CHOICES, PANELS, priorityChoices, saleSettings, saleSummary } from "../../../definitions/words";
import { Button } from "../button/button";
import { Radio } from "../radio/radio";
import { TextField } from "../text-field/text-field";
import { ValueRow } from "../value-row/value-row";
import { stackedGrid } from "@mcasey10/foundry/targets/angular/stories";
import { expectFocus, tap } from "../stories/after-a-tap";
import { FIGURES } from "../stories/choices";
import { withContent } from "../stories/measure";
import { doubleText, expectNothingCut } from "../stories/text-size";
import { Dialog } from "./dialog";

const NAME = "Overlay/Dialog";
const def = COMPONENTS[NAME];
const doc = docFor(NAME);

/** The stories' content: a placeholder paragraph. */
const TEXT = "Placeholder content. The application places its own content here: text, fields, or both.";
const CONTENT = `<p class="cu-text-body cu-story-flush">${TEXT}</p>`;
/** A warning dialog's words: a question, a sentence, and a main button that names the action. */
const WARNING = {
  title: "Discard your changes?",
  text: "Your changes on this page haven't been saved. If you leave now, they're lost.",
  primary: "Discard changes",
};
const OPENER = "Open the dialog";

const meta: Meta<Dialog> = {
  title: "Components/Overlay/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  decorators: [moduleMetadata({ imports: [Dialog, Button, Radio, TextField, ValueRow] })],
  parameters: { docs: { description: { component: doc ? docsText(def, doc) : "" } } },
  argTypes: angularArgTypes(def, CONTRACT[NAME]),
  args: { ...angularDefaultArgs(def, CONTRACT[NAME]), openChange: fn(), primary: fn() },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template:
      `<cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<cu-dialog ${argsToTemplate(args, { exclude: ["open", "openChange"] })} [open]="isOpen" (openChange)="isOpen = $event; openChange($event)">${CONTENT}</cu-dialog>`,
  }),
};
export default meta;
type Story = StoryObj<Dialog>;

/** The definitions' defaults (sm, default tone), opened by its Button. */
export const Default: Story = {};

/** The warning tone: the warning sign, the stripe, and a main button that names the action. */
export const Warning: Story = {
  args: { tone: "warning", title: WARNING.title, primaryLabel: WARNING.primary },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template:
      `<cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<cu-dialog ${argsToTemplate(args, { exclude: ["open", "openChange"] })} [open]="isOpen" (openChange)="isOpen = $event; openChange($event)">` +
      `<p class="cu-text-body cu-story-flush">${WARNING.text}</p></cu-dialog>`,
  }),
};

/** A field in its content: focus starts on it. */
export const WithAField: Story = {
  name: "With a field",
  args: { size: "md", title: "Change the amount", primaryLabel: "Save" },
  render: (args) => ({
    props: { ...args, isOpen: false },
    template:
      `<cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<cu-dialog ${argsToTemplate(args, { exclude: ["open", "openChange"] })} [open]="isOpen" (openChange)="isOpen = $event; openChange($event)">` +
      `${CONTENT}<cu-text-field label="Amount" [showHelper]="false"></cu-text-field></cu-dialog>`,
  }),
};

/** Every variant, one per row (the sizes are wide), each panel in place and not modal, with the stories' content. */
export const AllVariants: Story = {
  name: "All variants",
  parameters: { controls: { disable: true } },
  render: () =>
    withContent(
      variantsTemplate({
        grid: stackedGrid(angularVariantGrid(def, CONTRACT[NAME]), "Dialog"),
        selector: "cu-dialog",
        className: "cu-variants cu-variants--stacked",
        captionClass: "cu-text-caption",
      }),
      "cu-dialog",
      CONTENT
    ),
};

/** A dialog whose application closes it on its main button. */
function closedByItsMainButton(args: object) {
  return {
    props: { ...args, isOpen: false },
    template:
      `<cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<cu-dialog [open]="isOpen" (openChange)="isOpen = $event" (primary)="isOpen = false">${CONTENT}</cu-dialog>`,
  };
}

/** The dialog element in a story's canvas, and the Button that opens it. */
const parts = (canvasElement: HTMLElement) => ({
  dialog: canvasElement.querySelector("dialog") as HTMLDialogElement,
  opener: canvasElement.querySelector("cu-button button") as HTMLButtonElement,
});

/** Waits for focus on `element`; failing, says which step and where focus is, on one line (the runner prints one). */
const focusOn = (element: Element | null, step: string) =>
  waitFor(() => {
    const active = document.activeElement;
    if (active !== element) {
      const at = active ? `${active.tagName.toLowerCase()}${active.className ? `.${String(active.className).split(" ")[0]}` : ""} "${(active.textContent ?? "").trim().slice(0, 30)}"` : "nothing";
      throw new Error(`focus isn't on ${step}: it is on ${at}`);
    }
  });

/** The next time `dialog` has closed: the browser's close event, a moment after it does. Ask before closing it. */
const closeEvent = (dialog: HTMLDialogElement) => new Promise<void>((done) => dialog.addEventListener("close", () => done(), { once: true }));

/** Closes `dialog` as the browser does on Escape: requestClose() where the browser has it (cancel, then close). */
const closeAsEscape = (dialog: HTMLDialogElement) => {
  const request = (dialog as HTMLDialogElement & { requestClose?: () => void }).requestClose;
  if (request) request.call(dialog);
  else dialog.close();
};

/**
 * Its Button opens it modally (the page behind inert), named by its title, over the scrim; focus starts on the main
 * button (no field); closed as by Escape, it reports openChange false and focus goes back to the Button that opened it.
 */
export const OpensModally: Story = {
  name: "Opens modally",
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await expect(dialog.open).toBe(false);
    await expect(dialog.getBoundingClientRect().width).toBe(0);
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await expect(dialog.matches(":modal")).toBe(true);
    await expect(canvas.getByRole("dialog", { name: "Dialog title" })).toBe(dialog);
    await waitFor(() => expect(canvas.getByRole("button", { name: "Apply" })).toHaveFocus());
    // The backdrop is the scrim: the color surface/scrim resolves to here.
    const probe = document.createElement("div");
    probe.style.setProperty("background-color", "var(--cu-color-surface-scrim)");
    canvasElement.appendChild(probe);
    const scrim = getComputedStyle(probe).backgroundColor;
    probe.remove();
    await expect(getComputedStyle(dialog, "::backdrop").backgroundColor).toBe(scrim);
    closeAsEscape(dialog);
    await waitFor(() => expect(dialog.open).toBe(false));
    // The browser's close event comes a moment after: then openChange, and focus back.
    await waitFor(() => expect(args.openChange).toHaveBeenLastCalledWith(false));
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

/** The close button and Cancel each close it, report openChange false and give focus back. */
export const CloseAndCancel: Story = {
  name: "Close and Cancel",
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    for (const [i, name] of ["Close", "Cancel"].entries()) {
      await userEvent.click(opener);
      await waitFor(() => expect(dialog.open).toBe(true));
      await userEvent.click(canvas.getByRole("button", { name }));
      await waitFor(() => expect(dialog.open).toBe(false));
      // The browser's close event comes a moment after: one openChange per close, each false.
      await waitFor(() => expect(args.openChange).toHaveBeenCalledTimes(i + 1));
      await expect(args.openChange).toHaveBeenLastCalledWith(false);
      await focusOn(opener, `the Button that opened it, after ${name}`);
    }
  },
};

/**
 * By tap: focus moves into the dialog and, closed each way (Close, Cancel, the phone's back gesture, and the application
 * setting open false), back to the Button that opened it, for a screen reader to follow; the focus ring shows on neither.
 * The last round opens it from a Button the tap gave no focus to, as Safari's gives none: focus still goes back to it.
 */
export const AfterATap: Story = {
  name: "After a tap",
  tags: ["play-fn", "tap"],
  render: closedByItsMainButton,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    for (const how of ["Close", "Cancel", "back", "Apply", "Close, as in Safari"]) {
      const safari = how.endsWith("Safari");
      if (safari) {
        opener.blur();
        opener.addEventListener("mousedown", (event) => event.preventDefault(), { once: true });
      }
      await tap(userEvent, opener);
      await waitFor(() => expect(dialog.open).toBe(true));
      await expectFocus(canvas.getByRole("button", { name: "Apply" }), false, `on the main button, after a tap (${how})`);
      const closed = closeEvent(dialog);
      if (how === "back") closeAsEscape(dialog);
      else await tap(userEvent, canvas.getByRole("button", { name: how.split(",")[0] }));
      await closed;
      await expectFocus(opener, false, `back on the Button that opened it, after ${how}`);
    }
  },
};

/** The same by keyboard: the focus ring shows on the main button and, closed each way, back on the Button that opened it. */
export const AfterAKey: Story = {
  name: "After a key",
  tags: ["play-fn"],
  render: closedByItsMainButton,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await userEvent.tab();
    for (const how of ["Close", "Cancel", "Escape", "Apply"]) {
      await focusOn(opener, "the Button that opens it");
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(dialog.open).toBe(true));
      await expectFocus(canvas.getByRole("button", { name: "Apply" }), true, `on the main button, after Enter (${how})`);
      const closed = closeEvent(dialog);
      if (how === "Escape") {
        await userEvent.keyboard("{Escape}");
        closeAsEscape(dialog);
      } else {
        canvas.getByRole("button", { name: how }).focus();
        await userEvent.keyboard("{Enter}");
      }
      await closed;
      await expectFocus(opener, true, `back on the Button that opened it, after ${how}`);
    }
  },
};

/** A field is being typed in: opened by a tap, the dialog still shows its first field's highlight. */
export const AFieldAfterATap: Story = {
  name: "A field after a tap",
  tags: ["play-fn"],
  args: WithAField.args,
  render: WithAField.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await tap(userEvent, opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await expectFocus(canvas.getByRole("textbox", { name: "Amount" }), true, "on the field, after a tap");
  },
};

/** The main button reports primary and leaves the dialog open (the application decides), never openChange. */
export const MainActionStaysOpen: Story = {
  name: "Main action stays open",
  tags: ["play-fn"],
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog } = parts(canvasElement);
    await userEvent.click(parts(canvasElement).opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await userEvent.click(canvas.getByRole("button", { name: "Apply" }));
    await expect(args.primary).toHaveBeenCalledTimes(1);
    await expect(dialog.open).toBe(true);
    await expect(args.openChange).not.toHaveBeenCalled();
    dialog.close();
    await waitFor(() => expect(dialog.open).toBe(false));
  },
};

/** primaryDisabled: the main button is disabled and reports nothing; focus starts on Cancel. */
export const PrimaryDisabled: Story = {
  name: "Primary disabled",
  tags: ["play-fn"],
  args: { primaryDisabled: true },
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    const apply = canvas.getByRole("button", { name: "Apply" });
    await expect(apply).toBeDisabled();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus());
    // A pointer can't press a disabled button; a click sent to it does nothing either.
    apply.click();
    await expect(args.primary).not.toHaveBeenCalled();
    dialog.close();
  },
};

/**
 * A third way to answer (the slot actions): the application's own button, in the row between the main one and Cancel,
 * space/8 from each, on one line. It reports its own press and leaves the dialog open; Cancel closes it as before.
 */
export const ThirdButton: Story = {
  name: "Third button",
  tags: ["play-fn"],
  args: { title: "Save your changes?", primaryLabel: "Save" },
  render: (args) => ({
    props: { ...args, isOpen: false, others: 0 },
    template:
      `<div class="cu-story-row"><cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<output class="cu-text-label">Discard pressed: {{ others }}</output></div>` +
      `<cu-dialog ${argsToTemplate(args, { exclude: ["open", "openChange"] })} [open]="isOpen" (openChange)="isOpen = $event; openChange($event)">` +
      `${CONTENT}<cu-button actions kind="secondary" size="sm" label="Discard" (press)="others = others + 1"></cu-button></cu-dialog>`,
  }),
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    const buttons = [...dialog.querySelectorAll<HTMLElement>(".cu-dialog__footer button")];
    await expect(buttons.map((b) => b.textContent?.trim())).toEqual(["Save", "Discard", "Cancel"]);
    const [save, discard, cancel] = buttons.map((b) => b.getBoundingClientRect());
    await expect([discard.left - save.right, cancel.left - discard.right]).toEqual([8, 8]);
    await expect([discard.top, cancel.top]).toEqual([save.top, save.top]);
    await userEvent.click(canvas.getByRole("button", { name: "Discard" }));
    await waitFor(() => expect(canvasElement.querySelector("output")).toHaveTextContent("Discard pressed: 1"));
    await expect(dialog.open).toBe(true);
    await expect(args.openChange).not.toHaveBeenCalled();
    await expect(args.primary).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(args.openChange).toHaveBeenLastCalledWith(false));
    await focusOn(opener, "the Button that opened it, after Cancel");
  },
};

/** Where focus starts: on the field (With a field), on Cancel in the warning tone, on the main button otherwise. */
export const FirstFocus: Story = {
  name: "First focus",
  tags: ["play-fn"],
  // The props' names are the story's own: Storybook also sets a story's props on the meta's component (Dialog), so a
  // prop named after one of its members would replace it.
  render: () => ({
    template:
      `<div class="cu-story-row">` +
      `<cu-button data-testid="open-field" kind="secondary" label="With a field" (press)="fieldOpen = true"></cu-button>` +
      `<cu-button data-testid="open-warning" kind="secondary" label="Warning" (press)="warningOpen = true"></cu-button></div>` +
      `<cu-dialog data-testid="field" size="md" title="Change the amount" [open]="fieldOpen" (openChange)="fieldOpen = $event">` +
      `${CONTENT}<cu-text-field label="Amount" [showHelper]="false"></cu-text-field></cu-dialog>` +
      `<cu-dialog data-testid="warning" tone="warning" title="${WARNING.title}" primaryLabel="${WARNING.primary}" [open]="warningOpen" (openChange)="warningOpen = $event">` +
      `<p class="cu-text-body cu-story-flush">${WARNING.text}</p></cu-dialog>`,
    props: { fieldOpen: false, warningOpen: false },
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const dialogIn = (id: string) => canvas.getByTestId(id).querySelector("dialog") as HTMLDialogElement;
    const opener = (id: string) => canvasElement.querySelector(`[data-testid="open-${id}"] button`) as HTMLElement;
    await userEvent.click(opener("field"));
    await waitFor(() => expect(dialogIn("field").open).toBe(true));
    await focusOn(canvas.getByRole("textbox", { name: "Amount" }), "the field");
    dialogIn("field").close();
    await waitFor(() => expect(dialogIn("field").open).toBe(false));
    await focusOn(opener("field"), "back on its opener");
    await userEvent.click(opener("warning"));
    await waitFor(() => expect(dialogIn("warning").open).toBe(true));
    await expect(dialogIn("warning").getAttribute("role")).toBe("alertdialog");
    await expect(canvas.getByRole("alertdialog", { name: WARNING.title })).toHaveAccessibleDescription(WARNING.text);
    await focusOn(canvas.getByRole("button", { name: "Cancel" }), "Cancel, in the warning tone");
    dialogIn("warning").close();
  },
};

/** Show close and Show secondary button off: no close button, no Cancel; it still closes (as by Escape). */
export const WithoutCloseAndSecondary: Story = {
  name: "Without close and secondary",
  tags: ["play-fn"],
  args: { showClose: false, showSecondaryButton: false },
  play: async ({ canvas, canvasElement, args, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    await expect(canvas.queryByRole("button", { name: "Close" })).toBeNull();
    await expect(canvas.queryByRole("button", { name: "Cancel" })).toBeNull();
    await waitFor(() => expect(canvas.getByRole("button", { name: "Apply" })).toHaveFocus());
    closeAsEscape(dialog);
    await waitFor(() => expect(dialog.open).toBe(false));
    await waitFor(() => expect(args.openChange).toHaveBeenLastCalledWith(false));
  },
};

/**
 * Content taller than the window scrolls between the header and the footer: the dialog stays within the window less
 * space/24 above and below, its title and buttons in view.
 */
export const LongContent: Story = {
  name: "Long content",
  tags: ["play-fn"],
  render: (args) => ({
    props: { ...args, isOpen: false },
    template:
      `<cu-button kind="secondary" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
      `<cu-dialog [open]="isOpen" (openChange)="isOpen = $event">${CONTENT}<div class="cu-story-dialog-long"></div></cu-dialog>`,
  }),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const { dialog, opener } = parts(canvasElement);
    await userEvent.click(opener);
    await waitFor(() => expect(dialog.open).toBe(true));
    const box = dialog.getBoundingClientRect();
    await expect(box.height).toBeLessThanOrEqual(window.innerHeight - 48 + 0.5);
    const content = dialog.querySelector(".cu-dialog__content") as HTMLElement;
    await expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
    for (const part of [dialog.querySelector(".cu-dialog__title"), canvas.getByRole("button", { name: "Apply" })] as HTMLElement[]) {
      const r = part.getBoundingClientRect();
      await expect(r.top).toBeGreaterThanOrEqual(box.top);
      await expect(r.bottom).toBeLessThanOrEqual(box.bottom);
    }
    dialog.close();
  },
};

/** "All variants" shows every panel with the stories' content, in place, not modal, at its size's width, or a phone's. */
export const AllVariantsShowTheContent: Story = {
  name: "All variants show the content",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: AllVariants.render,
  play: async ({ canvasElement }) => {
    const dialogs = [...canvasElement.querySelectorAll("dialog")] as HTMLDialogElement[];
    await expect(dialogs.length).toBe(12);
    // At the bottom every size looks the same: one box for each tone.
    const atBottom = { default: new Set<string>(), warning: new Set<string>() };
    for (const d of dialogs) {
      await expect(d.open).toBe(false);
      await expect(d).toHaveTextContent(TEXT);
      const size = /cu-dialog--(sm|md|lg)/.exec(d.className)?.[1] as "sm" | "md" | "lg";
      const bottom = d.classList.contains("cu-dialog--bottom");
      const box = d.getBoundingClientRect();
      await expect(box.width).toBe(bottom ? 320 : { sm: 520, md: 560, lg: 800 }[size]);
      if (bottom) atBottom[d.classList.contains("cu-dialog--warning") ? "warning" : "default"].add(`${box.width} × ${box.height}`);
    }
    await expect([atBottom.default.size, atBottom.warning.size]).toEqual([1, 1]);
  },
};

/**
 * Its box, read in "All variants": space/24 inside, space/16 under the header, the buttons space/24 below the content
 * and on the left, the main one first; sm Buttons (36 tall; 32 under the class cu-density-compact, the spacing
 * unchanged); the title 20px bold, wrapping; the close button 24 round on the title's first line; warning: the sign on
 * that line and a 4px stripe on the left edge that doesn't move the content.
 */
export const Box: Story = {
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    template:
      `<table class="cu-variants"><tbody><tr>` +
      `<td><cu-dialog data-testid="default" title="A title long enough to wrap onto a second line in the small dialog's width">${CONTENT}</cu-dialog></td>` +
      `<td><cu-dialog data-testid="warning" tone="warning" title="${WARNING.title}" primaryLabel="${WARNING.primary}">${CONTENT}</cu-dialog></td>` +
      `<td class="cu-density-compact"><cu-dialog data-testid="compact">${CONTENT}</cu-dialog></td>` +
      `</tr></tbody></table>`,
  }),
  play: async ({ canvas }) => {
    const rect = (el: Element | null) => (el as Element).getBoundingClientRect();
    for (const id of ["default", "warning", "compact"]) {
      const d = canvas.getByTestId(id).querySelector("dialog") as HTMLDialogElement;
      const box = rect(d);
      const style = getComputedStyle(d);
      await expect([style.paddingTop, style.paddingLeft, style.borderTopLeftRadius, style.boxShadow, style.borderTopWidth]).toEqual(["24px", "24px", "8px", "none", "0px"]);
      const header = rect(d.querySelector(".cu-dialog__header"));
      const text = rect(d.querySelector(".cu-dialog__content p"));
      const footer = d.querySelector(".cu-dialog__footer") as HTMLElement;
      const [primary, secondary] = [...footer.querySelectorAll("button")].map((b) => b.getBoundingClientRect());
      await expect(header.top - box.top).toBe(24);
      await expect(text.top - header.bottom).toBe(16);
      await expect(primary.top - text.bottom).toBe(24);
      await expect(box.bottom - primary.bottom).toBe(24);
      await expect(primary.left - box.left).toBe(24);
      await expect(secondary.left - primary.right).toBe(8);
      await expect(primary.height).toBe(id === "compact" ? 32 : 36);
      const title = d.querySelector(".cu-dialog__title") as HTMLElement;
      await expect([getComputedStyle(title).fontSize, getComputedStyle(title).fontWeight, getComputedStyle(title).lineHeight]).toEqual(["20px", "700", "28px"]);
      const close = rect(d.querySelector(".cu-dialog__close"));
      await expect([close.width, close.height, close.top - rect(title).top]).toEqual([24, 24, 2]);
    }
    const wrapped = canvas.getByTestId("default").querySelector(".cu-dialog__title") as HTMLElement;
    await expect(rect(wrapped).height).toBe(56);
    const warning = canvas.getByTestId("warning").querySelector("dialog") as HTMLDialogElement;
    const bar = getComputedStyle(warning, "::before");
    await expect([bar.width, bar.position, bar.left]).toEqual(["4px", "absolute", "0px"]);
    const sign = rect(warning.querySelector(".cu-dialog__sign"));
    await expect([sign.width, sign.top - rect(warning.querySelector(".cu-dialog__title")).top]).toEqual([16, 6]);
    await expect(getComputedStyle(canvas.getByTestId("default").querySelector("dialog") as Element, "::before").content).toBe("none");
  },
};

// ------------------------------------------------------------ Placement bottom

/** A dialog at the bottom, closed by its main button too, and the Button that opens it. `attributes` are the dialog's. */
const atTheBottom = (attributes: string, content: string, props: Record<string, unknown> = {}) => ({
  props: { ...props, isOpen: false },
  template:
    `<cu-button kind="secondary" size="lg" label="${OPENER}" (press)="isOpen = true"></cu-button>` +
    `<cu-dialog placement="bottom" ${attributes} [open]="isOpen" (openChange)="isOpen = $event" (primary)="isOpen = false">${content}</cu-dialog>`,
});

/** Opens a story's dialog with a tap, and waits until it has slid up. */
async function openByTap(canvasElement: HTMLElement, user: Parameters<typeof tap>[0], opener: Element = parts(canvasElement).opener): Promise<HTMLDialogElement> {
  const { dialog } = parts(canvasElement);
  await tap(user, opener);
  await waitFor(() => expect(dialog.open).toBe(true));
  await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
  return dialog;
}

/** The sale's two priorities as cards, the one in `choice` selected. */
const PRIORITIES =
  `<div role="radiogroup" aria-label="${CHOICES.priority.label}" class="cu-story-choices">` +
  `@for (c of choices; track c.name) {` +
  `<cu-radio size="lg" name="priority" [label]="c.name" [description]="c.description" [showDescription]="true" [checked]="choice === c.name ? 'true' : 'false'" (checkedChange)="choice = c.name">${FIGURES}</cu-radio>` +
  `}</div>`;
const PRIORITY_DIALOG = `title="${PANELS.priority.title}" primaryLabel="${PANELS.priority.primary}" [showSecondaryButton]="false"`;

/**
 * A narrow screen, from start to end: Change opens the priorities at the bottom; Apply closes them and the row says the
 * one chosen; closed any other way, nothing changes. The page is longer than the screen and doesn't scroll behind them.
 */
export const ChangeThePriority: Story = {
  name: "Change the priority",
  tags: ["narrow"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { settings: saleSettings, funds: accountFunds(), choices: priorityChoices(), applied: CHOICES.priority.options[0] as string, choice: CHOICES.priority.options[0] as string, isOpen: false },
    template:
      `<div class="cu-story-phone cu-story-tall">` +
      `<div class="cu-story-card">` +
      `<cu-value-row kind="change" [label]="settings(applied)[0].label" [value]="settings(applied)[0].value"></cu-value-row>` +
      `<cu-value-row data-testid="priority" kind="change" [label]="settings(applied)[1].label" [value]="settings(applied)[1].value" (press)="choice = applied; isOpen = true"></cu-value-row>` +
      `</div>` +
      `<div class="cu-story-card" role="list" aria-label="Funds">@for (f of funds; track f.label) {` +
      `<cu-value-row role="listitem" kind="plain" [label]="f.label" [strongLabel]="true" [subLabel]="f.subLabel ?? ''" [showSubLabel]="true" [value]="f.value" [subValue]="f.subValue ?? ''" [showSubValue]="true"></cu-value-row>` +
      `}</div></div>` +
      `<cu-dialog placement="bottom" ${PRIORITY_DIALOG} [open]="isOpen" (openChange)="isOpen = $event" (primary)="applied = choice; isOpen = false">${PRIORITIES}</cu-dialog>`,
  }),
};

/** The same, by tap: focus goes to the priority already chosen, and back to the row, with no ring on either. */
export const ChangeThePriorityByTap: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "Change the priority, by tap",
  render: ChangeThePriority.render,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const row = canvas.getByTestId("priority").querySelector("button") as HTMLButtonElement;
    const radio = (name: string) => canvas.getByRole("radio", { name });
    const [first, second] = CHOICES.priority.options;
    // Closed without Apply: the row still says what it did, and the dialog opens on that again.
    const dialog = await openByTap(canvasElement, userEvent, row);
    await expectFocus(radio(first), false, "on the chosen priority, after a tap");
    await tap(userEvent, radio(second).closest("label")!);
    let closed = closeEvent(dialog);
    await tap(userEvent, canvas.getByRole("button", { name: "Close" }));
    await closed;
    await expectFocus(row, false, "back on the row, after Close");
    await expect(row).toHaveTextContent(first);
    // Applied: the row says it, and the dialog opens on it.
    await openByTap(canvasElement, userEvent, row);
    await expectFocus(radio(first), false, "on the chosen priority again");
    await tap(userEvent, radio(second).closest("label")!);
    closed = closeEvent(dialog);
    await tap(userEvent, canvas.getByRole("button", { name: PANELS.priority.primary }));
    await closed;
    await expectFocus(row, false, "back on the row, after Apply");
    await waitFor(() => expect(row).toHaveTextContent(second));
    await openByTap(canvasElement, userEvent, row);
    await expect(radio(second)).toBeChecked();
    await expectFocus(radio(second), false, "on the priority now chosen");
    await tap(userEvent, canvas.getByRole("button", { name: "Close" }));
    await expectFocus(row, false, "back on the row, at the end");
  },
};

/** Two options, each a card. × leaves without choosing, so there is no second button. */
export const BottomPriority: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, a priority",
  render: () => atTheBottom(PRIORITY_DIALOG, PRIORITIES, { choices: priorityChoices(), choice: CHOICES.priority.options[0] }),
  play: async ({ canvasElement, userEvent }) => void (await openByTap(canvasElement, userEvent)),
};

/** Five options as cards, and its main button. */
const methods = () =>
  atTheBottom(
    `title="${PANELS.method.title}" primaryLabel="${PANELS.method.primary}" [showSecondaryButton]="false"`,
    `<div role="radiogroup" aria-label="${PANELS.method.title}" class="cu-story-choices">@for (c of choices; track c.name) {` +
      `<cu-radio size="lg" name="method" [label]="c.name" [description]="c.description" [showDescription]="true" [checked]="choice === c.name ? 'true' : 'false'" (checkedChange)="choice = c.name"></cu-radio>` +
      `}</div>`,
    { choices: METHOD_CHOICES, choice: METHOD_CHOICES[0].name }
  );

/** Five options, with what each does. */
export const BottomMethods: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, a cost basis method",
  render: methods,
  play: async ({ canvasElement, userEvent }) => void (await openByTap(canvasElement, userEvent)),
};

/** A sale's figures, made of Value rows: nothing to fill in, so focus starts on the title, and it is read first. */
const summary = () =>
  atTheBottom(
    `autofocus title="${PANELS.summary.title}" primaryLabel="${PANELS.summary.primary}" [showSecondaryButton]="false"`,
    `<div class="cu-story-summary">` +
      `<cu-value-row kind="plain" [label]="s.total.label" [value]="s.total.value" [subValue]="s.total.subValue" [showSubValue]="true"></cu-value-row>` +
      `@for (r of s.gains; track r.label) {<cu-value-row kind="plain" [label]="r.label" [value]="r.value" [direction]="r.direction ?? 'none'"></cu-value-row>}` +
      `<div class="cu-story-summary__part"><div><cu-value-row kind="plain" [label]="s.tax.label" [value]="s.tax.value"></cu-value-row></div>` +
      `<div class="cu-story-summary__head"><cu-button kind="link" size="lg" [label]="shown ? s.breakdown.hide : s.breakdown.show" (press)="shown = !shown"></cu-button></div>` +
      `@if (shown) {<div class="cu-story-summary__lines">@for (r of s.breakdown.lines; track r.label) {<cu-value-row [label]="r.label" [value]="r.value"></cu-value-row>}</div>}</div>` +
      `<div class="cu-story-summary__part"><div class="cu-story-summary__head"><span class="cu-text-body">{{ s.impact.label }}</span><cu-button kind="link" size="lg" [label]="s.impact.link"></cu-button></div>` +
      `<div class="cu-story-summary__lines">@for (r of s.impact.lines; track r.label) {<cu-value-row [label]="r.label" [value]="r.value" [direction]="r.direction ?? 'none'"></cu-value-row>}</div></div>` +
      `<cu-value-row kind="change" [label]="s.bracket.label" [value]="s.bracket.value" [action]="s.bracket.link"></cu-value-row>` +
      `<div class="cu-story-summary__part"><div class="cu-story-summary__head"><span class="cu-text-body">{{ s.realized.label }}</span></div>` +
      `<div class="cu-story-summary__lines">@for (r of s.realized.lines; track r.label) {<cu-value-row [label]="r.label" [value]="r.value"></cu-value-row>}</div></div>` +
      `</div>`,
    { s: saleSummary(), shown: false }
  );

/** A sale's whole summary, before its order is reviewed. The breakdown opens in place. */
export const BottomSummary: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, a sale's summary",
  render: summary,
  play: async ({ canvasElement, userEvent }) => void (await openByTap(canvasElement, userEvent)),
};

/** The warning tone: the sign, the stripe, and its secondary button, which always shows. A tap outside doesn't close it. */
export const BottomWarning: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, a warning",
  render: () =>
    atTheBottom(`tone="warning" title="${WARNING.title}" primaryLabel="${WARNING.primary}" [showSecondaryButton]="false"`, `<p class="cu-text-body cu-story-flush">${WARNING.text}</p>`),
  play: async ({ canvasElement, userEvent }) => void (await openByTap(canvasElement, userEvent)),
};

const LONG_TITLE = "A title long enough to wrap onto a second line on a narrow screen";

/** Three answers, a long title, and more words than the screen holds. */
const long = () =>
  atTheBottom(
    `title="${LONG_TITLE}"`,
    `@for (p of paragraphs; track $index) {<p class="cu-text-body cu-story-flush">{{ p }}</p>}<cu-button actions kind="secondary" size="lg" label="Discard"></cu-button>`,
    { paragraphs: Array.from({ length: 40 }, () => TEXT) }
  );

/** The words scroll, the title and the buttons stay; on a screen under 560 tall, the whole panel scrolls. */
export const BottomLongContent: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, long content",
  render: long,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const dialog = await openByTap(canvasElement, userEvent);
    const box = dialog.getBoundingClientRect();
    await expect(box.height).toBe(window.innerHeight - 40);
    const content = dialog.querySelector(".cu-dialog__content") as HTMLElement;
    const short = window.innerHeight < 560;
    await expect(getComputedStyle(short ? dialog : content).overflowY).toBe("auto");
    await expect((short ? dialog : content).scrollHeight).toBeGreaterThan((short ? dialog : content).clientHeight);
    // Only words in it: Tab reaches the words themselves, so a key can scroll them.
    await waitFor(() => expect(content.getAttribute("tabindex")).toBe(short ? null : "0"));
    // Where the whole panel scrolls, focus starts on the title, or the panel would open at its end.
    await expectFocus(short ? dialog.querySelector("h2") : canvas.getByRole("button", { name: "Apply" }), false, "where a long dialog starts");
    await expect(dialog.scrollTop).toBe(0);
    const names = ["Apply", "Discard", "Cancel"];
    const buttons = names.map((name) => canvas.getByRole("button", { name }).getBoundingClientRect());
    await expect(buttons.map((b) => b.height)).toEqual([48, 48, 48]);
    await expect([buttons[1].top - buttons[0].bottom, buttons[2].top - buttons[1].bottom]).toEqual([8, 8]);
    // Taller than a phone on its side, the buttons stay in view while the words scroll.
    if (!short) await expect(box.bottom - buttons[2].bottom).toBe(16);
  },
};

/** The methods with their text at 200%: nothing is cut, and what doesn't fit scrolls. */
export const BottomLargeText: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, text at 200%",
  render: methods,
  play: async ({ canvasElement, userEvent }) => {
    const dialog = await openByTap(canvasElement, userEvent);
    doubleText(dialog);
    for (const part of [".cu-dialog__header", ".cu-dialog__stack", ".cu-dialog__footer"]) await expectNothingCut(dialog.querySelector(part) as HTMLElement);
    await expect(dialog.scrollWidth).toBe(dialog.clientWidth);
  },
};

/** The summary with its text at 200%: a value that no longer fits beside its label goes under it. */
export const BottomLargeSummary: Story = {
  tags: ["narrow", "play-fn"],
  parameters: { controls: { disable: true } },
  name: "At the bottom, a summary's text at 200%",
  render: summary,
  play: async ({ canvasElement, userEvent }) => {
    const dialog = await openByTap(canvasElement, userEvent);
    doubleText(dialog);
    for (const part of [".cu-dialog__header", ".cu-story-summary", ".cu-dialog__footer"]) await expectNothingCut(dialog.querySelector(part) as HTMLElement);
  },
};

/**
 * Its box: the screen's bottom edge from side to side; the header 48 tall, its title space/16 in, its close button 48
 * square in the corner; a rule over the footer, space/12 over its button and space/16 around it; the top corners rounded.
 */
export const BottomBox: Story = {
  name: "At the bottom, its box",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => atTheBottom(`title="${PANELS.priority.title}"`, CONTENT),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const dialog = await openByTap(canvasElement, userEvent);
    const box = dialog.getBoundingClientRect();
    const wide = document.documentElement.clientWidth;
    await expect([box.left, box.width, box.bottom]).toEqual([0, wide, window.innerHeight]);
    const style = getComputedStyle(dialog);
    await expect([style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomLeftRadius, style.borderBottomRightRadius]).toEqual(["8px", "8px", "0px", "0px"]);
    const part = (name: string) => dialog.querySelector(name)!.getBoundingClientRect();
    await expect([part(".cu-dialog__header").height, part(".cu-dialog__title").left - box.left]).toEqual([48, 16]);
    const close = part(".cu-dialog__close");
    await expect([close.width, close.height, box.right - close.right, close.top - box.top]).toEqual([48, 48, 0, 0]);
    const footer = dialog.querySelector(".cu-dialog__footer") as HTMLElement;
    await expect(getComputedStyle(footer).borderTopWidth).toBe("1px");
    const [primary, secondary] = ["Apply", "Cancel"].map((name) => canvas.getByRole("button", { name }).getBoundingClientRect());
    await expect([primary.left - box.left, primary.width, primary.top - footer.getBoundingClientRect().top]).toEqual([16, wide - 32, 13]);
    await expect([secondary.width, secondary.top - primary.bottom, box.bottom - secondary.bottom]).toEqual([wide - 32, 8, 16]);
  },
};

/** Presses a point of the page with a finger: for the scrim, a point over an open dialog, which the dialog itself hears. */
const tapScrim = (user: Parameters<typeof tap>[0], dialog: HTMLDialogElement) =>
  (user as { pointer(input: unknown): Promise<unknown> }).pointer({ keys: "[TouchA]", target: dialog, coords: { clientX: 20, clientY: 10 } });

/**
 * A tap outside closes a dialog at the bottom, and it gives focus back. Not in the warning tone, not when centered, and not
 * when the press began inside the panel.
 */
export const TapOutside: Story = {
  name: "A tap outside",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { bottomOpen: false, warningOpen: false, centerOpen: false },
    template:
      `<div class="cu-story-row">` +
      ["bottom", "warning", "center"].map((id) => `<cu-button data-testid="open-${id}" kind="secondary" label="Open ${id}" (press)="${id}Open = true"></cu-button>`).join("") +
      `</div>` +
      `<cu-dialog data-testid="bottom" placement="bottom" [open]="bottomOpen" (openChange)="bottomOpen = $event">${CONTENT}</cu-dialog>` +
      `<cu-dialog data-testid="warning" placement="bottom" tone="warning" [open]="warningOpen" (openChange)="warningOpen = $event">${CONTENT}</cu-dialog>` +
      `<cu-dialog data-testid="center" [open]="centerOpen" (openChange)="centerOpen = $event">${CONTENT}</cu-dialog>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const user = userEvent as unknown as { pointer(input: unknown): Promise<unknown> };
    for (const id of ["warning", "center", "bottom"]) {
      const dialog = canvas.getByTestId(id).querySelector("dialog") as HTMLDialogElement;
      const opener = canvas.getByTestId(`open-${id}`).querySelector("button") as HTMLButtonElement;
      await tap(userEvent, opener);
      await waitFor(() => expect(dialog.open).toBe(true));
      await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
      if (id === "bottom") {
        // Pressed on the title, released outside: a selection of its words, not a way out.
        await user.pointer([
          { keys: "[MouseLeft>]", target: dialog.querySelector("h2")! },
          { keys: "[/MouseLeft]", target: dialog, coords: { clientX: 20, clientY: 10 } },
        ]);
        await expect(dialog.open).toBe(true);
      }
      const closed = closeEvent(dialog);
      await tapScrim(userEvent, dialog);
      await expect(dialog.open, `${id} after a tap outside`).toBe(id !== "bottom");
      if (id !== "bottom") dialog.close();
      await closed;
      await expectFocus(opener, false, `back on the Button that opened ${id}`);
    }
  },
};

/**
 * The page behind stays still: a wheel or a finger over the scrim, or over a panel whose content all shows, does nothing;
 * over content that scrolls it scrolls that. (The gestures are simulated, so the test reads whether each is stopped.)
 */
export const PageBehindStays: Story = {
  name: "The page behind stays",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { shortOpen: false, longOpen: false },
    template:
      `<div class="cu-story-row"><cu-button data-testid="open-short" kind="secondary" label="Short" (press)="shortOpen = true"></cu-button>` +
      `<cu-button data-testid="open-long" kind="secondary" label="Long" (press)="longOpen = true"></cu-button></div>` +
      `<cu-dialog data-testid="short" placement="bottom" [open]="shortOpen" (openChange)="shortOpen = $event">${CONTENT}</cu-dialog>` +
      `<cu-dialog data-testid="long" placement="bottom" [open]="longOpen" (openChange)="longOpen = $event">${CONTENT}<div class="cu-story-dialog-long"></div></cu-dialog>`,
  }),
  play: async ({ canvas, userEvent }) => {
    /** Whether a wheel turned at a point of `target` is stopped. */
    const stopped = (target: Element, clientX: number, clientY: number) => !target.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, clientX, clientY, bubbles: true, cancelable: true }));
    for (const id of ["short", "long"]) {
      const dialog = canvas.getByTestId(id).querySelector("dialog") as HTMLDialogElement;
      await tap(userEvent, canvas.getByTestId(`open-${id}`).querySelector("button")!);
      await waitFor(() => expect(dialog.open).toBe(true));
      await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
      const words = dialog.querySelector("p")!;
      const { left, top } = words.getBoundingClientRect();
      await expect(stopped(dialog, 20, 10), `${id}: over the scrim`).toBe(true);
      await expect(stopped(words, left + 1, top + 1), `${id}: over its content`).toBe(id === "short");
      // Closed, it holds nothing.
      const closed = closeEvent(dialog);
      dialog.close();
      await closed;
      await expect(stopped(words, 20, 10), `${id}: once closed`).toBe(false);
    }
  },
};

/** By keyboard at the bottom: the ring shows on the chosen option, on a summary's title, and back on the Button. */
export const BottomAfterAKey: Story = {
  name: "At the bottom, after a key",
  tags: ["play-fn"],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { optionsOpen: false, summaryOpen: false },
    template:
      `<div class="cu-story-row"><cu-button data-testid="open-options" kind="secondary" label="Options" (press)="optionsOpen = true"></cu-button>` +
      `<cu-button data-testid="open-summary" kind="secondary" label="Summary" (press)="summaryOpen = true"></cu-button></div>` +
      `<cu-dialog data-testid="options" placement="bottom" [open]="optionsOpen" (openChange)="optionsOpen = $event">` +
      `<cu-radio size="lg" name="order" label="First"></cu-radio><cu-radio size="lg" name="order" label="Second" checked="true"></cu-radio></cu-dialog>` +
      `<cu-dialog data-testid="summary" autofocus placement="bottom" title="${PANELS.summary.title}" [open]="summaryOpen" (openChange)="summaryOpen = $event">${CONTENT}</cu-dialog>`,
  }),
  play: async ({ canvas, userEvent }) => {
    const first = { options: () => canvas.getByRole("radio", { name: "Second" }), summary: () => canvas.getByRole("heading", { name: PANELS.summary.title }) };
    for (const id of ["options", "summary"] as const) {
      const dialog = canvas.getByTestId(id).querySelector("dialog") as HTMLDialogElement;
      const opener = canvas.getByTestId(`open-${id}`).querySelector("button") as HTMLButtonElement;
      opener.focus();
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(dialog.open).toBe(true));
      await expectFocus(first[id](), true, `where ${id} starts, after Enter`);
      await userEvent.keyboard("{Escape}");
      closeAsEscape(dialog);
      await expectFocus(opener, true, `back on the Button that opened ${id}`);
    }
  },
};
