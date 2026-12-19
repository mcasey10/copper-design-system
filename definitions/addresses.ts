// Every public address Copper names, written once. Code imports them from here, and `npm run check:urls` fails if
// a source file writes one itself or a document links a page this module doesn't name (foundry.config.json's
// `addresses`). These are the addresses each place will have once Copper is published: nothing is deployed yet, so
// none of them answers today. If one changes, it changes here.

/** Copper's website: its home page. */
export const COPPER_SITE_URL = "https://mcasey10.github.io/copper-design-system/";
/** The repository. */
export const REPOSITORY_URL = "https://github.com/mcasey10/copper-design-system";
/** The repository's files on main as plain text: what a tool reading llms.txt wants. */
export const RAW_URL = "https://raw.githubusercontent.com/mcasey10/copper-design-system/main/";

// The website's pages.
/** Storybook: the Angular components running in the browser, with a Docs page for each. */
export const STORYBOOK_URL = `${COPPER_SITE_URL}storybook/`;
/** The token reference: every token in both themes. */
export const TOKENS_URL = `${COPPER_SITE_URL}tokens/`;
/** How to install and use the Angular package. */
export const INSTALL_URL = `${COPPER_SITE_URL}install/`;
/** Copper and AI tools: the files for AI tools and the MCP server. */
export const AI_PAGE_URL = `${COPPER_SITE_URL}ai-tools/`;
/** Watch it build: the session in which an AI tool built Vantage's screens, step by step, and what its review changed. */
export const DEMO_PAGE_URL = `${COPPER_SITE_URL}demo/`;
/** The live example: Vantage, the whole app, filling the window (Storybook's story without its wrapper). */
export const EXAMPLE_PAGE_URL = `${COPPER_SITE_URL}example/`;
/** The files for AI tools (the repository's ai/ folder, published with the site). */
export const AI_FILES_URL = `${COPPER_SITE_URL}ai/`;
/** llms.txt, at the site's root. */
export const LLMS_TXT_URL = `${COPPER_SITE_URL}llms.txt`;
/** How Copper is built: its sources, its two builds, and one component through its files. */
export const BUILT_URL = `${COPPER_SITE_URL}how-its-built/`;
// Four components up close: each live from Storybook beside its notes. The menu's Up close group.
/** Fund row, up close. */
export const FUND_ROW_URL = `${COPPER_SITE_URL}deep-dives/fund-row/`;
/** Summary banner, up close. */
export const SUMMARY_BANNER_URL = `${COPPER_SITE_URL}deep-dives/summary-banner/`;
/** Scenario card, up close. */
export const SCENARIO_CARD_URL = `${COPPER_SITE_URL}deep-dives/scenario-card/`;
/** Account group, up close. */
export const ACCOUNT_GROUP_URL = `${COPPER_SITE_URL}deep-dives/account-group/`;

// Releases: the files each GitHub Release attaches.
export const RELEASES_URL = `${REPOSITORY_URL}/releases`;
/** The MCP server, one file, from the latest Release. */
export const MCP_SERVER_DOWNLOAD_URL = `${RELEASES_URL}/latest/download/copper-mcp.js`;
/** The Angular package's tarball for one version, from that version's Release. */
export const packageUrl = (version: string) => `${RELEASES_URL}/download/v${version}/copper-angular-${version}.tgz`;

// In the repository.
/** A file on main, by its path from the root. */
export const repositoryFileUrl = (path: string) => `${REPOSITORY_URL}/blob/main/${path}`;
/** One commit. */
export const commitUrl = (sha: string) => `${REPOSITORY_URL}/commit/${sha}`;
/** Every commit that changed a file or folder on main. */
export const historyUrl = (path: string) => `${REPOSITORY_URL}/commits/main/${path}`;
/** The MCP server's setup: its README. */
export const MCP_SETUP_URL = `${REPOSITORY_URL}/blob/main/mcp/README.md#set-up`;
/**
 * Where the Figma library comes from until it is published: the plugin that builds it, in the repository. Once the
 * library is on Figma Community, this becomes its Community page.
 */
export const FIGMA_LIBRARY_URL = `${REPOSITORY_URL}/tree/main/plugin`;

// The other sites of the family, for the strip that links them.
/** Foundry's website, the hub: what Foundry is and how a design system is built and kept with it. */
export const FOUNDRY_SITE_URL = "https://mcasey10.github.io/foundry/";
/** Sterling's website. */
export const STERLING_SITE_URL = "https://mcasey10.github.io/sterling-design-system/";
