import { Component, InjectionToken, ViewEncapsulation, afterNextRender, inject } from "@angular/core";
import { App } from "./app/app";

/** What a story does as soon as the app is first drawn, if anything (src/stories/vantage.ts). */
export const ONCE_DRAWN = new InjectionToken<() => void>("Once Vantage is drawn");

/**
 * The app with its global styles, which Angular adds to the page with this component and removes with it: how Storybook
 * mounts it. The screens are in app/, as the AI tool and then the review left them; this file isn't part of them.
 */
@Component({
  selector: "vantage-example",
  imports: [App],
  template: "<app-root />",
  styleUrl: "./styles.css",
  encapsulation: ViewEncapsulation.None,
})
export class VantageExample {
  constructor() {
    const then = inject(ONCE_DRAWN, { optional: true });
    if (then) afterNextRender(then);
  }
}
