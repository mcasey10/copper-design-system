// What the stories of Vantage, the example product, share (src/examples/vantage/*.stories.ts). An AI session outside this
// repository built its screens (app/, styles.css) from what Copper publishes, the copper-angular package and the MCP
// server, and one product request. The stories only mount the app (mount.ts there), and adapt what it would have to itself:
//   - its global styles are on the page only while the story is;
//   - Storybook's Theme and Density toolbar sets the app's own two choices, as Demo settings does, and the app puts the
//     theme and the density class on the root element itself;
//   - the density class goes from the root element with the story.
// A story that opens on one screen (opensOn) uses the app's own store, before the app is first drawn: the same steps a
// person takes, so each figure is the engine's. What only a press can open (Breakdown, Why?, a tip, a menu) is pressed in
// that first drawing. Nothing waits, so the accessibility check, which reads a story soon after it opens, reads the screen.
import { inject, provideEnvironmentInitializer } from "@angular/core";
import { applicationConfig, type Decorator, type Meta, type StoryObj } from "@storybook/angular";
import { expect, within } from "storybook/test";
import { Store, type Density, type Theme } from "../examples/vantage/app/store";
import { money } from "../examples/vantage/app/words";
import { ONCE_DRAWN, VantageExample } from "../examples/vantage/mount";

/** How a story opens the app: steps on its store before it is first drawn, then what to press or fill in as it is. */
interface Opening {
  steps?: (store: Store) => void;
  press?: string;
  fill?: Record<string, string>;
}
let opening: Opening = {};

function onceDrawn(): void {
  for (const [label, value] of Object.entries(opening.fill ?? {})) type(label, value);
  if (opening.press) button(opening.press).click();
}

const inApp = <T extends HTMLElement>(tag: string) => [...document.querySelectorAll<T>(`vantage-example ${tag}`)].filter((e) => e.checkVisibility());
const named = (e: HTMLElement) => (e.getAttribute("aria-label") ?? e.textContent ?? "").trim();

/** The first button on the screen with this name. */
function button(name: string): HTMLButtonElement {
  const found = inApp<HTMLButtonElement>("button").find((b) => named(b) === name);
  if (!found) throw new Error(`Vantage's story: no button named "${name}" on the screen it opens on`);
  return found;
}

/** Writes in the field with this label, as typing does. */
function type(label: string, value: string): void {
  const field = inApp<HTMLInputElement>("input").find((i) => named(i) === label || [...(i.labels ?? [])].some((l) => named(l) === label));
  if (!field) throw new Error(`Vantage's story: no field labelled "${label}" on the screen it opens on`);
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

const DENSITY_CLASS = "cu-density-compact";
let toolbar: { theme: Theme; density: Density } = { theme: "patina", density: "default" };
let store: Store | undefined;

/** Both choices as the app starts; then only the one the toolbar changed, so a choice made in Demo settings stays. */
function applyToolbar(was?: typeof toolbar): void {
  if (toolbar.theme !== was?.theme) store?.theme.set(toolbar.theme);
  if (toolbar.density !== was?.density) store?.density.set(toolbar.density);
}

/** The toolbar's choice, given to the app. The preview puts the density class on the body: the app's own is enough. */
const withToolbar: Decorator = (story, { globals, parameters }) => {
  const was = toolbar;
  toolbar = {
    theme: globals["theme"] === "Reference" ? "reference" : "patina",
    density: globals["density"] === "Compact" ? "compact" : "default",
  };
  opening = (parameters["vantage"] as Opening | undefined) ?? {};
  document.body.classList.remove(DENSITY_CLASS);
  applyToolbar(was);
  return story();
};

/** What every file of Vantage's stories gives its meta, beside its title. */
export const vantageMeta = {
  component: VantageExample,
  parameters: { layout: "fullscreen", controls: { disable: true } },
  decorators: [
    applicationConfig({
      providers: [
        provideEnvironmentInitializer(() => {
          store = inject(Store);
          opening.steps?.(store);
          applyToolbar();
        }),
        { provide: ONCE_DRAWN, useValue: onceDrawn },
      ],
    }),
    withToolbar,
  ],
  beforeEach: () => () => {
    store = undefined;
    document.documentElement.classList.remove(DENSITY_CLASS);
  },
} satisfies Meta<VantageExample>;

export type VantageStory = StoryObj<VantageExample>;

/**
 * A story that starts as a first visit does: the app keeps what it keeps in a storage of the story's own, never in the
 * browser, so whatever a reader has there (the whole app's story, the website's Live example) stays as it was.
 */
export const asFirstVisit = () => {
  const browsers = Object.getOwnPropertyDescriptor(window, "localStorage")!;
  const kept = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    },
  });
  return () => Object.defineProperty(window, "localStorage", browsers);
};

/** Entry: an account, an amount, and its recommendation. */
export function sell(s: Store, amount = 25000, accountId = "taxable"): void {
  s.openSell();
  s.chooseAccount(accountId);
  s.leaveAmount(money(amount), amount);
  s.applyAmount();
}

/** The same sale, opened in Manual. Returns the first fund it sells. */
export function sellByHand(s: Store, accountId = "taxable"): string {
  sell(s, 25000, accountId);
  s.chooseMode("manual");
  return s.draft().funds[0].fund_id;
}

/** A fund's sell amount, typed and left. */
export const typeFund = (s: Store, fundId: string, amount: number) => s.leaveFundAmount(fundId, money(amount), amount);

/** What a story's screen holds, by role and name, checked as soon as it is drawn: nothing here waits. */
export type Shows = [role: "heading" | "dialog" | "alertdialog" | "button" | "textbox" | "radio", name: string | RegExp] | RegExp;

/**
 * A story that opens on one screen or state. `shows` is what makes it that one: the story's test finds each at once,
 * without waiting, so a story that no longer opens where its name says fails check:interactions. Storybook reads a
 * story's name, and its file's tags (play-fn), from the source as written, so the story gives its name beside this.
 */
export const opensOn = (shows: Shows[], how: Opening): VantageStory => ({
  parameters: { vantage: how },
  beforeEach: asFirstVisit,
  play: async ({ canvasElement }) => {
    const screen = within(canvasElement);
    for (const what of shows) {
      const found = what instanceof RegExp ? screen.getAllByText(what) : screen.getAllByRole(what[0], { name: what[1] });
      await expect(found[0]).toBeVisible();
    }
  },
});
