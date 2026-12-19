// Copper's website pages, in build order, the line printed when they're written, and the footer's words, which every
// page shows (the token reference's too). Named in foundry.config.json `site.pages`; Foundry's site:pages writes them
// (the format: @mcasey10/foundry/site/types.ts). The token reference's words are in tokens.ts (site.tokenSite).

import type { PageList } from "@mcasey10/foundry/site/types";
import aiTools from "./ai-tools";
import { deepDivePages } from "./deep-dives";
import demo from "./demo";
import example from "./example";
import home from "./home";
import howItsBuilt from "./how-its-built";
import install from "./install";

const list: PageList = {
  pages: [home, install, aiTools, demo, example, howItsBuilt, ...deepDivePages],
  done:
    "Wrote site/index.html (Start here), site/install/ (Install copper-angular), site/ai-tools/ (Copper and AI tools), " +
    "site/demo/ (Watch it build), site/example/ (the live example),site/how-its-built/ (How Copper is built) and site/deep-dives/ (four components up close).",
  footer: {
    repository: "Source on GitHub",
    notes: [
      "Code under MIT; documentation and design under CC BY 4.0.",
      "Designed and built with Claude Code, under my direction.",
      "All data is fictional.",
    ],
  },
};
export default list;
