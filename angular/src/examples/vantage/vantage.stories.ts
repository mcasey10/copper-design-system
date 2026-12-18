// Examples › Vantage: the example product's whole app in one story, then the review's tests. An AI session outside this
// repository built its screens (app/, styles.css) from what Copper publishes, the copper-angular package and the MCP
// server, and one product request. This file only mounts it, and adapts three things an application would have to itself:
//   - its global styles are on the page only while the story is;
//   - Storybook's Theme and Density toolbar sets the app's own two choices, as Demo settings does, and the app puts the
//     theme and the density class on the root element itself;
//   - the density class goes from the root element with the story.
// The app keeps its portfolio, transactions and choices in the browser (localStorage), here as anywhere; Reset demo, in
// Demo settings, clears them.
import { Component, ViewEncapsulation, inject, provideEnvironmentInitializer } from "@angular/core";
import { applicationConfig, type Decorator, type Meta, type StoryObj } from "@storybook/angular";
import { expect, waitFor } from "storybook/test";
import { App } from "./app/app";
import { Store, type Density, type Theme } from "./app/store";

/** The app with its global styles, which Angular adds to the page with this component and removes with it. */
@Component({
  selector: "vantage-example",
  imports: [App],
  template: "<app-root />",
  styleUrl: "./styles.css",
  encapsulation: ViewEncapsulation.None,
})
class VantageExample {}

const DENSITY_CLASS = "cu-density-compact";
let toolbar: { theme: Theme; density: Density } = { theme: "patina", density: "default" };
let store: Store | undefined;

function applyToolbar(): void {
  store?.theme.set(toolbar.theme);
  store?.density.set(toolbar.density);
}

/** The toolbar's choice, given to the app. The preview puts the density class on the body: the app's own is enough. */
const withToolbar: Decorator = (story, { globals }) => {
  toolbar = {
    theme: globals["theme"] === "Reference" ? "reference" : "patina",
    density: globals["density"] === "Compact" ? "compact" : "default",
  };
  document.body.classList.remove(DENSITY_CLASS);
  applyToolbar();
  return story();
};

const meta: Meta<VantageExample> = {
  title: "Examples/Vantage",
  component: VantageExample,
  parameters: { layout: "fullscreen", controls: { disable: true } },
  decorators: [
    applicationConfig({
      providers: [
        provideEnvironmentInitializer(() => {
          store = inject(Store);
          applyToolbar();
        }),
      ],
    }),
    withToolbar,
  ],
  beforeEach: () => () => {
    store = undefined;
    document.documentElement.classList.remove(DENSITY_CLASS);
  },
};
export default meta;

type Story = StoryObj<VantageExample>;

/** The whole app, from Entry. Laid out for a window 1440 wide: below that it scrolls sideways. */
export const Vantage: Story = {};

// The stories below are the review's tests, one for each thing it changed in how the app behaves. Each starts as a first
// visit does, and gives the browser back what the app had kept in it.
type Play = Parameters<NonNullable<Story["play"]>>[0];

const KEPT = "vantage-demo-1";
const asFirstVisit = () => {
  const kept = localStorage.getItem(KEPT);
  localStorage.removeItem(KEPT);
  return () => (kept === null ? localStorage.removeItem(KEPT) : localStorage.setItem(KEPT, kept));
};

/** Presses a button once it can be pressed. */
async function press({ canvas, userEvent }: Play, name: string): Promise<void> {
  const button = await canvas.findByRole("button", { name });
  await waitFor(() => expect(button).toBeEnabled());
  await userEvent.click(button);
}

/** Entry: an amount, and its recommendation. */
async function recommend(play: Play, amount: string): Promise<void> {
  await play.userEvent.type(play.canvas.getByRole("textbox", { name: "How much would you like to sell?" }), amount);
  await press(play, "Get recommendation");
  await play.canvas.findByRole("button", { name: "Review order" });
}

/** Automated or Manual, as the page's control chooses it. */
const choose = ({ canvas, userEvent }: Play, mode: "Automated" | "Manual") => userEvent.click(canvas.getByRole("radio", { name: mode }));

/** What a screen reader is told once the typing has stopped. */
const announced = ({ canvas }: Play, words: RegExp) => canvas.findByText(words, {}, { timeout: 3000 });

/**
 * Get recommendation and Recalculate, pressed or by Enter, leave the focus on the amount, and the new figures are
 * announced without moving it.
 */
export const FocusStaysOnTheAmount: Story = {
  name: "Focus stays on the amount",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas, userEvent } = play;
    await recommend(play, "25000");
    const amount = canvas.getByRole("textbox", { name: "Total sell amount" });
    await waitFor(() => expect(amount).toHaveFocus());
    await userEvent.clear(amount);
    await userEvent.type(amount, "30000");
    await press(play, "Recalculate");
    await waitFor(() => expect(amount).toHaveFocus());
    await announced(play, /^Sale total \$30,000\.00\./);
    await expect(amount).toHaveFocus();
    await userEvent.clear(amount);
    await userEvent.type(amount, "31000{Enter}");
    await announced(play, /^Sale total \$31,000\.00\./);
    await expect(amount).toHaveFocus();
  },
};

/**
 * A fund's sentence says what is sold of it and the gain or loss, in Automated and in Manual; only the sentence for the
 * whole sale, on Review order, ends with the sale's tax.
 */
export const FundSentence: Story = {
  name: "A fund's sentence",
  tags: ["play-fn"],
  beforeEach: asFirstVisit,
  play: async (play) => {
    const { canvas } = play;
    const tax = /Estimated net tax across this transaction/;
    await recommend(play, "25000");
    for (const mode of ["Automated", "Manual"] as const) {
      if (mode === "Manual") await choose(play, mode);
      const sentences = await canvas.findAllByText(/^Selling \$/);
      await expect(sentences.length).toBe(2);
      for (const sentence of sentences) await expect(sentence).not.toHaveTextContent(tax);
    }
    await press(play, "Review order");
    await expect(await canvas.findByText(/^Selling \$/)).toHaveTextContent(tax);
  },
};
