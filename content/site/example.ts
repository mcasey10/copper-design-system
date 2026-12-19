// The live example (example/index.html): Vantage, Copper's sample product, the whole app from the built Storybook without
// Storybook's wrapper, in Foundry's frame page: a slim bar over the app, which fills the rest of the window (check:site
// fails if the story is gone from storybook/index.json). The bar says what Demo settings says in the app: the accounts,
// funds and figures are fictional, and no order is placed. The app follows the page's color theme, keeping the sale in
// progress; without JavaScript it shows the default theme, Patina. A page module (@mcasey10/foundry/site/types.ts), listed
// in pages.ts.

import { BUILT_URL, EXAMPLE_PAGE_URL, COPPER_SITE_URL, STORYBOOK_URL } from "../../definitions/addresses";
import { esc, renderFramePage } from "@mcasey10/foundry/site/shell.mjs";
import { local } from "@mcasey10/foundry/site/render/text";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";

/** Examples › Vantage › App › The whole app, and the first of its screens' stories. check:site fails if either is gone. */
const APP_STORY_ID = "examples-vantage-app--vantage";
const SCREENS_STORY_ID = "examples-vantage-screens--entry";

/**
 * The app follows the page's theme switch. Foundry's FRAME_THEME_JS opens the story again in the other theme, which starts
 * the app again; here, once the app is drawn, the page sends the story what Storybook's own Theme toolbar sends
 * ("updateGlobals", on the channel of the frame, which is on the same site), so the app changes in place. Before that, the
 * theme goes in the story's address.
 */
const followTheme = (src: string, modes: string[]) => `
(() => {
  const frame = document.querySelector(".frame-main iframe");
  const modes = ${JSON.stringify(modes)};
  let shown = modes[0];
  const follow = () => {
    const mode = modes.find((m) => m.toLowerCase() === document.documentElement.dataset.theme) ?? modes[0];
    if (mode === shown) return;
    shown = mode;
    const channel = frame.contentDocument?.querySelector("app-root") && frame.contentWindow.__STORYBOOK_ADDONS_CHANNEL__;
    if (channel) channel.emit("updateGlobals", { globals: { theme: mode } });
    else frame.src = ${JSON.stringify(src)} + "&globals=theme:" + mode;
  };
  document.addEventListener("themechange", follow);
  follow();
})();
`;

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
    script: followTheme(src, ctx.modes),
    version: ctx.version,
  });
}

const page: PageModule = { id: "example", out: `${EXAMPLE_PAGE_URL.slice(COPPER_SITE_URL.length)}index.html`, build: examplePage };
export default page;
