// Examples › Vantage: the example product's whole app in one story. An AI session outside this repository built its
// screens (app/, styles.css) from what Copper publishes, the copper-angular package and the MCP server, and one product
// request. This file only mounts it, and adapts three things an application would have to itself:
//   - its global styles are on the page only while the story is;
//   - Storybook's Theme and Density toolbar sets the app's own two choices, as Demo settings does, and the app puts the
//     theme and the density class on the root element itself;
//   - the density class goes from the root element with the story.
// The app keeps its portfolio, transactions and choices in the browser (localStorage), here as anywhere; Reset demo, in
// Demo settings, clears them.
import { Component, ViewEncapsulation, inject, provideEnvironmentInitializer } from "@angular/core";
import { applicationConfig, type Decorator, type Meta, type StoryObj } from "@storybook/angular";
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

/** The whole app, from Entry. Laid out for a window 1440 wide: below that it scrolls sideways. */
export const Vantage: StoryObj<VantageExample> = {};
