// Install copper-angular (install/index.html): the setup block in definitions/setup.ts, as the whole page. A page module
// (@mcasey10/foundry/site/types.ts), listed in pages.ts.

import { installPackage } from "../../definitions/setup";
import { REPOSITORY_URL } from "../../definitions/addresses";
import { esc, renderPage } from "@mcasey10/foundry/site/shell.mjs";
import { SETUP_CSS, setupHtml } from "@mcasey10/foundry/site/render/setup";
import type { PageModule, SiteContext } from "@mcasey10/foundry/site/types";

function installPage(ctx: SiteContext): string {
  const base = "../";
  const block = installPackage(ctx.version);
  const main = `
<h1 id="${block.id}-title">${esc(block.title)}</h1>
<p class="lead">Copper's components in your Angular application, version ${esc(ctx.version)}, installed from one file
attached to the GitHub Release. It isn't on a package registry.</p>
${setupHtml(block, 1, base)}`;
  return renderPage({
    title: "Install copper-angular",
    description: "How to install copper-angular, Copper's Angular components, into an Angular application.",
    base,
    current: "install",
    main,
    css: SETUP_CSS,
    version: ctx.version,
    repositoryUrl: REPOSITORY_URL,
  });
}

const page: PageModule = { id: "install", out: "install/index.html", build: installPage };
export default page;
