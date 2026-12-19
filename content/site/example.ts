// The live example (example/index.html): Vantage, Copper's sample product, the whole app from the built Storybook without
// Storybook's wrapper, in Foundry's frame page: a slim bar over the app, which fills the rest of the window (check:site
// fails if the story is gone from storybook/index.json). The bar says what Demo settings says in the app: the accounts,
// funds and figures are fictional, and no order is placed. The app follows the page's color theme, keeping the sale in
// progress; without JavaScript it shows the default theme, Patina. A page module (@mcasey10/foundry/site/types.ts), listed
// in pages.ts.

import { BUILT_URL, EXAMPLE_PAGE_URL, COPPER_SITE_URL, STORYBOOK_URL } from "../../definitions/addresses";
import { esc, renderFramePage } from "@mcasey10/foundry/site/shell.mjs";
import { FRAME_THEME_JS } from "@mcasey10/foundry/site/render/frame";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";

/** Examples › Vantage › App › The whole app, and the first of its screens' stories. check:site fails if either is gone. */
const APP_STORY_ID = "examples-vantage-app--vantage";
export const SCREENS_STORY_ID ="examples-vantage-screens--entry";

/** The app's own element, in the story once it is drawn: from then on, the page's theme switch changes the app in place. */
const APP_DRAWN = "app-root";

function examplePage(ctx: SiteContext): string {
  const base = "../";
  const link = (url: string, label: string) => `<a href="${esc(local(url, base))}">${esc(label)}</a>`;
  const src = `${local(STORYBOOK_URL, base)}iframe.html?id=${APP_STORY_ID}&viewMode=story`;
  return renderFramePage({
    title: "Vantage, the live example: Copper",
    description: "Vantage: a working example built with Copper. The accounts, funds and figures are fictional, and no order is placed.",
    base,
    bar: "<strong>Vantage:</strong> a working example built with Copper. The accounts, funds and figures are fictional, and no order is placed.",
    note:
      "Claude Code built the screens with Copper, and I reviewed them; the design, the sample data and the tax engine came " +
      "from an earlier app of mine. For a window 1440 wide. Demo settings can clear what it keeps in this browser.",
    links:
      link(`${BUILT_URL}#build-2`, "How it was built") +
      link(`${STORYBOOK_URL}?path=/story/${SCREENS_STORY_ID}`, "Every screen in Storybook") +
      link(COPPER_SITE_URL, "Back to Copper"),
    frame: { src, title: "Vantage, the whole app" },
    script: FRAME_THEME_JS(src, ctx.modes, { inPlace: APP_DRAWN }),
    version: ctx.version,
  });
}

const page: PageModule = { id: "example", out: `${EXAMPLE_PAGE_URL.slice(COPPER_SITE_URL.length)}index.html`, build: examplePage };
export default page;
